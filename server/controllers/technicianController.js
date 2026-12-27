
import mongoose from "mongoose";

import User from "../models/User.js";

import { assignPendingTickets } from "../services/assignmentService.js";


const categories = [
    "Hardware",
    "Software",
    "Network",
    "Account & Access",
    "Cybersecurity",
    "Server & Infrastructure"
];


// CREATE TECHNICIAN

export const createTechnician = async (req, res) => {

    try {

        const {
            name,
            email,
            password,
            expertise
        } = req.body;


        // Validate required fields

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {

            return res.status(400).json({
                success: false,
                message: "Please complete all required fields."
            });

        }


        // Validate email

        const normalizedEmail = email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });

        }


        // Validate password

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {

            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters and must not exceed 72 bytes."
            });

        }


        // Validate expertise

        if (
            !Array.isArray(expertise) ||
            expertise.length === 0 ||
            expertise.some(
                (category) => !categories.includes(category)
            )
        ) {

            return res.status(400).json({
                success: false,
                message: "Please select valid expertise categories."
            });

        }


        // Check existing user

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {

            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });

        }


        // Create technician

        const technician = await User.create({

            name: name.trim(),

            email: normalizedEmail,

            password,

            role: "technician",

            department: "IT",

            expertise: [...new Set(expertise)],

            isActive: true

        });


        // Remove password from response

        const technicianData = technician.toObject();

        delete technicianData.password;


        // Automatically assign pending tickets

        void assignPendingTickets();


        return res.status(201).json({

            success: true,

            message: "Technician created successfully.",

            technician: technicianData

        });

    } catch (error) {

        console.error("Create technician error:", error);

        if (error.code === 11000) {

            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });

        }

        return res.status(500).json({

            success: false,

            message: "Unable to create technician."

        });

    }

};


// GET ALL TECHNICIANS

export const getTechnicians = async (req, res) => {

    try {

        const technicians = await User.find({

            role: "technician"

        })
            .select("-password")
            .sort({ createdAt: -1 });


        return res.status(200).json({

            success: true,

            count: technicians.length,

            technicians

        });

    } catch (error) {

        console.error("Get technicians error:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to retrieve technicians."

        });

    }

};


// UPDATE TECHNICIAN

export const updateTechnician = async (req, res) => {

    try {

        const { id } = req.params;

        const { name, expertise } = req.body;


        // Validate technician ID

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                success: false,

                message: "Invalid technician ID."

            });

        }


        // Validate name

        if (
            typeof name !== "string" ||
            !name.trim()
        ) {

            return res.status(400).json({

                success: false,

                message: "Technician name is required."

            });

        }


        // Validate expertise

        if (
            !Array.isArray(expertise) ||
            expertise.length === 0 ||
            expertise.some(
                (category) => !categories.includes(category)
            )
        ) {

            return res.status(400).json({

                success: false,

                message: "Please select valid expertise categories."

            });

        }


        // Update technician

        const technician = await User.findOneAndUpdate(

            {
                _id: id,
                role: "technician"
            },

            {
                $set: {

                    name: name.trim(),

                    expertise: [...new Set(expertise)]

                }
            },

            {
                new: true,
                runValidators: true
            }

        ).select("-password");


        if (!technician) {

            return res.status(404).json({

                success: false,

                message: "Technician not found."

            });

        }


        // Retry pending assignment after expertise update

        if (technician.isActive) {

            void assignPendingTickets();

        }


        return res.status(200).json({

            success: true,

            message: "Technician updated successfully.",

            technician

        });

    } catch (error) {

        console.error("Update technician error:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to update technician."

        });

    }

};


// ACTIVATE OR DEACTIVATE TECHNICIAN

export const updateTechnicianStatus = async (req, res) => {

    try {

        const { id } = req.params;

        const { isActive } = req.body;


        // Validate technician ID

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                success: false,

                message: "Invalid technician ID."

            });

        }


        // Validate account status

        if (typeof isActive !== "boolean") {

            return res.status(400).json({

                success: false,

                message: "Invalid account status."

            });

        }


        // Update account status

        const technician = await User.findOneAndUpdate(

            {
                _id: id,
                role: "technician"
            },

            {
                $set: {
                    isActive
                }
            },

            {
                new: true,
                runValidators: true
            }

        ).select("-password");


        if (!technician) {

            return res.status(404).json({

                success: false,

                message: "Technician not found."

            });

        }


        // Retry pending assignment when reactivated

        if (technician.isActive) {

            void assignPendingTickets();

        }


        return res.status(200).json({

            success: true,

            message: technician.isActive

                ? "Technician activated successfully."

                : "Technician deactivated successfully.",

            technician

        });

    } catch (error) {

        console.error("Update technician status error:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to update technician status."

        });

    }

};
