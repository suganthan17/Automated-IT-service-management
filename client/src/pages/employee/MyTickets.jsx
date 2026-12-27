
import { useState, useEffect, useCallback } from "react";

import { Link } from "react-router-dom";

import {
    Ticket,
    Clock3,
    CircleCheck,
    Plus,
    Search,
    RefreshCw,
    ClipboardList,
    LoaderCircle,
    ChevronDown,
    AlertCircle
} from "lucide-react";

import { getMyTickets } from "../../api/ticketApi";

import StatCard from "../../components/common/StatCard";

import {
    TicketStatus,
    TicketPriority
} from "../../components/common/TicketStatus";

import notify from "../../utils/notify";


const MyTickets = () => {

    const [tickets, setTickets] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [statusFilter, setStatusFilter] = useState("all");

    const [expandedTicket, setExpandedTicket] = useState(null);


    // Fetch employee's tickets

    const fetchTickets = useCallback(async () => {

        try {

            setLoading(true);

            setError("");

            const response = await getMyTickets();

            setTickets(response.tickets);

        } catch (error) {

            const message =
                error.response?.data?.message ||
                "Unable to retrieve your tickets.";

            setError(message);

            notify.error(

                "Loading failed",

                message,

                { id: "my-tickets-error" }

            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {

        fetchTickets();

    }, [fetchTickets]);


    // Filter tickets

    const filteredTickets = tickets.filter((ticket) => {

        const query = search.trim().toLowerCase();

        const matchesSearch = [

            ticket.ticketId,

            ticket.summary,

            ticket.category

        ].some((value) =>

            value?.toLowerCase().includes(query)

        );

        const matchesStatus =

            statusFilter === "all" ||

            ticket.status === statusFilter;

        return matchesSearch && matchesStatus;

    });


    // Ticket statistics

    const statistics = [

        {
            title: "Total Tickets",
            value: tickets.length,
            icon: Ticket,
            color: "#0369A1",
            background: "#E0F2FE",
            description: "All submitted tickets"
        },

        {
            title: "Active Tickets",
            value: tickets.filter(
                (ticket) => ticket.status !== "Resolved"
            ).length,
            icon: Clock3,
            color: "#B45309",
            background: "#FFFBEB",
            description: "Awaiting resolution"
        },

        {
            title: "Resolved Tickets",
            value: tickets.filter(
                (ticket) => ticket.status === "Resolved"
            ).length,
            icon: CircleCheck,
            color: "#15803D",
            background: "#F0FDF4",
            description: "Successfully completed"
        }

    ];


    const formatDate = (date) => {

        if (!date) return "—";

        return new Date(date).toLocaleString(

            "en-IN",

            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }

        );

    };


    const toggleTicket = (id) => {

        setExpandedTicket((previous) =>

            previous === id ? null : id

        );

    };


    return (

        <div className="space-y-6">

            {/* Page heading */}

            <div className="flex flex-wrap
                items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-semibold
                        tracking-tight text-zinc-900">

                        My Tickets

                    </h1>

                    <p className="mt-2 text-sm text-zinc-500">

                        Track and manage your IT support requests.

                    </p>

                </div>

                <Link
                    to="/employee/raise-ticket"
                    className="inline-flex items-center
                        gap-2 rounded-lg bg-[#0369A1]
                        px-4 py-3 text-sm font-medium
                        text-white hover:bg-[#075985]"
                >

                    <Plus size={18} />

                    Raise Ticket

                </Link>

            </div>


            {/* Statistics */}

            <div className="grid grid-cols-1
                gap-5 md:grid-cols-3">

                {statistics.map((stat) => (

                    <StatCard
                        key={stat.title}
                        {...stat}
                        value={
                            loading || error
                                ? "—"
                                : stat.value
                        }
                    />

                ))}

            </div>


            {/* Ticket list */}

            <section className="overflow-hidden
                rounded-xl border border-zinc-200
                bg-white">

                {/* Filters */}

                <div className="flex flex-wrap
                    items-center justify-between
                    gap-3 border-b
                    border-zinc-200 p-5">

                    <div className="relative
                        w-full sm:max-w-[340px]">

                        <Search
                            size={18}
                            className="absolute left-3
                                top-1/2 -translate-y-1/2
                                text-zinc-400"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search tickets..."
                            aria-label="Search tickets"
                            className="h-10 w-full rounded-lg
                                border border-zinc-200
                                pl-10 pr-4 text-sm
                                outline-none
                                focus:border-sky-500
                                focus:ring-2
                                focus:ring-sky-100"
                        />

                    </div>

                    <div className="flex items-center gap-3">

                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                            aria-label="Filter ticket status"
                            className="h-10 rounded-lg
                                border border-zinc-200
                                bg-white px-3 text-sm
                                text-zinc-700 outline-none"
                        >

                            <option value="all">
                                All statuses
                            </option>

                            <option value="Open">
                                Open
                            </option>

                            <option value="Assigned">
                                Assigned
                            </option>

                            <option value="In Progress">
                                In Progress
                            </option>

                            <option value="Resolved">
                                Resolved
                            </option>

                        </select>

                        <button
                            type="button"
                            onClick={fetchTickets}
                            disabled={loading}
                            aria-label="Refresh tickets"
                            className="flex h-10 w-10
                                items-center justify-center
                                rounded-lg border
                                border-zinc-200
                                text-zinc-500
                                hover:bg-sky-50
                                hover:text-[#0369A1]
                                disabled:opacity-50"
                        >

                            <RefreshCw
                                size={17}
                                className={
                                    loading
                                        ? "animate-spin"
                                        : ""
                                }
                            />

                        </button>

                    </div>

                </div>


                {/* Loading state */}

                {loading ? (

                    <div className="flex items-center
                        justify-center gap-3
                        px-6 py-20 text-sm text-zinc-500">

                        <LoaderCircle
                            size={23}
                            className="animate-spin
                                text-[#0369A1]"
                        />

                        Loading tickets...

                    </div>

                ) : error ? (

                    <div className="flex flex-col
                        items-center justify-center
                        gap-3 p-12 text-center">

                        <AlertCircle
                            size={30}
                            className="text-red-500"
                        />

                        <p className="text-sm text-zinc-600">

                            {error}

                        </p>

                        <button
                            onClick={fetchTickets}
                            className="rounded-lg
                                bg-sky-50 px-4 py-2
                                text-sm font-medium
                                text-[#0369A1]"
                        >

                            Try again

                        </button>

                    </div>

                ) : filteredTickets.length === 0 ? (

                    <div className="flex flex-col
                        items-center justify-center
                        gap-3 px-6 py-20">

                        <div className="flex h-14 w-14
                            items-center justify-center
                            rounded-xl bg-sky-50
                            text-[#0369A1]">

                            <ClipboardList size={28} />

                        </div>

                        <h3 className="font-medium
                            text-zinc-800">

                            No tickets found

                        </h3>

                        <p className="text-center text-xs
                            text-zinc-500">

                            Raise a new ticket or
                            change your search filters.

                        </p>

                    </div>

                ) : (

                    <div className="divide-y
                        divide-zinc-100">

                        {filteredTickets.map((ticket) => (

                            <div key={ticket._id}>

                                {/* Ticket summary */}

                                <button
                                    type="button"
                                    onClick={() =>
                                        toggleTicket(ticket._id)
                                    }
                                    aria-expanded={
                                        expandedTicket === ticket._id
                                    }
                                    className="flex w-full
                                        flex-wrap items-center
                                        justify-between gap-4
                                        px-6 py-5 text-left
                                        transition-colors
                                        hover:bg-zinc-50"
                                >

                                    <div className="flex
                                        min-w-0 flex-1
                                        items-start gap-3">

                                        <div className="flex
                                            h-10 w-10 shrink-0
                                            items-center
                                            justify-center
                                            rounded-lg bg-sky-50
                                            text-[#0369A1]">

                                            <Ticket size={20} />

                                        </div>

                                        <div className="min-w-0">

                                            <p className="break-words
                                                text-[10px]
                                                text-zinc-400">

                                                {ticket.ticketId}

                                            </p>

                                            <h3 className="mt-1
                                                break-words
                                                text-sm font-semibold
                                                text-zinc-900">

                                                {ticket.summary}

                                            </h3>

                                            <p className="mt-1
                                                text-xs text-zinc-500">

                                                {ticket.category}

                                                {" · "}

                                                {formatDate(ticket.createdAt)}

                                            </p>

                                        </div>

                                    </div>

                                    <div className="flex
                                        items-center gap-3">

                                        <TicketPriority
                                            priority={ticket.priority}
                                        />

                                        <TicketStatus
                                            status={ticket.status}
                                        />

                                        <ChevronDown
                                            size={17}
                                            className={`text-zinc-400
                                                transition-transform
                                                ${expandedTicket === ticket._id
                                                    ? "rotate-180"
                                                    : ""}`}
                                        />

                                    </div>

                                </button>


                                {/* Expanded ticket details */}

                                {expandedTicket === ticket._id && (

                                    <div className="space-y-5
                                        border-t border-zinc-100
                                        bg-zinc-50/60 p-6">

                                        <div>

                                            <h4 className="mb-2
                                                text-xs font-semibold
                                                text-zinc-700">

                                                Description

                                            </h4>

                                            <p className="whitespace-pre-wrap
                                                break-words text-sm
                                                leading-relaxed
                                                text-zinc-600">

                                                {ticket.description}

                                            </p>

                                        </div>

                                        <div className="grid
                                            grid-cols-1 gap-4
                                            sm:grid-cols-2
                                            lg:grid-cols-4">

                                            <div>

                                                <p className="text-xs
                                                    text-zinc-500">

                                                    Assigned Technician

                                                </p>

                                                <p className="mt-1
                                                    text-sm font-medium
                                                    text-zinc-800">

                                                    {ticket.assignedTo?.name ||
                                                        "Awaiting assignment"}

                                                </p>

                                            </div>

                                            <div>

                                                <p className="text-xs
                                                    text-zinc-500">

                                                    Impact

                                                </p>

                                                <p className="mt-1
                                                    text-sm font-medium">

                                                    {ticket.impact}

                                                </p>

                                            </div>

                                            <div>

                                                <p className="text-xs
                                                    text-zinc-500">

                                                    Urgency

                                                </p>

                                                <p className="mt-1
                                                    text-sm font-medium">

                                                    {ticket.urgency}

                                                </p>

                                            </div>

                                            <div>

                                                <p className="text-xs
                                                    text-zinc-500">

                                                    Last Updated

                                                </p>

                                                <p className="mt-1
                                                    text-sm font-medium">

                                                    {formatDate(ticket.updatedAt)}

                                                </p>

                                            </div>

                                        </div>

                                        {ticket.resolution && (

                                            <div className="rounded-lg
                                                border border-green-100
                                                bg-green-50 p-4">

                                                <h4 className="text-sm
                                                    font-semibold
                                                    text-green-800">

                                                    Resolution

                                                </h4>

                                                <p className="mt-2
                                                    whitespace-pre-wrap
                                                    break-words
                                                    text-sm
                                                    text-green-700">

                                                    {ticket.resolution}

                                                </p>

                                            </div>

                                        )}

                                    </div>

                                )}

                            </div>

                        ))}

                    </div>

                )}


                {/* Footer */}

                <div className="border-t border-zinc-200
                    px-6 py-4">

                    <p className="text-xs text-zinc-500">

                        {loading || error

                            ? "Ticket list"

                            : `Showing ${filteredTickets.length} of ${tickets.length} tickets`

                        }

                    </p>

                </div>

            </section>

        </div>

    );

};

export default MyTickets;
