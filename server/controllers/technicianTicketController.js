import mongoose from "mongoose";

import Ticket from "../models/Ticket.js";

import {
  validateWorkstation,
  hasOnSiteLocation
} from "../utils/validateWorkstation.js";

const RESOLUTION_METHODS = [
  "Remote",
  "On-site",
  "Hybrid"
];


// GET ASSIGNED TICKETS

export const getAssignedTickets = async (req, res) => {
  try {

    const tickets = await Ticket.find({
      assignedTo: req.user._id
    })
      .populate(
        "createdBy",
        "name email department employeeId"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets
    });

  } catch (error) {
    console.error("Get Assigned Tickets Error:", error);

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
    ).populate(
      "createdBy",
      "name email department employeeId"
    );

    if (!ticket) {
      return res.status(409).json({
        success: false,
        message:
          "Ticket is unavailable or has already been started."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ticket marked as In Progress.",
      ticket
    });

  } catch (error) {
    console.error("Start Ticket Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to start ticket."
    });
  }
};


// RESOLVE TICKET

export const resolveTicket = async (req, res) => {
  try {

    const { id } = req.params;

    const {
      resolution,
      resolutionMethod,
      workstation
    } = req.body;

    // Validate ticket ID

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID."
      });
    }

    // Validate resolution description

    if (
      typeof resolution !== "string" ||
      !resolution.trim() ||
      resolution.trim().length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter valid resolution details."
      });
    }

    // Validate resolution method

    if (!RESOLUTION_METHODS.includes(resolutionMethod)) {
      return res.status(400).json({
        success: false,
        message: "Select a valid resolution method."
      });
    }

    // Check ticket ownership and status

    const filter = {
      _id: id,
      assignedTo: req.user._id,
      status: "In Progress"
    };

    const existingTicket = await Ticket.findOne(filter);

    if (!existingTicket) {
      return res.status(409).json({
        success: false,
        message:
          "Ticket is unavailable or cannot be resolved."
      });
    }

    // Determine whether physical assistance was required

    const requiresLocation =
      resolutionMethod === "On-site" ||
      resolutionMethod === "Hybrid";

    // Validate workstation details

    let confirmedWorkstation;

    try {

      confirmedWorkstation = validateWorkstation(
        workstation ??
        existingTicket.workstation?.toObject() ??
        {}
      );

    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    // Require location for physical assistance

    if (
      requiresLocation &&
      !hasOnSiteLocation(confirmedWorkstation)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Building, floor and desk number or additional location details are required for on-site support."
      });
    }

    // Prepare resolution update

    const update = {
      status: "Resolved",
      resolution: resolution.trim(),
      resolutionMethod,
      resolvedAt: new Date()
    };

    // Save confirmed location for on-site or hybrid support

    if (requiresLocation) {
      update.workstation = confirmedWorkstation;
    }

    // Resolve ticket

    const ticket = await Ticket.findOneAndUpdate(
      {
        ...filter,
        updatedAt: existingTicket.updatedAt
      },
      {
        $set: update
      },
      {
        new: true,
        runValidators: true
      }
    ).populate(
      "createdBy",
      "name email department employeeId"
    );

    if (!ticket) {
      return res.status(409).json({
        success: false,
        message:
          "Ticket status changed. Refresh and try again."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ticket resolved successfully.",
      ticket
    });

  } catch (error) {
    console.error("Resolve Ticket Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resolve ticket."
    });
  }
};