
import {
    useState,
    useEffect,
    useCallback
} from "react";

import { Link } from "react-router-dom";

import {
    Ticket,
    Clock3,
    CircleCheck,
    UsersRound,
    UserRoundPlus,
    ArrowUpRight,
    RefreshCw,
    LoaderCircle,
    ClipboardList,
    AlertCircle
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import { getAllTickets } from "../../api/ticketApi";

import { getTechnicians } from "../../api/technicianApi";

import StatCard from "../../components/common/StatCard";

import Avatar from "../../components/common/Avatar";

import {
    TicketStatus,
    TicketPriority
} from "../../components/common/TicketStatus";

import notify from "../../utils/notify";


const AdminDashboard = () => {

    const { user } = useAuth();

    const [tickets, setTickets] = useState([]);

    const [technicians, setTechnicians] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // Fetch dashboard data

    const fetchDashboard = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const [ticketResponse, technicianResponse] =
                await Promise.all([

                    getAllTickets(),

                    getTechnicians()

                ]);

            const ticketRecords = ticketResponse.tickets;

            const technicianRecords =
                Array.isArray(technicianResponse)
                    ? technicianResponse
                    : technicianResponse.technicians ??
                      technicianResponse.data?.technicians ??
                      technicianResponse.data;

            if (
                !Array.isArray(ticketRecords) ||
                !Array.isArray(technicianRecords)
            ) {

                throw new Error(
                    "Invalid dashboard API response."
                );

            }

            setTickets(ticketRecords);

            setTechnicians(technicianRecords);

        } catch (error) {

            const message =
                error.response?.data?.message ||
                error.message ||
                "Unable to load dashboard.";

            setError(message);

            notify.error(
                "Loading failed",
                message,
                { id: "admin-dashboard-error" }
            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {

        fetchDashboard();

    }, [fetchDashboard]);


    // Ticket statistics

    const totalTickets = tickets.length;

    const openTickets = tickets.filter(
        (ticket) => ticket.status !== "Resolved"
    ).length;

    const resolvedTickets = tickets.filter(
        (ticket) => ticket.status === "Resolved"
    ).length;

    const activeTechnicians = technicians.filter(
        (technician) => technician.isActive
    ).length;


    const statistics = [

        {
            title: "Total Tickets",
            value: totalTickets,
            icon: Ticket,
            color: "#4338CA",
            background: "#EEF2FF",
            description: "All submitted support requests"
        },

        {
            title: "Open Tickets",
            value: openTickets,
            icon: Clock3,
            color: "#B45309",
            background: "#FFFBEB",
            description: "Awaiting resolution"
        },

        {
            title: "Resolved Tickets",
            value: resolvedTickets,
            icon: CircleCheck,
            color: "#15803D",
            background: "#F0FDF4",
            description: "Successfully completed"
        },

        {
            title: "Technicians",
            value: technicians.length,
            icon: UsersRound,
            color: "#4338CA",
            background: "#EEF2FF",
            description:
                `${activeTechnicians} active accounts`
        }

    ];


    // Latest five tickets

    const recentTickets = [...tickets]

        .sort(
            (a, b) =>
                new Date(b.createdAt) -
                new Date(a.createdAt)
        )

        .slice(0, 5);


    // Local date key

    const getDateKey = (date) => {

        const d = new Date(date);

        return [
            d.getFullYear(),
            String(d.getMonth() + 1).padStart(2, "0"),
            String(d.getDate()).padStart(2, "0")
        ].join("-");

    };


    // Last seven days ticket activity

    const activity = Array.from(
        { length: 7 },

        (_, index) => {

            const date = new Date();

            date.setDate(
                date.getDate() - (6 - index)
            );

            const dateKey = getDateKey(date);

            return {

                label: date.toLocaleDateString(
                    "en-IN",
                    {
                        day: "numeric",
                        month: "short"
                    }
                ),

                count: tickets.filter(
                    (ticket) =>
                        getDateKey(ticket.createdAt) === dateKey
                ).length

            };

        }
    );


    const maxActivity = Math.max(
        1,
        ...activity.map((day) => day.count)
    );


    // Technician workload

    const workload = technicians.map((technician) => {

        const technicianId =
            technician._id || technician.id;

        const count = tickets.filter((ticket) => {

            const assignedId =
                ticket.assignedTo?._id ||
                ticket.assignedTo?.id ||
                ticket.assignedTo;

            return (

                String(assignedId) ===
                    String(technicianId) &&

                ["Assigned", "In Progress"].includes(
                    ticket.status
                )

            );

        }).length;

        return {

            ...technician,

            count

        };

    }).sort((a, b) => b.count - a.count);


    const maxWorkload = Math.max(
        1,
        ...workload.map((technician) => technician.count)
    );


    return (

        <div className="space-y-7">

            {/* Welcome section */}

            <div className="flex flex-wrap
                items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-semibold
                        tracking-tight text-zinc-900">

                        Welcome, {user?.name || "Admin"}

                    </h1>

                    <p className="mt-2 text-sm text-zinc-500">

                        Monitor and manage your
                        IT service operations.

                    </p>

                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        type="button"
                        onClick={fetchDashboard}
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

                    <Link
                        to="/admin/technicians"
                        className="inline-flex items-center
                            gap-2 rounded-lg bg-[#4338CA]
                            px-4 py-2.5 text-sm
                            font-medium text-white
                            hover:bg-[#3730A3]"
                    >

                        <UserRoundPlus size={18} />

                        Manage Technicians

                    </Link>

                </div>

            </div>


            {/* Error message */}

            {error && (

                <div className="flex flex-wrap
                    items-center justify-between gap-4
                    rounded-xl border border-red-100
                    bg-red-50 p-4">

                    <div className="flex items-center
                        gap-3 text-sm text-red-700">

                        <AlertCircle
                            size={19}
                            className="shrink-0"
                        />

                        {error}

                    </div>

                    <button
                        onClick={fetchDashboard}
                        disabled={loading}
                        className="rounded-lg bg-white
                            px-3 py-2 text-xs
                            font-medium text-red-700"
                    >

                        Try again

                    </button>

                </div>

            )}


            {/* Statistics */}

            <div className="grid grid-cols-1
                gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {statistics.map((stat) => (

                    <StatCard
                        key={stat.title}
                        {...stat}
                        value={
                            loading || error
                                ? "—"
                                : stat.value
                        }
                        description={
                            loading || error
                                ? "Data unavailable"
                                : stat.description
                        }
                    />

                ))}

            </div>


            {/* Ticket activity and workload */}

            <div className="grid grid-cols-1
                gap-5 xl:grid-cols-3">


                {/* Ticket Activity */}

                <section className="rounded-xl
                    border border-zinc-200
                    bg-white p-6 xl:col-span-2">

                    <div>

                        <h2 className="font-semibold
                            text-zinc-900">

                            Ticket Activity

                        </h2>

                        <p className="mt-1 text-xs
                            text-zinc-500">

                            Tickets submitted over the last 7 days.

                        </p>

                    </div>

                    {loading ? (

                        <div className="flex h-64
                            items-center justify-center">

                            <LoaderCircle
                                size={25}
                                className="animate-spin
                                    text-indigo-600"
                            />

                        </div>

                    ) : error ? (

                        <div className="flex h-64
                            items-center justify-center
                            text-sm text-zinc-500">

                            Activity data unavailable.

                        </div>

                    ) : (

                        <div className="mt-8">

                            {/* Bar chart */}

                            <div className="flex h-56
                                items-end justify-between
                                gap-2 border-b
                                border-zinc-200
                                pb-2 sm:gap-5">

                                {activity.map((day) => (

                                    <div
                                        key={day.label}
                                        className="flex h-full
                                            min-w-0 flex-1
                                            flex-col justify-end
                                            items-center gap-2"
                                    >

                                        <span className="text-xs
                                            font-medium
                                            text-zinc-600">

                                            {day.count}

                                        </span>

                                        <div
                                            role="img"
                                            aria-label={
                                                `${day.label}: ${day.count} tickets`
                                            }
                                            title={
                                                `${day.count} tickets`
                                            }
                                            style={{
                                                height:
                                                    `${day.count / maxActivity * 80}%`,

                                                minHeight:
                                                    day.count > 0
                                                        ? "8px"
                                                        : "2px"
                                            }}
                                            className="w-full
                                                max-w-12
                                                rounded-t-md
                                                bg-indigo-500
                                                transition-all
                                                duration-300
                                                hover:bg-indigo-700"
                                        />

                                    </div>

                                ))}

                            </div>

                            {/* Date labels */}

                            <div className="mt-3 flex
                                justify-between gap-2
                                sm:gap-5">

                                {activity.map((day) => (

                                    <span
                                        key={day.label}
                                        className="min-w-0
                                            flex-1 text-center
                                            text-[10px]
                                            text-zinc-500
                                            sm:text-xs"
                                    >

                                        {day.label}

                                    </span>

                                ))}

                            </div>

                            <p className="mt-6 text-xs
                                text-zinc-500">

                                Total this period:{" "}

                                <span className="font-semibold
                                    text-zinc-800">

                                    {activity.reduce(
                                        (sum, day) =>
                                            sum + day.count,
                                        0
                                    )}

                                    {" tickets"}

                                </span>

                            </p>

                        </div>

                    )}

                </section>


                {/* Technician Workload */}

                <section className="rounded-xl
                    border border-zinc-200
                    bg-white p-6">

                    <h2 className="font-semibold
                        text-zinc-900">

                        Technician Workload

                    </h2>

                    <p className="mt-1 text-xs
                        text-zinc-500">

                        Currently assigned and in-progress tickets.

                    </p>

                    {loading ? (

                        <div className="flex h-64
                            items-center justify-center">

                            <LoaderCircle
                                size={24}
                                className="animate-spin
                                    text-indigo-600"
                            />

                        </div>

                    ) : error ? (

                        <div className="flex h-64
                            items-center justify-center
                            text-sm text-zinc-500">

                            Workload data unavailable.

                        </div>

                    ) : workload.length === 0 ? (

                        <div className="flex h-64
                            flex-col items-center
                            justify-center gap-3">

                            <UsersRound
                                size={30}
                                className="text-zinc-400"
                            />

                            <p className="text-sm
                                text-zinc-500">

                                No technicians registered.

                            </p>

                        </div>

                    ) : (

                        <div className="mt-6
                            max-h-72 space-y-5
                            overflow-y-auto pr-1">

                            {workload.map((technician) => (

                                <div
                                    key={
                                        technician._id ||
                                        technician.id
                                    }
                                    className="space-y-2"
                                >

                                    <div className="flex
                                        items-center gap-3">

                                        <Avatar
                                            user={technician}
                                            size={32}
                                            color="#4338CA"
                                            background="#EEF2FF"
                                        />

                                        <div className="min-w-0 flex-1">

                                            <p className="truncate
                                                text-sm font-medium
                                                text-zinc-800">

                                                {technician.name}

                                            </p>

                                            <p className="text-[11px]
                                                text-zinc-500">

                                                {technician.isActive
                                                    ? "Active"
                                                    : "Inactive"}

                                            </p>

                                        </div>

                                        <span className="text-sm
                                            font-semibold
                                            text-indigo-700">

                                            {technician.count}

                                        </span>

                                    </div>

                                    <div className="h-2
                                        overflow-hidden
                                        rounded-full
                                        bg-indigo-50">

                                        <div
                                            className="h-full
                                                rounded-full
                                                bg-indigo-500
                                                transition-all"
                                            style={{
                                                width:
                                                    `${technician.count / maxWorkload * 100}%`
                                            }}
                                        />

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </div>


            {/* Recent Tickets */}

            <section className="overflow-hidden
                rounded-xl border border-zinc-200
                bg-white">

                <div className="flex items-center
                    justify-between gap-4 p-6">

                    <div>

                        <h2 className="font-semibold
                            text-zinc-900">

                            Recent Tickets

                        </h2>

                        <p className="mt-1 text-xs
                            text-zinc-500">

                            Latest support requests
                            across the organization.

                        </p>

                    </div>

                    <Link
                        to="/admin/tickets"
                        className="flex shrink-0
                            items-center gap-2
                            text-sm font-medium
                            text-[#4338CA]
                            hover:underline"
                    >

                        View all

                        <ArrowUpRight size={16} />

                    </Link>

                </div>


                <div className="overflow-x-auto">

                    <table className="w-full
                        whitespace-nowrap
                        text-left text-sm">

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
                                    "Assigned To"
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
                                                    text-indigo-600"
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

                                        Ticket data unavailable.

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
                                                bg-indigo-50
                                                text-indigo-600">

                                                <ClipboardList size={28} />

                                            </div>

                                            <p className="text-sm
                                                font-medium
                                                text-zinc-700">

                                                No tickets yet

                                            </p>

                                            <p className="text-xs
                                                text-zinc-500">

                                                Employee tickets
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
                                                text-[#4338CA]"
                                        >

                                            {ticket.ticketId?.length > 18
                                                ? `${ticket.ticketId.slice(0, 18)}...`
                                                : ticket.ticketId}

                                        </td>

                                        <td className="max-w-[240px]
                                            truncate px-6 py-4
                                            font-medium text-zinc-800">

                                            {ticket.summary}

                                        </td>

                                        <td className="px-6 py-4
                                            text-xs text-zinc-600">

                                            {ticket.createdBy?.name ||
                                                "Unknown"}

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
                                            text-xs text-zinc-600">

                                            {ticket.assignedTo?.name ||
                                                "Unassigned"}

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </section>

        </div>

    );

};

export default AdminDashboard;
