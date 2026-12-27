
import { assignPendingTickets } from "./assignmentService.js";


let assignmentTimer = null;


export const startAssignmentWorker = () => {

    // Prevent multiple timers

    if (assignmentTimer) {

        return;

    }


    console.log(
        "[Auto Assignment] Worker started."
    );


    // Check pending tickets immediately

    void assignPendingTickets();


    // Check every 60 seconds

    assignmentTimer = setInterval(() => {

        void assignPendingTickets();

    }, 60 * 1000);

};


export const stopAssignmentWorker = () => {

    if (assignmentTimer) {

        clearInterval(assignmentTimer);

        assignmentTimer = null;

        console.log(
            "[Auto Assignment] Worker stopped."
        );

    }

};
