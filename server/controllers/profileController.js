import User from "../models/User.js";

import {
  validateWorkstation
} from "../utils/validateWorkstation.js";

export const getEmployeeProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select(
        "name email avatar role department employeeId workstation"
      );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    res.json({
      success: true,
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load profile."
    });
  }
};

export const updateEmployeeProfile = async (req, res) => {
  try {
    const {
      department,
      employeeId,
      workstation
    } = req.body;

    if (
      typeof department !== "string" ||
      department.trim().length > 100 ||
      typeof employeeId !== "string" ||
      employeeId.trim().length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee information."
      });
    }

    let location;

    try {
      location = validateWorkstation(workstation);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        role: "employee",
        isActive: true
      },
      {
        $set: {
          department: department.trim(),
          employeeId: employeeId.trim(),
          workstation: location
        }
      },
      {
        new: true,
        runValidators: true
      }
    ).select(
      "name email avatar role department employeeId workstation"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    res.json({
      success: true,
      message: "Profile updated successfully.",
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update profile."
    });
  }
};