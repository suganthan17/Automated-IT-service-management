import express from "express";

import {
    createTechnician,
    getTechnicians,
    updateTechnician,
    updateTechnicianStatus
} from "../controllers/technicianController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

// All technician management routes are admin-only
router.use(protect, authorize("admin"));

router.post("/", createTechnician);

router.get("/", getTechnicians);

router.put("/:id", updateTechnician);

router.patch("/:id/status", updateTechnicianStatus);

export default router;