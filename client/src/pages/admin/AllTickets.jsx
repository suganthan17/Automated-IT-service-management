
import { useState, useEffect, useCallback } from "react";

import {
    Ticket,
    Clock3,
    CircleCheck,
    UserRoundX,
    Search,
    RefreshCw,
    LoaderCircle,
    ClipboardList,
    AlertCircle,
    ChevronDown,
    Eye,
    X
} from "lucide-react";

import { getAllTickets } from "../../api/ticketApi";

import { TICKET_CATEGORIES } from
    "../../constants/ticketCategories";

import StatCard from "../../components/common/StatCard";

import {
    TicketStatus,
    TicketPriority
} from "../../components/common/TicketStatus";

import notify from "../../utils/notify";


const AllTickets = () => {

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [statusFilter, setStatusFilter] = useState("All");

    const [priorityFilter, setPriorityFilter] = useState("All");

    const [categoryFilter, setCategoryFilter] = useState("All");

    const [sortBy, setSortBy] = useState("Newest");

    const [expandedTicket, setExpandedTicket] = useState(null);


    // FETCH ALL TICKETS

    const fetchTickets = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const response = await getAllTickets();

            if (!Array.isArray(response.tickets)) {

                throw new Error("Invalid ticket response.");

            }

            setTickets(response.tickets);

        } catch (error) {

            const message =
                error.response?.data?.message ||
                "Unable to retrieve tickets.";

            setError(message);

            notify.error(
                "Loading failed",
                message
            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {

        fetchTickets();

    }, [fetchTickets]);


    // DASHBOARD STATISTICS

    const totalTickets = tickets.length;

    const unassignedTickets = tickets.filter(
        (ticket) =>
            !ticket.assignedTo &&
            ticket.status !== "Resolved"
    ).length;

    const activeTickets = tickets.filter(
        (ticket) =>
            ["Assigned", "In Progress"].includes(
                ticket.status
            )
    ).length;

    const resolvedTickets = tickets.filter(
        (ticket) => ticket.status === "Resolved"
    ).length;


    const statistics = [

        {
            title: "Total Tickets",
            value: totalTickets,
            icon: Ticket,
            color: "#4338CA",
            background: "#EEF2FF",
            description: "All support requests"
        },

        {
            title: "Unassigned",
            value: unassignedTickets,
            icon: UserRoundX,
            color: "#DC2626",
            background: "#FEF2F2",
            description: "Awaiting technician assignment"
        },

        {
            title: "Active Tickets",
            value: activeTickets,
            icon: Clock3,
            color: "#B45309",
            background: "#FFFBEB",
            description: "Assigned and in progress"
        },

        {
            title: "Resolved",
            value: resolvedTickets,
            icon: CircleCheck,
            color: "#15803D",
            background: "#F0FDF4",
            description: "Successfully completed"
        }

    ];


    // FILTER TICKETS

    const priorityOrder = {
        Critical: 4,
        High: 3,
        Medium: 2,
        Low: 1
    };


    const filteredTickets = tickets.filter((ticket) => {

        const query = search.trim().toLowerCase();

        const matchesSearch = [

            ticket.ticketId,
            ticket.summary,
            ticket.category,
            ticket.createdBy?.name,
            ticket.createdBy?.email,
            ticket.assignedTo?.name

        ].some((value) =>

            String(value || "")
                .toLowerCase()
                .includes(query)

        );


        const matchesStatus =
            statusFilter === "All" ||
            ticket.status === statusFilter;


        const matchesPriority =
            priorityFilter === "All" ||
            ticket.priority === priorityFilter;


        const matchesCategory =
            categoryFilter === "All" ||
            ticket.category === categoryFilter;


        return (
            matchesSearch &&
            matchesStatus &&
            matchesPriority &&
            matchesCategory
        );

    }).sort((a, b) => {

        if (sortBy === "Oldest") {

            return new Date(a.createdAt) -
                new Date(b.createdAt);

        }

        if (sortBy === "Priority") {

            return (
                (priorityOrder[b.priority] || 0) -
                (priorityOrder[a.priority] || 0)
            ) || (
                new Date(a.createdAt) -
                new Date(b.createdAt)
            );

        }

        return new Date(b.createdAt) -
            new Date(a.createdAt);

    });


    // RESET FILTERS

    const resetFilters = () => {

        setSearch("");
        setStatusFilter("All");
        setPriorityFilter("All");
        setCategoryFilter("All");
        setSortBy("Newest");

    };


    // FORMAT DATE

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


    const selectStyle = `
        rounded-lg border border-zinc-200
        bg-white px-3 py-2.5 text-sm
        text-zinc-600 outline-none
        focus:border-indigo-500
        focus:ring-2 focus:ring-indigo-100
    `;


    return (

        <div className="space-y-6">


            {/* PAGE HEADING */}

            <div className="flex flex-wrap items-center
                justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-semibold
                        tracking-tight text-zinc-900">

                        All Tickets

                    </h1>

                    <p className="mt-2 text-sm text-zinc-500">

                        Monitor IT support requests across
                        the organization.

                    </p>

                </div>

                <button
                    type="button"
                    onClick={fetchTickets}
                    disabled={loading}
                    className="inline-flex items-center
                        gap-2 rounded-lg border
                        border-zinc-200 bg-white
                        px-4 py-2.5 text-sm
                        font-medium text-zinc-600
                        hover:bg-indigo-50
                        hover:text-indigo-700
                        disabled:opacity-50"
                >

                    <RefreshCw
                        size={16}
                        className={
                            loading ? "animate-spin" : ""
                        }
                    />

                    Refresh

                </button>

            </div>


            {/* STATISTICS */}

            <div className="grid grid-cols-1 gap-5
                sm:grid-cols-2 xl:grid-cols-4">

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


            {/* UNASSIGNED TICKET WARNING */}

            {!loading && !error &&
                unassignedTickets > 0 && (

                <div className="flex items-start gap-3
                    rounded-xl border border-amber-200
                    bg-amber-50 p-4">

                    <AlertCircle
                        size={21}
                        className="shrink-0 text-amber-600"
                    />

                    <div>

                        <h3 className="text-sm
                            font-semibold text-amber-800">

                            {unassignedTickets}{" "}
                            {unassignedTickets === 1
                                ? "ticket is"
                                : "tickets are"}{" "}
                            awaiting assignment

                        </h3>

                        <p className="mt-1 text-xs
                            leading-relaxed text-amber-700">

                            Review technician availability
                            and category expertise. Tickets
                            without a suitable technician
                            remain unassigned.

                        </p>

                    </div>

                </div>

            )}


            {/* SEARCH AND FILTERS */}

            <section className="space-y-4 rounded-xl
                border border-zinc-200 bg-white p-5">


                {/* SEARCH */}

                <div className="relative">

                    <Search
                        size={18}
                        className="absolute left-3 top-1/2
                            -translate-y-1/2 text-zinc-400"
                    />

                    <input
                        type="text"
                        aria-label="Search tickets"
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search by ticket ID, summary, employee or technician..."
                        className="w-full rounded-lg border
                            border-zinc-200 py-3 pl-10 pr-10
                            text-sm outline-none
                            focus:border-indigo-500
                            focus:ring-2 focus:ring-indigo-100"
                    />

                    {search && (

                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => setSearch("")}
                            className="absolute right-3 top-1/2
                                -translate-y-1/2 text-zinc-400"
                        >

                            <X size={17} />

                        </button>

                    )}

                </div>


                {/* FILTER OPTIONS */}

                <div className="flex flex-wrap
                    items-center gap-3">


                    {/* STATUS */}

                    <select
                        aria-label="Filter by status"
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(e.target.value)
                        }
                        className={selectStyle}
                    >

                        <option value="All">
                            All Status
                        </option>

                        {[
                            "Open",
                            "Assigned",
                            "In Progress",
                            "Resolved"
                        ].map((status) => (

                            <option
                                key={status}
                                value={status}
                            >

                                {status}

                            </option>

                        ))}

                    </select>


                    {/* PRIORITY */}

                    <select
                        aria-label="Filter by priority"
                        value={priorityFilter}
                        onChange={(e) =>
                            setPriorityFilter(e.target.value)
                        }
                        className={selectStyle}
                    >

                        <option value="All">
                            All Priorities
                        </option>

                        {[
                            "Critical",
                            "High",
                            "Medium",
                            "Low"
                        ].map((priority) => (

                            <option
                                key={priority}
                                value={priority}
                            >

                                {priority}

                            </option>

                        ))}

                    </select>


                    {/* CATEGORY */}

                    <select
                        aria-label="Filter by category"
                        value={categoryFilter}
                        onChange={(e) =>
                            setCategoryFilter(e.target.value)
                        }
                        className={selectStyle}
                    >

                        <option value="All">
                            All Categories
                        </option>

                        {TICKET_CATEGORIES.map((category) => (

                            <option
                                key={category}
                                value={category}
                            >

                                {category}

                            </option>

                        ))}

                    </select>


                    {/* SORT */}

                    <select
                        aria-label="Sort tickets"
                        value={sortBy}
                        onChange={(e) =>
                            setSortBy(e.target.value)
                        }
                        className={selectStyle}
                    >

                        <option value="Newest">
                            Newest First
                        </option>

                        <option value="Oldest">
                            Oldest First
                        </option>

                        <option value="Priority">
                            Highest Priority
                        </option>

                    </select>


                    <button
                        type="button"
                        onClick={resetFilters}
                        className="text-sm font-medium
                            text-indigo-600 hover:underline"
                    >

                        Clear Filters

                    </button>

                </div>

            </section>


            {/* TICKETS TABLE */}

            <section className="overflow-hidden
                rounded-xl border border-zinc-200 bg-white">

                <div className="flex flex-wrap items-center
                    justify-between gap-3 p-5">

                    <div>

                        <h2 className="font-semibold
                            text-zinc-900">

                            Support Tickets

                        </h2>

                        <p className="mt-1 text-xs
                            text-zinc-500">

                            Organization-wide ticket monitoring.

                        </p>

                    </div>

                    {!loading && !error && (

                        <span className="text-sm text-zinc-500">

                            Showing {filteredTickets.length}
                            {" "}of {tickets.length} tickets

                        </span>

                    )}

                </div>


                {/* LOADING */}

                {loading ? (

                    <div className="flex items-center
                        justify-center gap-3 border-t
                        border-zinc-100 py-20
                        text-sm text-zinc-500">

                        <LoaderCircle
                            size={24}
                            className="animate-spin text-indigo-600"
                        />

                        Loading tickets...

                    </div>

                ) : error ? (

                    <div className="flex flex-col
                        items-center gap-3 border-t
                        border-zinc-100 py-20">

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
                                text-indigo-600 hover:underline"
                        >

                            Try again

                        </button>

                    </div>

                ) : filteredTickets.length === 0 ? (

                    <div className="flex flex-col
                        items-center gap-3 border-t
                        border-zinc-100 py-20">

                        <div className="flex h-16 w-16
                            items-center justify-center
                            rounded-xl bg-indigo-50
                            text-indigo-600">

                            <ClipboardList size={30} />

                        </div>

                        <h3 className="font-medium
                            text-zinc-800">

                            {tickets.length === 0
                                ? "No tickets yet"
                                : "No matching tickets"}

                        </h3>

                        <p className="text-sm text-zinc-500">

                            {tickets.length === 0
                                ? "Employee tickets will appear here."
                                : "Try changing your search or filters."}

                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full
                            whitespace-nowrap text-left text-sm">

                            <thead className="border-y
                                border-zinc-200 bg-zinc-50
                                text-xs text-zinc-500">

                                <tr>

                                    {[
                                        "Ticket ID",
                                        "Subject",
                                        "Employee",
                                        "Category",
                                        "Priority",
                                        "Status",
                                        "Assigned To",
                                        "Action"
                                    ].map((heading) => (

                                        <th
                                            key={heading}
                                            className="px-5 py-4"
                                        >

                                            {heading}

                                        </th>

                                    ))}

                                </tr>

                            </thead>

                            <tbody className="divide-y
                                divide-zinc-100">

                                {filteredTickets.map((ticket) => (

                                    <TicketRow
                                        key={ticket._id}
                                        ticket={ticket}
                                        expanded={
                                            expandedTicket === ticket._id
                                        }
                                        onToggle={() =>
                                            setExpandedTicket(
                                                expandedTicket === ticket._id
                                                    ? null
                                                    : ticket._id
                                            )
                                        }
                                        formatDate={formatDate}
                                    />

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

        </div>

    );

};


// INDIVIDUAL TICKET ROW

const TicketRow = ({
    ticket,
    expanded,
    onToggle,
    formatDate
}) => {

    return (

        <>

            <tr className={
                expanded
                    ? "bg-indigo-50/40"
                    : "hover:bg-zinc-50"
            }>


                {/* TICKET ID */}

                <td
                    title={ticket.ticketId}
                    className="px-5 py-4 text-xs
                        font-medium text-indigo-700"
                >

                    {ticket.ticketId?.length > 18
                        ? `${ticket.ticketId.slice(0, 18)}...`
                        : ticket.ticketId}

                </td>


                {/* SUMMARY */}

                <td className="max-w-[240px]
                    truncate px-5 py-4
                    font-medium text-zinc-800">

                    {ticket.summary}

                </td>


                {/* EMPLOYEE */}

                <td className="px-5 py-4
                    text-xs text-zinc-600">

                    {ticket.createdBy?.name || "Unknown"}

                </td>


                {/* CATEGORY */}

                <td className="px-5 py-4
                    text-xs text-zinc-600">

                    {ticket.category}

                </td>


                {/* PRIORITY */}

                <td className="px-5 py-4">

                    <TicketPriority
                        priority={ticket.priority}
                    />

                </td>


                {/* STATUS */}

                <td className="px-5 py-4">

                    <TicketStatus
                        status={ticket.status}
                    />

                </td>


                {/* TECHNICIAN */}

                <td className="px-5 py-4 text-xs">

                    {ticket.assignedTo?.name ? (

                        <span className="font-medium
                            text-zinc-700">

                            {ticket.assignedTo.name}

                        </span>

                    ) : (

                        <span className="text-amber-600">

                            Unassigned

                        </span>

                    )}

                </td>


                {/* ACTION */}

                <td className="px-5 py-4">

                    <button
                        type="button"
                        onClick={onToggle}
                        aria-expanded={expanded}
                        className="inline-flex items-center
                            gap-1.5 rounded-lg border
                            border-zinc-200 bg-white
                            px-3 py-2 text-xs
                            font-medium text-indigo-600
                            hover:bg-indigo-50"
                    >

                        <Eye size={15} />

                        {expanded ? "Hide" : "View"}

                        <ChevronDown
                            size={13}
                            className={
                                expanded ? "rotate-180" : ""
                            }
                        />

                    </button>

                </td>

            </tr>


            {/* EXPANDED TICKET DETAILS */}

            {expanded && (

                <tr>

                    <td
                        colSpan={8}
                        className="whitespace-normal
                            bg-zinc-50 p-6"
                    >

                        <div className="space-y-6">


                            {/* TICKET ID */}

                            <div>

                                <p className="text-xs
                                    text-zinc-500">

                                    Full Ticket ID

                                </p>

                                <p className="mt-1 break-all
                                    text-sm font-medium
                                    text-indigo-700">

                                    {ticket.ticketId}

                                </p>

                            </div>


                            {/* ISSUE DESCRIPTION */}

                            <div>

                                <h3 className="text-sm
                                    font-semibold text-zinc-800">

                                    Issue Description

                                </h3>

                                <p className="mt-2
                                    whitespace-pre-wrap
                                    break-words text-sm
                                    leading-relaxed text-zinc-600">

                                    {ticket.description}

                                </p>

                            </div>


                            {/* ORIGINAL EMPLOYEE INPUT */}

                            <div>

                                <h3 className="text-sm
                                    font-semibold text-zinc-800">

                                    Original Employee Report

                                </h3>

                                <p className="mt-2
                                    whitespace-pre-wrap
                                    break-words text-sm
                                    leading-relaxed text-zinc-600">

                                    {ticket.originalIssue}

                                </p>

                            </div>


                            {/* ADDITIONAL DETAILS */}

                            <div className="grid grid-cols-1
                                gap-4 rounded-xl border
                                border-zinc-200 bg-white p-5
                                sm:grid-cols-2 lg:grid-cols-4">

                                {[

                                    [
                                        "Employee",
                                        ticket.createdBy?.name
                                    ],

                                    [
                                        "Employee Email",
                                        ticket.createdBy?.email
                                    ],

                                    [
                                        "Assigned Technician",
                                        ticket.assignedTo?.name ||
                                            "Unassigned"
                                    ],

                                    [
                                        "Category",
                                        ticket.category
                                    ],

                                    [
                                        "Impact",
                                        ticket.impact
                                    ],

                                    [
                                        "Urgency",
                                        ticket.urgency
                                    ],

                                    [
                                        "Created At",
                                        formatDate(ticket.createdAt)
                                    ],

                                    [
                                        "Assigned At",
                                        formatDate(ticket.assignedAt)
                                    ],

                                    [
                                        "Last Updated",
                                        formatDate(ticket.updatedAt)
                                    ],

                                    [
                                        "Resolved At",
                                        formatDate(ticket.resolvedAt)
                                    ]

                                ].map(([label, value]) => (

                                    <div key={label}>

                                        <p className="text-xs
                                            text-zinc-500">

                                            {label}

                                        </p>

                                        <p className="mt-1
                                            break-words text-sm
                                            font-medium text-zinc-800">

                                            {value || "—"}

                                        </p>

                                    </div>

                                ))}

                            </div>


                            {/* TICKET LIFECYCLE */}

                            <div>

                                <h3 className="mb-4 text-sm
                                    font-semibold text-zinc-800">

                                    Ticket Progress

                                </h3>

                                <div className="grid grid-cols-2
                                    gap-3 md:grid-cols-4">

                                    {[
                                        "Open",
                                        "Assigned",
                                        "In Progress",
                                        "Resolved"
                                    ].map((stage, index) => {

                                        const currentIndex = [
                                            "Open",
                                            "Assigned",
                                            "In Progress",
                                            "Resolved"
                                        ].indexOf(ticket.status);

                                        const reached =
                                            index <= currentIndex;

                                        return (

                                            <div
                                                key={stage}
                                                className={`flex
                                                    items-center gap-2
                                                    rounded-lg border p-3
                                                    ${
                                                        reached
                                                            ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                                                            : "border-zinc-200 bg-white text-zinc-400"
                                                    }`}
                                            >

                                                {reached ? (

                                                    <CircleCheck
                                                        size={17}
                                                    />

                                                ) : (

                                                    <Clock3
                                                        size={17}
                                                    />

                                                )}

                                                <span className="text-xs
                                                    font-medium">

                                                    {stage}

                                                </span>

                                            </div>

                                        );

                                    })}

                                </div>

                            </div>


                            {/* UNASSIGNED INFORMATION */}

                            {!ticket.assignedTo &&
                                ticket.status === "Open" && (

                                <div className="flex items-start
                                    gap-3 rounded-lg
                                    border border-amber-200
                                    bg-amber-50 p-4">

                                    <AlertCircle
                                        size={18}
                                        className="shrink-0
                                            text-amber-600"
                                    />

                                    <p className="text-sm
                                        text-amber-700">

                                        This ticket is awaiting
                                        automatic technician
                                        assignment.

                                    </p>

                                </div>

                            )}


                            {/* RESOLUTION DETAILS */}

                            {ticket.status === "Resolved" && (

                                <div className="rounded-xl
                                    border border-green-200
                                    bg-green-50 p-5">

                                    <h3 className="flex
                                        items-center gap-2
                                        text-sm font-semibold
                                        text-green-800">

                                        <CircleCheck size={19} />

                                        Resolution Details

                                    </h3>

                                    <p className="mt-3
                                        whitespace-pre-wrap
                                        break-words text-sm
                                        leading-relaxed text-green-800">

                                        {ticket.resolution ||
                                            "No resolution details available."}

                                    </p>

                                    <p className="mt-3
                                        text-xs text-green-700">

                                        Resolved by:{" "}
                                        {ticket.assignedTo?.name ||
                                            "Unknown"}

                                    </p>

                                    <p className="mt-1
                                        text-xs text-green-700">

                                        Resolved on:{" "}
                                        {formatDate(ticket.resolvedAt)}

                                    </p>

                                </div>

                            )}

                        </div>

                    </td>

                </tr>

            )}

        </>

    );

};


export default AllTickets;
