
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const ticketSchema = new mongoose.Schema(

    {
        ticketId: {
            type: String,
            required: true,
            unique: true,
            immutable: true,
            default: () =>
                `ITSM-${randomUUID().toUpperCase()}`
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        originalIssue: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000
        },

        summary: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000
        },

        category: {
            type: String,
            enum: [
                "Hardware",
                "Software",
                "Network",
                "Account & Access",
                "Cybersecurity",
                "Server & Infrastructure"
            ],
            required: true
        },

        impact: {
            type: String,
            enum: [
                "Individual",
                "Multiple Users",
                "Organization"
            ],
            required: true
        },

        urgency: {
            type: String,
            enum: [
                "Low",
                "Medium",
                "High"
            ],
            required: true
        },

        priority: {
            type: String,
            enum: [
                "Low",
                "Medium",
                "High",
                "Critical"
            ],
            required: true
        },

        status: {
            type: String,
            enum: [
                "Open",
                "Assigned",
                "In Progress",
                "Resolved"
            ],
            default: "Open"
        },

        attachments: [
            {
                url: {
                    type: String,
                    required: true
                },
                publicId: {
                    type: String,
                    required: true
                }
            }
        ],

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        assignedAt: {
            type: Date,
            default: null
        },

        resolution: {
            type: String,
            trim: true,
            default: "",
            maxlength: 5000
        },

        resolvedAt: {
            type: Date,
            default: null
        },

        aiGenerated: {
            type: Boolean,
            default: false
        }
    },

    {
        timestamps: true
    }

);

ticketSchema.index({
    createdBy: 1,
    createdAt: -1
});

ticketSchema.index({
    assignedTo: 1,
    status: 1
});

ticketSchema.index({
    category: 1,
    status: 1,
    priority: 1
});

const Ticket = mongoose.model(
    "Ticket",
    ticketSchema
);

export default Ticket;
