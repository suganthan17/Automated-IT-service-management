import express from "express";

import {
    register,
    login,
    getMe
} from "../controllers/authController.js";

import { googleLogin } from "../controllers/googleAuthController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleLogin);

router.get("/me", protect, getMe);

export default router;