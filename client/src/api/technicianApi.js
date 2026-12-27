
import api from "./axios";

// Get all technicians
export const getTechnicians = async () => {
    const response = await api.get("/technicians");
    return response.data;
};

// Create technician
export const createTechnician = async (data) => {
    const response = await api.post("/technicians", data);
    return response.data;
};

// Update technician
export const updateTechnician = async (id, data) => {
    const response = await api.put(
        `/technicians/${id}`,
        data
    );

    return response.data;
};

// Activate or deactivate technician
export const updateTechnicianStatus = async (id, isActive) => {
    const response = await api.patch(
        `/technicians/${id}/status`,
        { isActive }
    );

    return response.data;
};
