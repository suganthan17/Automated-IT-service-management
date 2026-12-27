
const priorityMatrix = {
    Individual: {
        Low: "Low",
        Medium: "Medium",
        High: "High"
    },

    "Multiple Users": {
        Low: "Medium",
        Medium: "High",
        High: "High"
    },

    Organization: {
        Low: "High",
        Medium: "High",
        High: "Critical"
    }
};

export const calculatePriority = (impact, urgency) => {

    const priority = priorityMatrix[impact]?.[urgency];

    if (!priority) {
        throw new Error("Invalid impact or urgency.");
    }

    return priority;

};
