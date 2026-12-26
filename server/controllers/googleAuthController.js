import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

const client = new OAuth2Client();

export const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required"
            });
        }

        if (!process.env.GOOGLE_CLIENT_ID) {
            return res.status(500).json({
                success: false,
                message: "Google authentication is not configured"
            });
        }

        // Verify Google ID token
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload?.email_verified || !payload.email || !payload.sub) {
            return res.status(401).json({
                success: false,
                message: "Invalid Google account"
            });
        }

        const {
            sub: googleId,
            name,
            email,
            picture
        } = payload;

        // Check for an existing Google account
        let user = await User.findOne({ googleId });

        if (!user) {

            const existingUser = await User.findOne({
                email: email.toLowerCase()
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "Account already exists. Please sign in using your password."
                });
            }

            // Automatically register a new employee
            user = await User.create({
                name: name || email.split("@")[0],
                email: email.toLowerCase(),
                googleId,
                avatar: picture || "",
                role: "employee"
            });
        }

        if (user.role !== "employee") {
            return res.status(403).json({
                success: false,
                message: "Google login is only available for employees"
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account has been disabled"
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            success: true,
            message: "Google login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar
            }
        });

    } catch (error) {
        console.error("Google login error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Google authentication failed"
        });
    }
};