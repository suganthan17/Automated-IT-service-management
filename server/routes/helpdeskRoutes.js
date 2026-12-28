
import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

import {
    createConversation,
    getConversations,
    getConversation,
    sendMessage,
    markConversationSolved
} from "../controllers/helpdeskController.js";

const router = express.Router();

router.use(protect, authorize("employee"));

router.post("/conversations", createConversation);

router.get("/conversations", getConversations);

router.get("/conversations/:id", getConversation);

router.post(
    "/conversations/:id/messages",
    sendMessage
);

router.patch(
    "/conversations/:id/solved",
    markConversationSolved
);

export default router;
