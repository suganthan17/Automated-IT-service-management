
const statusStyles = {

    Open: "bg-zinc-100 text-zinc-600",

    Assigned: "bg-sky-50 text-sky-700",

    "In Progress": "bg-amber-50 text-amber-700",

    Resolved: "bg-green-50 text-green-700"

};

const priorityStyles = {

    Low: "bg-green-50 text-green-700",

    Medium: "bg-amber-50 text-amber-700",

    High: "bg-orange-50 text-orange-700",

    Critical: "bg-red-50 text-red-700"

};


export const TicketStatus = ({ status }) => {

    return (

        <span
            className={`inline-flex items-center
                gap-1.5 rounded-full px-2.5 py-1
                text-xs font-medium
                ${statusStyles[status] ||
                    "bg-zinc-100 text-zinc-600"}`}
        >

            <span className="h-1.5 w-1.5
                rounded-full bg-current"
            />

            {status}

        </span>

    );

};


export const TicketPriority = ({ priority }) => {

    return (

        <span
            className={`inline-flex items-center
                rounded-md px-2.5 py-1
                text-xs font-medium
                ${priorityStyles[priority] ||
                    "bg-zinc-100 text-zinc-600"}`}
        >

            {priority}

        </span>

    );

};
