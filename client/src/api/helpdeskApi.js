
import api from "./axios";


export const createConversation = async () => {

    const response = await api.post(
        "/helpdesk/conversations"
    );

    return response.data;

};


export const getConversations = async () => {

    const response = await api.get(
        "/helpdesk/conversations"
    );

    return response.data;

};


export const getConversation = async (id) => {

    const response = await api.get(
        `/helpdesk/conversations/${id}`
    );

    return response.data;

};


export const sendMessage = async (id, message) => {

    const response = await api.post(
        `/helpdesk/conversations/${id}/messages`,
        { message },
        { timeout: 40000 }
    );

    return response.data;

};


export const markConversationSolved = async (id) => {

    const response = await api.patch(
        `/helpdesk/conversations/${id}/solved`
    );

    return response.data;

};
