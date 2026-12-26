import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const seedAdmin = async () => {
    try {
        await connectDB();

        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin credentials are missing");
        }

        const existingAdmin = await User.findOne({
            email: ADMIN_EMAIL.trim().toLowerCase()
        });

        if (existingAdmin) {
            console.log(
                existingAdmin.role === "admin"
                    ? "Admin account already exists"
                    : "Email already belongs to another user"
            );
            return;
        }

        await User.create({
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
            role: "admin",
            department: "IT Administration"
        });

        console.log("Admin account created successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedAdmin();