
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        role: {
            type: String,
            enum: ["user", "assistant"],
            required: true
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 12000
        },

        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        _id: false
    }
);

const conversationSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        title: {
            type: String,
            default: "New Conversation",
            maxlength: 100
        },

        messages: {
            type: [messageSchema],
            default: []
        },

        status: {
            type: String,
            enum: ["Active", "Solved"],
            default: "Active"
        }
    },
    {
        timestamps: true,
        optimisticConcurrency: true
    }
);

conversationSchema.index({
    employee: 1,
    updatedAt: -1
});

export default mongoose.model(
    "Conversation",
    conversationSchema
);
