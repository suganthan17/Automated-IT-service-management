
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import technicianRoutes from "./routes/technicianRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

import {
    startAssignmentWorker
} from "./services/assignmentWorker.js";


dotenv.config();


const app = express();

const PORT = process.env.PORT || 5000;


// ALLOWED FRONTEND ORIGINS

const allowedOrigins = (

    process.env.CLIENT_URL ||
    "http://localhost:5173"

)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);


// MIDDLEWARE

app.use(cors({

    origin: (origin, callback) => {

        if (
            !origin ||
            allowedOrigins.includes(origin)
        ) {

            callback(null, true);

        } else {

            callback(
                new Error("Not allowed by CORS")
            );

        }

    }

}));


app.use(express.json({
    limit: "100kb"
}));


// HEALTH CHECK

app.get("/api/health", (req, res) => {

    res.status(200).json({

        success: true,

        message: "ITSM API is running"

    });

});


// API ROUTES

app.use("/api/auth", authRoutes);

app.use("/api/technicians", technicianRoutes);

app.use("/api/tickets", ticketRoutes);

app.use("/api/ai", aiRoutes);


// UNKNOWN API ROUTES

app.use("/api", (req, res) => {

    res.status(404).json({

        success: false,

        message: "API endpoint not found."

    });

});


// START SERVER

const startServer = async () => {

    try {

        if (!process.env.JWT_SECRET) {

            throw new Error(
                "JWT_SECRET is not configured."
            );

        }


        await connectDB();


        app.listen(PORT, () => {

            console.log(
                `Server running on port ${PORT}`
            );


            // Start automatic ticket assignment

            startAssignmentWorker();

        });


    } catch (error) {

        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);

    }

};


startServer();
