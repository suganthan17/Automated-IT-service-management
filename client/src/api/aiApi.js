
import api from "./axios";

export const generateTicketWithAI = async (issue) => {

    const response = await api.post(
        "/ai/generate-ticket",
        { issue },
        { timeout: 40000 }
    );

    return response.data;

};
