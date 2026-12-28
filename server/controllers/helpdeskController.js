
import mongoose from "mongoose";

import Conversation from "../models/Conversation.js";

import { getHelpdeskReply } from "../services/helpdeskService.js";


// Prevent simultaneous AI requests from the same employee

const activeRequests = new Set();


// CREATE CONVERSATION

export const createConversation = async (req, res) => {

    try {

        const conversation = await Conversation.create({
            employee: req.user._id,
            title: "New Conversation",
            messages: [],
            status: "Active"
        });

        return res.status(201).json({
            success: true,
            conversation
        });

    } catch (error) {

        console.error("Create conversation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create conversation."
        });

    }

};


// GET CONVERSATION HISTORY

export const getConversations = async (req, res) => {

    try {

        const conversations = await Conversation.find({
            employee: req.user._id
        })
            .select("title status createdAt updatedAt")
            .sort({ updatedAt: -1 })
            .limit(50);

        return res.status(200).json({
            success: true,
            conversations
        });

    } catch (error) {

        console.error("Get conversations error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve conversations."
        });

    }

};


// GET INDIVIDUAL CONVERSATION

export const getConversation = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID."
            });

        }

        const conversation = await Conversation.findOne({
            _id: id,
            employee: req.user._id
        });

        if (!conversation) {

            return res.status(404).json({
                success: false,
                message: "Conversation not found."
            });

        }

        return res.status(200).json({
            success: true,
            conversation
        });

    } catch (error) {

        console.error("Get conversation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve conversation."
        });

    }

};


// SEND MESSAGE

export const sendMessage = async (req, res) => {

    const employeeId = String(req.user._id);

    if (activeRequests.has(employeeId)) {

        return res.status(429).json({
            success: false,
            message: "A message is already being processed."
        });

    }

    activeRequests.add(employeeId);

    try {

        const { id } = req.params;
        const { message } = req.body;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID."
            });

        }

        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.trim().length > 3000
        ) {

            return res.status(400).json({
                success: false,
                message: "Enter a message between 1 and 3000 characters."
            });

        }

        const conversation = await Conversation.findOne({
            _id: id,
            employee: req.user._id
        });

        if (!conversation) {

            return res.status(404).json({
                success: false,
                message: "Conversation not found."
            });

        }

        if (conversation.status !== "Active") {

            return res.status(409).json({
                success: false,
                message: "This conversation has already been closed."
            });

        }

        // Limit conversation to 50 user messages

        if (conversation.messages.length >= 100) {

            return res.status(400).json({
                success: false,
                message: "Conversation limit reached. Please start a new chat or raise a ticket."
            });

        }

        const userMessage = {
            role: "user",
            content: message.trim()
        };

        // Include previous messages in the AI request

        const messages = [
            ...conversation.messages,
            userMessage
        ];

        const reply = await getHelpdeskReply(messages);

        // Generate conversation title from first message

        if (conversation.messages.length === 0) {

            conversation.title = message
                .trim()
                .replace(/\s+/g, " ")
                .slice(0, 70);

        }

        // Save both messages after successful AI response

        conversation.messages.push(
            userMessage,
            {
                role: "assistant",
                content: reply
            }
        );

        await conversation.save();

        return res.status(200).json({
            success: true,
            reply,
            conversation
        });

    } catch (error) {

        console.error(
            "Helpdesk message error:",
            error.status || error.name
        );

        if (error.name === "VersionError") {

            return res.status(409).json({
                success: false,
                message: "Conversation changed. Please reopen the chat."
            });

        }

        if (error.status === 429) {

            return res.status(429).json({
                success: false,
                message: "AI usage limit reached. Try again later or raise a support ticket."
            });

        }

        return res.status(503).json({
            success: false,
            message: "AI Helpdesk is temporarily unavailable. Please try again or raise a ticket."
        });

    } finally {

        activeRequests.delete(employeeId);

    }

};


// MARK ISSUE AS SOLVED

export const markConversationSolved = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID."
            });

        }

        const conversation = await Conversation.findOne({
            _id: id,
            employee: req.user._id
        });

        if (!conversation) {

            return res.status(404).json({
                success: false,
                message: "Conversation not found."
            });

        }

        if (conversation.messages.length === 0) {

            return res.status(400).json({
                success: false,
                message: "Start a conversation first."
            });

        }

        conversation.status = "Solved";

        await conversation.save();

        return res.status(200).json({
            success: true,
            message: "Issue marked as solved.",
            conversation
        });

    } catch (error) {

        if (error.name === "VersionError") {

            return res.status(409).json({
                success: false,
                message: "Conversation changed. Please reopen the chat."
            });

        }

        console.error("Mark solved error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update conversation."
        });

    }

};
