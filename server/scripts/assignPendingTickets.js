
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Ticket from "../models/Ticket.js";

import { findAvailableTechnician } from
    "../services/assignmentService.js";

dotenv.config();

const assignPendingTickets = async () => {

    try {

        await connectDB();

        const tickets = await Ticket.find({
            status: "Open",
            assignedTo: null
        }).sort({ createdAt: 1 });

        let assigned = 0;

        for (const ticket of tickets) {

            const technician =
                await findAvailableTechnician(ticket.category);

            if (!technician) {

                console.log(
                    `No matching technician: ${ticket.ticketId}`
                );

                continue;

            }

            const updated = await Ticket.findOneAndUpdate(
                {
                    _id: ticket._id,
                    status: "Open",
                    assignedTo: null
                },
                {
                    $set: {
                        assignedTo: technician._id,
                        assignedAt: new Date(),
                        status: "Assigned"
                    }
                }
            );

            if (updated) {

                assigned++;

                console.log(
                    `${ticket.ticketId} assigned to ${technician.name}`
                );

            }

        }

        console.log(`Successfully assigned ${assigned} tickets.`);

    } catch (error) {

        console.error("Assignment failed:", error);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

};

assignPendingTickets();
