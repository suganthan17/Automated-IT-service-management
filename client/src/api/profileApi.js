import api from "./axios";

export const getEmployeeProfile = async () => {
  const response = await api.get("/profile");
  return response.data;
};

export const updateEmployeeProfile = async (data) => {
  const response = await api.put("/profile", data);
  return response.data;
};