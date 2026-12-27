
import User from "../models/User.js";
import Ticket from "../models/Ticket.js";

const priorityOrder = {
    Critical: 4,
    High: 3,
    Medium: 2,
    Low: 1
};

let assignmentRunning = false;


// FIND SUITABLE TECHNICIAN

export const findAvailableTechnician = async (category) => {

    const technicians = await User.find({
        role: "technician",
        isActive: true,
        expertise: category
    })
        .select("_id name")
        .sort({ createdAt: 1, _id: 1 });


    if (technicians.length === 0) {

        return null;

    }


    let selectedTechnician = null;

    let minimumWorkload = Infinity;


    for (const technician of technicians) {

        const workload = await Ticket.countDocuments({

            assignedTo: technician._id,

            status: {
                $in: ["Assigned", "In Progress"]
            }

        });


        if (workload < minimumWorkload) {

            minimumWorkload = workload;

            selectedTechnician = technician;

        }

    }


    return selectedTechnician;

};


// AUTOMATICALLY ASSIGN PENDING TICKETS

export const assignPendingTickets = async () => {

    // Prevent overlapping pending assignment processes

    if (assignmentRunning) {

        return 0;

    }

    assignmentRunning = true;


    try {

        const tickets = await Ticket.find({

            status: "Open",

            assignedTo: null

        });


        if (tickets.length === 0) {

            return 0;

        }


        // Sort by priority and creation date

        tickets.sort((a, b) => {

            const priorityDifference =

                (priorityOrder[b.priority] || 0) -

                (priorityOrder[a.priority] || 0);


            return priorityDifference ||

                new Date(a.createdAt) -

                new Date(b.createdAt);

        });


        let assignedCount = 0;


        for (const ticket of tickets) {

            const technician =

                await findAvailableTechnician(
                    ticket.category
                );


            // No suitable technician

            if (!technician) {

                continue;

            }


            // Assign only if ticket is still unassigned

            const updatedTicket =

                await Ticket.findOneAndUpdate(

                    {
                        _id: ticket._id,

                        status: "Open",

                        assignedTo: null
                    },

                    {
                        $set: {

                            assignedTo: technician._id,

                            assignedAt: new Date(),

                            status: "Assigned"

                        }
                    },

                    {
                        new: true,
                        runValidators: true
                    }

                );


            if (updatedTicket) {

                assignedCount++;

                console.log(
                    `[Auto Assignment] ${ticket.ticketId} assigned to ${technician.name}`
                );

            }

        }


        if (assignedCount > 0) {

            console.log(
                `[Auto Assignment] Successfully assigned ${assignedCount} pending ticket(s).`
            );

        }


        return assignedCount;


    } catch (error) {

        console.error(
            "[Auto Assignment] Failed:",
            error.message
        );

        return 0;


    } finally {

        assignmentRunning = false;

    }

};
