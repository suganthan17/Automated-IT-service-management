
import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

import { generateTicket } from
    "../controllers/aiController.js";

const router = express.Router();

router.post(
    "/generate-ticket",
    protect,
    authorize("employee"),
    generateTicket
);

export default router;
