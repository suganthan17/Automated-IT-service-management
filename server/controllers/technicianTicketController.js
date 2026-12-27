
import mongoose from "mongoose";
import Ticket from "../models/Ticket.js";


// GET TECHNICIAN TICKETS

export const getAssignedTickets = async (req, res) => {

    try {

        const tickets = await Ticket.find({
            assignedTo: req.user._id
        })
            .populate("createdBy", "name email department")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tickets.length,
            tickets
        });

    } catch (error) {

        console.error("Fetch technician tickets:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve assigned tickets."
        });

    }

};


// START WORKING ON TICKET

export const startTicket = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID."
            });

        }

        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: id,
                assignedTo: req.user._id,
                status: "Assigned"
            },
            {
                $set: {
                    status: "In Progress"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!ticket) {

            return res.status(409).json({
                success: false,
                message: "Ticket unavailable or already started."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Ticket moved to In Progress.",
            ticket
        });

    } catch (error) {

        console.error("Start ticket error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update ticket."
        });

    }

};


// RESOLVE TICKET

export const resolveTicket = async (req, res) => {

    try {

        const { id } = req.params;
        const { resolution } = req.body;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID."
            });

        }

        if (
            typeof resolution !== "string" ||
            !resolution.trim() ||
            resolution.trim().length > 5000
        ) {

            return res.status(400).json({
                success: false,
                message: "Enter a valid resolution."
            });

        }

        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: id,
                assignedTo: req.user._id,
                status: "In Progress"
            },
            {
                $set: {
                    status: "Resolved",
                    resolution: resolution.trim(),
                    resolvedAt: new Date()
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!ticket) {

            return res.status(409).json({
                success: false,
                message: "Ticket unavailable or not in progress."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Ticket resolved successfully.",
            ticket
        });

    } catch (error) {

        console.error("Resolve ticket error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to resolve ticket."
        });

    }

};
