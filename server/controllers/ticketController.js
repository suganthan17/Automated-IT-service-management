import mongoose from "mongoose";

import Ticket from "../models/Ticket.js";

import { calculatePriority } from "../utils/calculatePriority.js";

import { findAvailableTechnician } from "../services/assignmentService.js";

const categories = [
  "Hardware",
  "Software",
  "Network",
  "Account & Access",
  "Cybersecurity",
  "Server & Infrastructure",
];

const impacts = ["Individual", "Multiple Users", "Organization"];

const urgencies = ["Low", "Medium", "High"];

// CREATE TICKET

export const createTicket = async (req, res) => {
  try {
    const { originalIssue, summary, description, category, impact, urgency } =
      req.body;

    // Validate required fields

    const textFields = [originalIssue, summary, description];

    if (
      textFields.some((value) => typeof value !== "string" || !value.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    // Validate field lengths

    if (
      originalIssue.trim().length > 3000 ||
      summary.trim().length > 150 ||
      description.trim().length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Ticket details exceed the allowed length.",
      });
    }

    // Validate category

    if (!categories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket category.",
      });
    }

    // Validate impact

    if (!impacts.includes(impact)) {
      return res.status(400).json({
        success: false,
        message: "Invalid impact level.",
      });
    }

    // Validate urgency

    if (!urgencies.includes(urgency)) {
      return res.status(400).json({
        success: false,
        message: "Invalid urgency level.",
      });
    }

    // Calculate final priority

    const priority = calculatePriority(impact, urgency);

    // Automatically select a technician

    const technician = await findAvailableTechnician(category);

    // Create ticket with automatic assignment

    const ticket = await Ticket.create({
      createdBy: req.user._id,

      originalIssue: originalIssue.trim(),

      summary: summary.trim(),

      description: description.trim(),

      category,

      impact,

      urgency,

      priority,

      status: technician ? "Assigned" : "Open",

      assignedTo: technician ? technician._id : null,

      assignedAt: technician ? new Date() : null,

      aiGenerated: false,
    });

    // Return response

    return res.status(201).json({
      success: true,

      message: technician
        ? "Ticket created and assigned successfully."
        : "Ticket created successfully. Awaiting assignment.",

      ticket,
    });
  } catch (error) {
    console.error("Create ticket error:", error);

    return res.status(500).json({
      success: false,

      message: "Unable to create ticket.",
    });
  }
};

// GET EMPLOYEE'S TICKETS

export const getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({
      createdBy: req.user._id,
    })
      .populate("assignedTo", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,

      count: tickets.length,

      tickets,
    });
  } catch (error) {
    console.error("Get my tickets error:", error);

    return res.status(500).json({
      success: false,

      message: "Unable to retrieve tickets.",
    });
  }
};

// GET INDIVIDUAL TICKET

export const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,

        message: "Invalid ticket ID.",
      });
    }

    const filter = { _id: id };

    // Employees can only view their own tickets

    if (req.user.role === "employee") {
      filter.createdBy = req.user._id;
    }

    // Technicians can only view assigned tickets

    if (req.user.role === "technician") {
      filter.assignedTo = req.user._id;
    }

    // Administrators can view any ticket

    const ticket = await Ticket.findOne(filter)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name");

    if (!ticket) {
      return res.status(404).json({
        success: false,

        message: "Ticket not found.",
      });
    }

    return res.status(200).json({
      success: true,

      ticket,
    });
  } catch (error) {
    console.error("Get ticket error:", error);

    return res.status(500).json({
      success: false,

      message: "Unable to retrieve ticket.",
    });
  }
};

// GET ALL TICKETS — ADMIN

export const getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate("createdBy", "name email")
      .populate("assignedTo", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,

      count: tickets.length,

      tickets,
    });
  } catch (error) {
    console.error("Get all tickets error:", error);

    return res.status(500).json({
      success: false,

      message: "Unable to retrieve tickets.",
    });
  }
};
