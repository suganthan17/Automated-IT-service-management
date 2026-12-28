import api from "./axios";

// Get assigned tickets
export const getAssignedTickets = async () => {
  const response = await api.get("/tickets/assigned");
  return response.data;
};

// Start working on ticket
export const startTicket = async (id) => {
  const response = await api.patch(
    `/tickets/${id}/start`
  );

  return response.data;
};

// Resolve ticket
export const resolveTicket = async (id, data) => {
  const response = await api.patch(
    `/tickets/${id}/resolve`,
    data
  );

  return response.data;
};