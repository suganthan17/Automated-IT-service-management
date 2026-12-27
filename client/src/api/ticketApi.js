
import api from "./axios";


// Create ticket

export const createTicket = async (data) => {

    const response = await api.post(
        "/tickets",
        data
    );

    return response.data;

};


// Get employee's tickets

export const getMyTickets = async () => {

    const response = await api.get(
        "/tickets/my-tickets"
    );

    return response.data;

};


// Get individual ticket

export const getTicketById = async (id) => {

    const response = await api.get(
        `/tickets/${id}`
    );

    return response.data;

};


// Get all tickets — Admin

export const getAllTickets = async () => {

    const response = await api.get(
        "/tickets/all"
    );

    return response.data;

};
