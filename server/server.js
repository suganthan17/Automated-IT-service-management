import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import technicianRoutes from "./routes/technicianRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ITSM API is running"
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/technicians", technicianRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {

    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is missing");
        process.exit(1);
    }

    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();