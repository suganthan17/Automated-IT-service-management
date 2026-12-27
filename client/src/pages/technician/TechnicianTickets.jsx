
import { useState, useEffect, useCallback } from "react";

import {
    ClipboardList,
    Search,
    RefreshCw,
    LoaderCircle,
    ChevronDown,
    Play,
    CircleCheck,
    Clock3,
    AlertCircle,
    UserRound
} from "lucide-react";

import {
    getAssignedTickets,
    startTicket,
    resolveTicket
} from "../../api/technicianTicketApi";

import {
    TicketStatus,
    TicketPriority
} from "../../components/common/TicketStatus";

import StatCard from "../../components/common/StatCard";

import notify from "../../utils/notify";


const pageConfig = {

    Assigned: {
        title: "Assigned Tickets",
        description: "View and start your assigned support requests.",
        empty: "No assigned tickets."
    },

    "In Progress": {
        title: "In Progress",
        description: "Manage tickets you are currently working on.",
        empty: "No tickets in progress."
    },

    Resolved: {
        title: "Completed Tickets",
        description: "View your successfully resolved support requests.",
        empty: "No completed tickets."
    }

};


const TechnicianTickets = ({ status = "Assigned" }) => {

    const config = pageConfig[status];

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("All");

    const [expanded, setExpanded] = useState(null);
    const [resolving, setResolving] = useState(null);
    const [resolution, setResolution] = useState("");

    const [updating, setUpdating] = useState(null);


    // FETCH TICKETS

    const fetchTickets = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const response = await getAssignedTickets();

            if (!Array.isArray(response.tickets)) {
                throw new Error("Invalid ticket response.");
            }

            setTickets(response.tickets);

        } catch (error) {

            const message =
                error.response?.data?.message ||
                "Unable to retrieve tickets.";

            setError(message);

            notify.error("Loading failed", message);

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {

        fetchTickets();

    }, [fetchTickets]);


    useEffect(() => {

        setExpanded(null);
        setResolving(null);
        setResolution("");
        setSearch("");
        setPriorityFilter("All");

    }, [status]);


    // START TICKET

    const handleStart = async (id) => {

        if (updating) return;

        try {

            setUpdating(id);

            await startTicket(id);

            notify.success(
                "Ticket started",
                "Ticket moved to In Progress."
            );

            await fetchTickets();

        } catch (error) {

            notify.error(
                "Update failed",
                error.response?.data?.message ||
                "Unable to start ticket."
            );

        } finally {

            setUpdating(null);

        }

    };


    // RESOLVE TICKET

    const handleResolve = async (id) => {

        if (updating) return;

        if (!resolution.trim()) {

            notify.warning(
                "Resolution required",
                "Explain how the issue was resolved."
            );

            return;

        }

        try {

            setUpdating(id);

            await resolveTicket(id, resolution.trim());

            notify.success(
                "Ticket resolved",
                "The ticket has been completed."
            );

            setResolving(null);
            setResolution("");

            await fetchTickets();

        } catch (error) {

            notify.error(
                "Resolution failed",
                error.response?.data?.message ||
                "Unable to resolve ticket."
            );

        } finally {

            setUpdating(null);

        }

    };


    // FILTER TICKETS

    const pageTickets = tickets.filter(
        (ticket) => ticket.status === status
    );

    const priorityOrder = {
        Critical: 4,
        High: 3,
        Medium: 2,
        Low: 1
    };

    const filteredTickets = pageTickets
        .filter((ticket) => {

            const query = search.trim().toLowerCase();

            const matchesSearch = [
                ticket.ticketId,
                ticket.summary,
                ticket.category,
                ticket.createdBy?.name
            ].some((value) =>
                String(value || "")
                    .toLowerCase()
                    .includes(query)
            );

            const matchesPriority =
                priorityFilter === "All" ||
                ticket.priority === priorityFilter;

            return matchesSearch && matchesPriority;

        })
        .sort((a, b) => {

            const difference =
                (priorityOrder[b.priority] || 0) -
                (priorityOrder[a.priority] || 0);

            return difference ||
                new Date(a.createdAt) -
                new Date(b.createdAt);

        });


    const highPriorityTickets = pageTickets.filter(
        (ticket) =>
            ["High", "Critical"].includes(ticket.priority)
    ).length;


    const formatDate = (date) => {

        if (!date) return "—";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

    };


    return (

        <div className="space-y-6">

            {/* PAGE HEADING */}

            <div className="flex flex-wrap items-center
                justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-semibold
                        tracking-tight text-zinc-900">

                        {config.title}

                    </h1>

                    <p className="mt-2 text-sm text-zinc-500">

                        {config.description}

                    </p>

                </div>

                <button
                    onClick={fetchTickets}
                    disabled={loading || Boolean(updating)}
                    className="inline-flex items-center gap-2
                        rounded-lg border border-zinc-200
                        bg-white px-4 py-2.5 text-sm
                        font-medium text-zinc-600
                        hover:bg-teal-50 disabled:opacity-50"
                >

                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />

                    Refresh

                </button>

            </div>


            {/* STATISTICS */}

            <div className="grid grid-cols-1
                gap-4 sm:grid-cols-3">

                <StatCard
                    title={config.title}
                    value={loading || error
                        ? "—"
                        : pageTickets.length}
                    icon={ClipboardList}
                    color="#0F766E"
                    background="#F0FDFA"
                    description="Tickets in this section"
                />

                <StatCard
                    title="High & Critical"
                    value={loading || error
                        ? "—"
                        : highPriorityTickets}
                    icon={AlertCircle}
                    color="#EA580C"
                    background="#FFF7ED"
                    description="High-priority tickets"
                />

                <StatCard
                    title="Total Completed"
                    value={loading || error
                        ? "—"
                        : tickets.filter(
                            (t) => t.status === "Resolved"
                        ).length}
                    icon={CircleCheck}
                    color="#15803D"
                    background="#F0FDF4"
                    description="Successfully resolved"
                />

            </div>


            {/* SEARCH AND FILTER */}

            <section className="flex flex-wrap items-center
                gap-3 rounded-xl border border-zinc-200
                bg-white p-4">

                <div className="relative min-w-[200px] flex-1">

                    <Search
                        size={18}
                        className="absolute left-3 top-1/2
                            -translate-y-1/2 text-zinc-400"
                    />

                    <input
                        type="text"
                        aria-label="Search tickets"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search tickets..."
                        className="w-full rounded-lg border
                            border-zinc-200 py-2.5 pl-10 pr-4
                            text-sm outline-none
                            focus:border-teal-500
                            focus:ring-2 focus:ring-teal-100"
                    />

                </div>

                <select
                    aria-label="Filter by priority"
                    value={priorityFilter}
                    onChange={(e) =>
                        setPriorityFilter(e.target.value)
                    }
                    className="rounded-lg border border-zinc-200
                        bg-white px-4 py-2.5 text-sm
                        text-zinc-600 outline-none"
                >

                    {["All", "Critical", "High", "Medium", "Low"]
                        .map((priority) => (

                        <option
                            key={priority}
                            value={priority}
                        >

                            {priority === "All"
                                ? "All Priorities"
                                : priority}

                        </option>

                    ))}

                </select>

            </section>


            {/* LOADING */}

            {loading ? (

                <div className="flex items-center justify-center
                    gap-3 rounded-xl border border-zinc-200
                    bg-white py-20 text-sm text-zinc-500">

                    <LoaderCircle
                        size={24}
                        className="animate-spin text-teal-600"
                    />

                    Loading tickets...

                </div>

            ) : error ? (

                <div className="flex flex-col items-center
                    gap-3 rounded-xl border border-red-100
                    bg-white py-16">

                    <AlertCircle
                        size={30}
                        className="text-red-500"
                    />

                    <p className="text-sm text-zinc-600">
                        {error}
                    </p>

                    <button
                        onClick={fetchTickets}
                        className="text-sm font-medium
                            text-teal-700 hover:underline"
                    >

                        Try again

                    </button>

                </div>

            ) : filteredTickets.length === 0 ? (

                <div className="flex flex-col items-center
                    justify-center gap-3 rounded-xl
                    border border-zinc-200 bg-white py-20">

                    <div className="flex h-16 w-16
                        items-center justify-center
                        rounded-xl bg-teal-50 text-teal-600">

                        <ClipboardList size={32} />

                    </div>

                    <h3 className="font-medium text-zinc-800">

                        {pageTickets.length === 0
                            ? config.empty
                            : "No matching tickets."}

                    </h3>

                    <p className="text-sm text-zinc-500">

                        {pageTickets.length === 0
                            ? "Your tickets will appear here."
                            : "Try changing your search or filter."}

                    </p>

                </div>

            ) : (

                <div className="space-y-4">

                    {filteredTickets.map((ticket) => (

                        <article
                            key={ticket._id}
                            className="overflow-hidden rounded-xl
                                border border-zinc-200 bg-white"
                        >

                            {/* TICKET HEADER */}

                            <div className="space-y-4 p-5 sm:p-6">

                                <div className="flex flex-wrap
                                    items-center justify-between
                                    gap-3">

                                    <span className="break-all
                                        text-xs font-medium
                                        text-teal-700">

                                        {ticket.ticketId}

                                    </span>

                                    <div className="flex
                                        items-center gap-2">

                                        <TicketPriority
                                            priority={ticket.priority}
                                        />

                                        <TicketStatus
                                            status={ticket.status}
                                        />

                                    </div>

                                </div>

                                <h2 className="font-semibold
                                    text-zinc-900">

                                    {ticket.summary}

                                </h2>

                                <div className="flex flex-wrap
                                    items-center gap-x-5 gap-y-2
                                    text-xs text-zinc-500">

                                    <span className="rounded-md
                                        bg-teal-50 px-2 py-1
                                        font-medium text-teal-700">

                                        {ticket.category}

                                    </span>

                                    <span className="flex
                                        items-center gap-1.5">

                                        <UserRound size={14} />

                                        {ticket.createdBy?.name ||
                                            "Unknown Employee"}

                                    </span>

                                    <span className="flex
                                        items-center gap-1.5">

                                        <Clock3 size={14} />

                                        {formatDate(ticket.createdAt)}

                                    </span>

                                </div>


                                {/* ACTION BUTTONS */}

                                <div className="flex flex-wrap
                                    items-center justify-end gap-3">

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpanded(
                                                expanded === ticket._id
                                                    ? null
                                                    : ticket._id
                                            )
                                        }
                                        className="inline-flex
                                            items-center gap-2
                                            rounded-lg border
                                            border-zinc-200
                                            px-4 py-2.5 text-sm
                                            text-zinc-600
                                            hover:bg-zinc-50"
                                    >

                                        {expanded === ticket._id
                                            ? "Hide Details"
                                            : "View Details"}

                                        <ChevronDown
                                            size={16}
                                            className={
                                                expanded === ticket._id
                                                    ? "rotate-180"
                                                    : ""
                                            }
                                        />

                                    </button>


                                    {ticket.status === "Assigned" && (

                                        <button
                                            onClick={() =>
                                                handleStart(ticket._id)
                                            }
                                            disabled={Boolean(updating)}
                                            className="inline-flex
                                                items-center gap-2
                                                rounded-lg bg-[#0F766E]
                                                px-4 py-2.5 text-sm
                                                font-medium text-white
                                                hover:bg-[#115E59]
                                                disabled:opacity-50"
                                        >

                                            {updating === ticket._id
                                                ? <LoaderCircle
                                                    size={16}
                                                    className="animate-spin"
                                                  />
                                                : <Play size={16} />}

                                            Start Working

                                        </button>

                                    )}


                                    {ticket.status === "In Progress" && (

                                        <button
                                            disabled={Boolean(updating)}
                                            onClick={() => {

                                                setExpanded(ticket._id);
                                                setResolving(ticket._id);
                                                setResolution("");

                                            }}
                                            className="inline-flex
                                                items-center gap-2
                                                rounded-lg bg-[#0F766E]
                                                px-4 py-2.5 text-sm
                                                font-medium text-white
                                                hover:bg-[#115E59]
                                                disabled:opacity-50"
                                        >

                                            <CircleCheck size={16} />

                                            Resolve Ticket

                                        </button>

                                    )}

                                </div>

                            </div>


                            {/* EXPANDED DETAILS */}

                            {expanded === ticket._id && (

                                <div className="space-y-5 border-t
                                    border-zinc-200 bg-zinc-50
                                    p-5 sm:p-6">

                                    <div>

                                        <h3 className="mb-2 text-sm
                                            font-semibold text-zinc-800">

                                            Issue Description

                                        </h3>

                                        <p className="whitespace-pre-wrap
                                            break-words text-sm
                                            leading-relaxed text-zinc-600">

                                            {ticket.description}

                                        </p>

                                    </div>

                                    <div>

                                        <h3 className="mb-2 text-sm
                                            font-semibold text-zinc-800">

                                            Original Employee Report

                                        </h3>

                                        <p className="whitespace-pre-wrap
                                            break-words text-sm
                                            text-zinc-600">

                                            {ticket.originalIssue}

                                        </p>

                                    </div>


                                    <div className="grid grid-cols-1
                                        gap-4 sm:grid-cols-2">

                                        {[
                                            ["Employee", ticket.createdBy?.name],
                                            ["Email", ticket.createdBy?.email],
                                            ["Impact", ticket.impact],
                                            ["Urgency", ticket.urgency],
                                            ["Assigned At", formatDate(ticket.assignedAt)],
                                            ["Last Updated", formatDate(ticket.updatedAt)]
                                        ].map(([label, value]) => (

                                            <div key={label}>

                                                <p className="text-xs
                                                    text-zinc-500">

                                                    {label}

                                                </p>

                                                <p className="mt-1
                                                    break-words text-sm
                                                    font-medium
                                                    text-zinc-800">

                                                    {value || "—"}

                                                </p>

                                            </div>

                                        ))}

                                    </div>


                                    {/* COMPLETED RESOLUTION */}

                                    {ticket.status === "Resolved" && (

                                        <div className="rounded-lg
                                            border border-green-100
                                            bg-green-50 p-4">

                                            <h3 className="flex
                                                items-center gap-2
                                                text-sm font-semibold
                                                text-green-800">

                                                <CircleCheck size={17} />

                                                Resolution

                                            </h3>

                                            <p className="mt-2
                                                whitespace-pre-wrap
                                                break-words text-sm
                                                text-green-800">

                                                {ticket.resolution}

                                            </p>

                                            <p className="mt-3
                                                text-xs text-green-700">

                                                Resolved on:{" "}
                                                {formatDate(ticket.resolvedAt)}

                                            </p>

                                        </div>

                                    )}


                                    {/* RESOLUTION FORM */}

                                    {ticket.status === "In Progress" &&
                                        resolving === ticket._id && (

                                        <div className="space-y-3
                                            rounded-xl border
                                            border-teal-100
                                            bg-white p-4">

                                            <label
                                                htmlFor={`resolution-${ticket._id}`}
                                                className="text-sm
                                                    font-semibold
                                                    text-zinc-800"
                                            >

                                                Resolution Details

                                            </label>

                                            <textarea
                                                id={`resolution-${ticket._id}`}
                                                value={resolution}
                                                onChange={(e) =>
                                                    setResolution(
                                                        e.target.value
                                                    )
                                                }
                                                disabled={Boolean(updating)}
                                                rows={5}
                                                maxLength={5000}
                                                placeholder="Explain the cause of the issue and how you resolved it..."
                                                className="w-full resize-y
                                                    rounded-lg border
                                                    border-zinc-200
                                                    p-3 text-sm
                                                    outline-none
                                                    focus:border-teal-500
                                                    focus:ring-2
                                                    focus:ring-teal-100"
                                            />

                                            <div className="flex
                                                justify-end gap-3">

                                                <button
                                                    disabled={Boolean(updating)}
                                                    onClick={() => {

                                                        setResolving(null);
                                                        setResolution("");

                                                    }}
                                                    className="rounded-lg
                                                        border
                                                        border-zinc-200
                                                        px-4 py-2.5
                                                        text-sm
                                                        text-zinc-600"
                                                >

                                                    Cancel

                                                </button>

                                                <button
                                                    disabled={Boolean(updating)}
                                                    onClick={() =>
                                                        handleResolve(ticket._id)
                                                    }
                                                    className="inline-flex
                                                        items-center gap-2
                                                        rounded-lg
                                                        bg-[#0F766E]
                                                        px-4 py-2.5
                                                        text-sm
                                                        font-medium
                                                        text-white
                                                        disabled:opacity-50"
                                                >

                                                    {updating === ticket._id
                                                        ? <LoaderCircle
                                                            size={16}
                                                            className="animate-spin"
                                                          />
                                                        : <CircleCheck size={16} />}

                                                    Confirm Resolution

                                                </button>

                                            </div>

                                        </div>

                                    )}

                                </div>

                            )}

                        </article>

                    ))}

                </div>

            )}

        </div>

    );

};

export default TechnicianTickets;
