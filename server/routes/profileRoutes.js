import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

import {
  getEmployeeProfile,
  updateEmployeeProfile
} from "../controllers/profileController.js";

const router = express.Router();

router.use(protect, authorize("employee"));

router.get("/", getEmployeeProfile);
router.put("/", updateEmployeeProfile);

export default router;