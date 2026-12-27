
import api from "./axios";


export const getAssignedTickets = async () => {

    const response = await api.get("/tickets/assigned");

    return response.data;

};


export const startTicket = async (id) => {

    const response = await api.patch(
        `/tickets/${id}/start`
    );

    return response.data;

};


export const resolveTicket = async (id, resolution) => {

    const response = await api.patch(
        `/tickets/${id}/resolve`,
        { resolution }
    );

    return response.data;

};
