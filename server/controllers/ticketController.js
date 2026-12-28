import mongoose from "mongoose";

import Ticket from "../models/Ticket.js";

import {
  calculatePriority
} from "../utils/calculatePriority.js";

import {
  findAvailableTechnician
} from "../services/assignmentService.js";

import {
  validateWorkstation,
  hasOnSiteLocation
} from "../utils/validateWorkstation.js";

const CATEGORIES = [
  "Hardware",
  "Software",
  "Network",
  "Account & Access",
  "Cybersecurity",
  "Server & Infrastructure"
];

const IMPACTS = [
  "Individual",
  "Multiple Users",
  "Organization"
];

const URGENCIES = [
  "Low",
  "Medium",
  "High"
];


// CREATE TICKET

export const createTicket = async (req, res) => {
  try {

    const {
      originalIssue,
      summary,
      description,
      category,
      impact,
      urgency
    } = req.body;

    // Validate required fields

    if (
      typeof originalIssue !== "string" ||
      !originalIssue.trim() ||
      typeof summary !== "string" ||
      !summary.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields."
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
        message: "Ticket details exceed the allowed length."
      });
    }

    // Validate category

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket category."
      });
    }

    // Validate impact

    if (!IMPACTS.includes(impact)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket impact."
      });
    }

    // Validate urgency

    if (!URGENCIES.includes(urgency)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket urgency."
      });
    }

    // Validate workstation information

    let workstation;

    try {

      workstation = validateWorkstation(
        req.body.workstation ??
        req.user.workstation ??
        {}
      );

    } catch (error) {

      return res.status(400).json({
        success: false,
        message: error.message
      });

    }

    // Mandatory location fields

    if (!hasOnSiteLocation(workstation)) {

      return res.status(400).json({
        success: false,
        message:
          "Building, floor and desk number are required."
      });

    }

    // System ID and additional details are optional

    // Calculate priority

    const priority = calculatePriority(
      impact,
      urgency
    );

    // Find suitable technician

    const technician =
      await findAvailableTechnician(category);

    // Create ticket

    const ticket = await Ticket.create({

      createdBy: req.user._id,

      originalIssue: originalIssue.trim(),
      summary: summary.trim(),
      description: description.trim(),

      category,
      impact,
      urgency,
      priority,

      workstation,

      status: technician
        ? "Assigned"
        : "Open",

      assignedTo: technician
        ? technician._id
        : null,

      assignedAt: technician
        ? new Date()
        : null,

      aiGenerated: false

    });

    return res.status(201).json({

      success: true,

      message: technician
        ? "Ticket created and assigned successfully."
        : "Ticket created successfully. Awaiting technician assignment.",

      ticket

    });

  } catch (error) {

    console.error("Create Ticket Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create ticket."
    });

  }
};


// GET EMPLOYEE TICKETS

export const getMyTickets = async (req, res) => {
  try {

    const tickets = await Ticket.find({
      createdBy: req.user._id
    })
      .populate("assignedTo", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets
    });

  } catch (error) {

    console.error("Get My Tickets Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve tickets."
    });

  }
};


// GET SINGLE TICKET

export const getTicketById = async (req, res) => {
  try {

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {

      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID."
      });

    }

    const filter = {
      _id: id
    };

    // Employee access

    if (req.user.role === "employee") {

      filter.createdBy = req.user._id;

    }

    // Technician access

    else if (req.user.role === "technician") {

      filter.assignedTo = req.user._id;

    }

    // Admin access

    else if (req.user.role !== "admin") {

      return res.status(403).json({
        success: false,
        message: "Access denied."
      });

    }

    const ticket = await Ticket.findOne(filter)
      .populate(
        "createdBy",
        "name email department employeeId"
      )
      .populate(
        "assignedTo",
        "name"
      );

    if (!ticket) {

      return res.status(404).json({
        success: false,
        message: "Ticket not found."
      });

    }

    return res.status(200).json({
      success: true,
      ticket
    });

  } catch (error) {

    console.error("Get Ticket Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve ticket."
    });

  }
};


// GET ALL TICKETS - ADMIN

export const getAllTickets = async (req, res) => {
  try {

    const tickets = await Ticket.find()
      .populate(
        "createdBy",
        "name email department employeeId"
      )
      .populate(
        "assignedTo",
        "name"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets
    });

  } catch (error) {

    console.error("Get All Tickets Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve tickets."
    });

  }
};