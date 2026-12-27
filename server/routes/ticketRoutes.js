
import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

import {
    createTicket,
    getMyTickets,
    getTicketById,
    getAllTickets
} from "../controllers/ticketController.js";

import {
    getAssignedTickets,
    startTicket,
    resolveTicket
} from "../controllers/technicianTicketController.js";


const router = express.Router();

router.use(protect);


// EMPLOYEE ROUTES

router.post(
    "/",
    authorize("employee"),
    createTicket
);

router.get(
    "/my-tickets",
    authorize("employee"),
    getMyTickets
);


// ADMIN ROUTES

router.get(
    "/all",
    authorize("admin"),
    getAllTickets
);


// TECHNICIAN ROUTES

router.get(
    "/assigned",
    authorize("technician"),
    getAssignedTickets
);

router.patch(
    "/:id/start",
    authorize("technician"),
    startTicket
);

router.patch(
    "/:id/resolve",
    authorize("technician"),
    resolveTicket
);


// SHARED TICKET DETAILS

router.get(
    "/:id",
    authorize("employee", "technician", "admin"),
    getTicketById
);


export default router;
