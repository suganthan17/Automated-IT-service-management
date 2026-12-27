
import {
    useState,
    useEffect,
    useCallback
} from "react";

import { Link } from "react-router-dom";

import {
    ClipboardList,
    Clock3,
    CircleCheck,
    AlertCircle,
    Bot,
    Sparkles,
    ArrowRight,
    RefreshCw,
    LoaderCircle,
    Wrench,
    UserRound
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import { getAssignedTickets } from
    "../../api/technicianTicketApi";

import StatCard from "../../components/common/StatCard";

import Avatar from "../../components/common/Avatar";

import {
    TicketStatus,
    TicketPriority
} from "../../components/common/TicketStatus";

import notify from "../../utils/notify";


const TechnicianDashboard = () => {

    const { user } = useAuth();

    const [tickets, setTickets] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // FETCH TECHNICIAN TICKETS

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
                "Unable to load dashboard data.";

            setError(message);

            notify.error(
                "Loading failed",
                message,
                { id: "technician-dashboard-error" }
            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {

        fetchTickets();

    }, [fetchTickets]);


    // CALCULATE DASHBOARD STATISTICS

    const assignedTickets = tickets.filter(
        (ticket) => ticket.status === "Assigned"
    );

    const inProgressTickets = tickets.filter(
        (ticket) => ticket.status === "In Progress"
    );

    const completedTickets = tickets.filter(
        (ticket) => ticket.status === "Resolved"
    );

    const highPriorityTickets = tickets.filter(
        (ticket) =>
            ["High", "Critical"].includes(ticket.priority) &&
            ticket.status !== "Resolved"
    );


    // STAT CARDS

    const statistics = [

        {
            title: "Assigned Tickets",
            value: assignedTickets.length,
            icon: ClipboardList,
            color: "#0F766E",
            background: "#F0FDFA",
            description: "Awaiting your action"
        },

        {
            title: "In Progress",
            value: inProgressTickets.length,
            icon: Clock3,
            color: "#B45309",
            background: "#FFFBEB",
            description: "Currently being handled"
        },

        {
            title: "Completed",
            value: completedTickets.length,
            icon: CircleCheck,
            color: "#15803D",
            background: "#F0FDF4",
            description: "Successfully resolved"
        },

        {
            title: "High Priority",
            value: highPriorityTickets.length,
            icon: AlertCircle,
            color: "#DC2626",
            background: "#FEF2F2",
            description: "High and critical active tickets"
        }

    ];


    // RECENT ASSIGNED TICKETS

    const recentTickets = [...assignedTickets]

        .sort(
            (a, b) =>
                new Date(b.assignedAt || b.createdAt) -
                new Date(a.assignedAt || a.createdAt)
        )

        .slice(0, 5);


    // FORMAT DATE

    const formatDate = (date) => {

        if (!date) return "—";

        return new Date(date).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    };


    return (

        <div className="space-y-7">


            {/* WELCOME SECTION */}

            <div className="flex flex-wrap items-center
                justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-semibold
                        tracking-tight text-zinc-900">

                        Welcome, {user?.name || "Technician"}

                    </h1>

                    <p className="mt-2 text-sm text-zinc-500">

                        Manage your assigned IT support requests.

                    </p>

                </div>

                <button
                    type="button"
                    onClick={fetchTickets}
                    disabled={loading}
                    className="inline-flex items-center gap-2
                        rounded-lg border border-zinc-200
                        bg-white px-4 py-2.5 text-sm
                        font-medium text-zinc-600
                        hover:bg-teal-50
                        hover:text-teal-700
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


            {/* ERROR MESSAGE */}

            {error && (

                <div className="flex flex-wrap items-center
                    justify-between gap-3 rounded-xl
                    border border-red-100 bg-red-50 p-4">

                    <div className="flex items-center
                        gap-2 text-sm text-red-700">

                        <AlertCircle size={18} />

                        {error}

                    </div>

                    <button
                        onClick={fetchTickets}
                        disabled={loading}
                        className="rounded-lg bg-white
                            px-3 py-2 text-xs
                            font-medium text-red-700
                            disabled:opacity-50"
                    >

                        Try again

                    </button>

                </div>

            )}


            {/* DASHBOARD STATISTICS */}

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


            {/* AI ASSISTANT BANNER */}

            <section className="relative overflow-hidden
                rounded-2xl border border-teal-100
                bg-[#F0FDFA] p-7 sm:p-9">

                <div className="relative z-10 max-w-xl">

                    <div className="mb-3 inline-flex items-center
                        gap-2 rounded-full bg-teal-100
                        px-3 py-1 text-xs
                        font-medium text-teal-700">

                        <Sparkles size={13} />

                        Intelligent Assistance

                    </div>

                    <h2 className="text-2xl font-semibold
                        tracking-tight text-[#115E59]
                        sm:text-3xl">

                        Technician AI Assistant

                    </h2>

                    <p className="mt-3 text-sm
                        leading-relaxed text-slate-600">

                        Get intelligent troubleshooting
                        suggestions and step-by-step guidance
                        for resolving IT support requests.

                    </p>

                    <Link
                        to="/technician/assistant"
                        className="mt-6 inline-flex
                            items-center gap-2
                            rounded-lg bg-[#0F766E]
                            px-5 py-3 text-sm
                            font-medium text-white
                            hover:bg-[#115E59]"
                    >

                        <Bot size={18} />

                        Open AI Assistant

                        <ArrowRight size={16} />

                    </Link>

                </div>


                {/* DECORATIVE ICON */}

                <div className="pointer-events-none
                    absolute right-12 top-1/2
                    hidden h-40 w-40
                    -translate-y-1/2 items-center
                    justify-center rounded-full
                    bg-teal-100 xl:flex">

                    <Bot
                        size={90}
                        strokeWidth={1.2}
                        className="text-[#0F766E]"
                    />

                </div>

            </section>


            {/* RECENT ASSIGNED TICKETS */}

            <section className="overflow-hidden
                rounded-xl border border-zinc-200
                bg-white">

                <div className="flex items-center
                    justify-between gap-4 p-6">

                    <div>

                        <h2 className="font-semibold
                            text-zinc-900">

                            Recently Assigned Tickets

                        </h2>

                        <p className="mt-1 text-xs
                            text-zinc-500">

                            Your latest pending support requests.

                        </p>

                    </div>

                    <Link
                        to="/technician/assigned"
                        className="flex shrink-0
                            items-center gap-2
                            text-sm font-medium
                            text-[#0F766E] hover:underline"
                    >

                        View all

                        <ArrowRight size={16} />

                    </Link>

                </div>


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
                                    "Assigned Date"
                                ].map((heading) => (

                                    <th
                                        key={heading}
                                        className="px-6 py-4"
                                    >

                                        {heading}

                                    </th>

                                ))}

                            </tr>

                        </thead>


                        <tbody className="divide-y
                            divide-zinc-100">

                            {loading ? (

                                <tr>

                                    <td
                                        colSpan={7}
                                        className="px-6 py-16"
                                    >

                                        <div className="flex
                                            items-center
                                            justify-center gap-3
                                            text-zinc-500">

                                            <LoaderCircle
                                                size={22}
                                                className="animate-spin
                                                    text-teal-600"
                                            />

                                            Loading tickets...

                                        </div>

                                    </td>

                                </tr>

                            ) : error ? (

                                <tr>

                                    <td
                                        colSpan={7}
                                        className="px-6 py-16
                                            text-center
                                            text-sm text-zinc-500"
                                    >

                                        Unable to load tickets.

                                    </td>

                                </tr>

                            ) : recentTickets.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan={7}
                                        className="px-6 py-16"
                                    >

                                        <div className="flex
                                            flex-col items-center
                                            justify-center gap-3">

                                            <div className="flex
                                                h-14 w-14
                                                items-center
                                                justify-center
                                                rounded-xl
                                                bg-teal-50
                                                text-teal-600">

                                                <ClipboardList
                                                    size={28}
                                                />

                                            </div>

                                            <p className="text-sm
                                                font-medium
                                                text-zinc-700">

                                                No assigned tickets

                                            </p>

                                            <p className="text-xs
                                                text-zinc-500">

                                                Newly assigned tickets
                                                will appear here.

                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            ) : (

                                recentTickets.map((ticket) => (

                                    <tr
                                        key={ticket._id}
                                        className="hover:bg-zinc-50"
                                    >

                                        <td
                                            title={ticket.ticketId}
                                            className="px-6 py-4
                                                text-xs font-medium
                                                text-[#0F766E]"
                                        >

                                            {ticket.ticketId?.length > 18
                                                ? `${ticket.ticketId.slice(0, 18)}...`
                                                : ticket.ticketId}

                                        </td>

                                        <td className="max-w-[250px]
                                            truncate px-6 py-4
                                            font-medium
                                            text-zinc-800">

                                            {ticket.summary}

                                        </td>

                                        <td className="px-6 py-4
                                            text-xs text-zinc-600">

                                            {ticket.createdBy?.name ||
                                                "Unknown Employee"}

                                        </td>

                                        <td className="px-6 py-4
                                            text-xs text-zinc-600">

                                            {ticket.category}

                                        </td>

                                        <td className="px-6 py-4">

                                            <TicketPriority
                                                priority={ticket.priority}
                                            />

                                        </td>

                                        <td className="px-6 py-4">

                                            <TicketStatus
                                                status={ticket.status}
                                            />

                                        </td>

                                        <td className="px-6 py-4
                                            text-xs text-zinc-500">

                                            {formatDate(
                                                ticket.assignedAt ||
                                                ticket.createdAt
                                            )}

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </section>


            {/* EXPERTISE AND ACCOUNT DETAILS */}

            <div className="grid grid-cols-1
                gap-5 lg:grid-cols-2">


                {/* MY EXPERTISE */}

                <section className="rounded-xl
                    border border-zinc-200
                    bg-white p-6">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10
                            items-center justify-center
                            rounded-lg bg-teal-50
                            text-[#0F766E]">

                            <Wrench size={21} />

                        </div>

                        <div>

                            <h2 className="font-semibold
                                text-zinc-900">

                                My Expertise

                            </h2>

                            <p className="mt-1 text-xs
                                text-zinc-500">

                                Your assigned technical categories.

                            </p>

                        </div>

                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">

                        {user?.expertise?.length > 0 ? (

                            user.expertise.map((category) => (

                                <span
                                    key={category}
                                    className="rounded-lg
                                        border border-teal-100
                                        bg-teal-50 px-3 py-2
                                        text-sm font-medium
                                        text-teal-700"
                                >

                                    {category}

                                </span>

                            ))

                        ) : (

                            <p className="text-sm text-zinc-500">

                                No expertise configured.
                                Contact your administrator.

                            </p>

                        )}

                    </div>

                    <p className="mt-5 text-xs
                        leading-relaxed text-zinc-500">

                        Tickets are automatically assigned
                        based on your expertise and current workload.

                    </p>

                </section>


                {/* ACCOUNT DETAILS */}

                <section className="rounded-xl
                    border border-zinc-200
                    bg-white p-6">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10
                            items-center justify-center
                            rounded-lg bg-teal-50
                            text-[#0F766E]">

                            <UserRound size={21} />

                        </div>

                        <div>

                            <h2 className="font-semibold
                                text-zinc-900">

                                Account Details

                            </h2>

                            <p className="mt-1 text-xs
                                text-zinc-500">

                                Your technician profile.

                            </p>

                        </div>

                    </div>


                    <div className="mt-5 flex items-center gap-3">

                        <Avatar
                            user={user}
                            size={48}
                            color="#0F766E"
                            background="#F0FDFA"
                        />

                        <div className="min-w-0">

                            <h3 className="font-medium
                                text-zinc-800">

                                {user?.name || "Technician"}

                            </h3>

                            <p className="break-all
                                text-xs text-zinc-500">

                                {user?.email}

                            </p>

                        </div>

                    </div>


                    <div className="mt-5 space-y-3
                        border-t border-zinc-100 pt-4">

                        <div className="flex items-center
                            justify-between">

                            <span className="text-sm
                                text-zinc-500">

                                Department

                            </span>

                            <span className="text-sm
                                font-medium text-zinc-800">

                                {user?.department || "IT"}

                            </span>

                        </div>

                        <div className="flex items-center
                            justify-between">

                            <span className="text-sm
                                text-zinc-500">

                                Role

                            </span>

                            <span className="text-sm
                                font-medium text-zinc-800">

                                Technician

                            </span>

                        </div>

                        <div className="flex items-center
                            justify-between">

                            <span className="text-sm
                                text-zinc-500">

                                Account Status

                            </span>

                            <span className={`rounded-full
                                px-3 py-1 text-xs font-medium
                                ${user?.isActive === false
                                    ? "bg-red-50 text-red-700"
                                    : "bg-green-50 text-green-700"}`}>

                                {user?.isActive === false
                                    ? "Inactive"
                                    : "Active"}

                            </span>

                        </div>

                    </div>

                </section>

            </div>

        </div>

    );

};

export default TechnicianDashboard;
