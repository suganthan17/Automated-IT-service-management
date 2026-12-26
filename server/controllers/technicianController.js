import mongoose from "mongoose";
import User from "../models/User.js";
import ticketCategories from "../utils/ticketCategories.js";

const validExpertise = (expertise) => {
    return Array.isArray(expertise) &&
        expertise.length > 0 &&
        expertise.every(item => ticketCategories.includes(item));
};

// Create technician
export const createTechnician = async (req, res) => {
    try {
        const { name, email, password, expertise } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid name, email or password"
            });
        }

        if (!validExpertise(expertise)) {
            return res.status(400).json({
                success: false,
                message: "Select valid expertise categories"
            });
        }

        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const technician = await User.create({
            name,
            email,
            password,
            role: "technician",
            department: "IT",
            expertise: [...new Set(expertise)]
        });

        const data = technician.toObject();
        delete data.password;

        res.status(201).json({
            success: true,
            message: "Technician created successfully",
            technician: data
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to create technician"
        });
    }
};

// Get all technicians
export const getTechnicians = async (req, res) => {
    try {
        const technicians = await User.find({
            role: "technician"
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: technicians.length,
            technicians
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch technicians"
        });
    }
};

// Update technician
export const updateTechnician = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, expertise } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid technician ID"
            });
        }

        const technician = await User.findOne({
            _id: id,
            role: "technician"
        });

        if (!technician) {
            return res.status(404).json({
                success: false,
                message: "Technician not found"
            });
        }

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid name"
                });
            }

            technician.name = name;
        }

        if (expertise !== undefined) {
            if (!validExpertise(expertise)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid expertise categories"
                });
            }

            technician.expertise = [...new Set(expertise)];
        }

        await technician.save();

        res.status(200).json({
            success: true,
            message: "Technician updated successfully",
            technician
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update technician"
        });
    }
};

// Activate or deactivate technician
export const updateTechnicianStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        if (
            !mongoose.isValidObjectId(id) ||
            typeof isActive !== "boolean"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid ID or account status"
            });
        }

        const technician = await User.findOneAndUpdate(
            {
                _id: id,
                role: "technician"
            },
            {
                isActive
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!technician) {
            return res.status(404).json({
                success: false,
                message: "Technician not found"
            });
        }

        res.status(200).json({
            success: true,
            message: isActive
                ? "Technician activated"
                : "Technician deactivated",
            technician
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update technician status"
        });
    }
};