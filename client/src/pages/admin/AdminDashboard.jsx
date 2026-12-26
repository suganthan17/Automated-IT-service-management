
import {
    Ticket,
    Clock3,
    CircleCheck,
    UsersRound,
    ChartNoAxesColumn,
    ClipboardList,
    UserRoundPlus,
    ArrowUpRight
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/common/StatCard";

const AdminDashboard = () => {

    const { user } = useAuth();

    const statistics = [
        {
            title: "Total Tickets",
            value: "—",
            icon: Ticket,
            description: "All submitted tickets",
            color: "#4338CA",
            background: "#EEF2FF"
        },
        {
            title: "Open Tickets",
            value: "—",
            icon: Clock3,
            description: "Awaiting resolution",
            color: "#B45309",
            background: "#FFFBEB"
        },
        {
            title: "Resolved Tickets",
            value: "—",
            icon: CircleCheck,
            description: "Successfully completed",
            color: "#15803D",
            background: "#F0FDF4"
        },
        {
            title: "Technicians",
            value: "—",
            icon: UsersRound,
            description: "Registered IT technicians",
            color: "#4338CA",
            background: "#EEF2FF"
        }
    ];

    return (

        <div className="space-y-7">

            {/* Welcome section */}

            <div className="flex flex-col
                justify-between gap-4 sm:flex-row
                sm:items-center">

                <div>

                    <h1 className="text-2xl font-semibold
                        tracking-tight text-zinc-900">

                        Welcome, {user?.name || "Admin"}

                    </h1>

                    <p className="mt-2 text-sm text-zinc-500">

                        Monitor and manage your IT service operations.

                    </p>

                </div>

                <Link
                    to="/admin/technicians"
                    className="inline-flex items-center
                        justify-center gap-2 rounded-lg
                        bg-[#4338CA] px-4 py-3
                        text-sm font-medium text-white
                        transition hover:bg-[#3730A3]"
                >

                    <UserRoundPlus size={18} />

                    Manage Technicians

                </Link>

            </div>

            {/* Statistics */}

            <div className="grid grid-cols-1 gap-5
                sm:grid-cols-2 xl:grid-cols-4">

                {statistics.map((stat) => (

                    <StatCard
                        key={stat.title}
                        {...stat}
                    />

                ))}

            </div>

            {/* Analytics and workload */}

            <div className="grid grid-cols-1
                gap-6 xl:grid-cols-3">

                {/* Ticket activity */}

                <section className="rounded-xl
                    border border-zinc-200 bg-white
                    p-6 xl:col-span-2">

                    <div className="flex items-center
                        justify-between">

                        <div>

                            <h2 className="font-semibold
                                text-zinc-900">

                                Ticket Activity

                            </h2>

                            <p className="mt-1 text-xs
                                text-zinc-500">

                                Overview of ticket activity

                            </p>

                        </div>

                        <Link
                            to="/admin/analytics"
                            aria-label="View analytics"
                            className="rounded-lg p-2
                                text-zinc-500
                                hover:bg-indigo-50
                                hover:text-[#4338CA]"
                        >

                            <ArrowUpRight size={19} />

                        </Link>

                    </div>

                    <div className="flex min-h-64
                        flex-col items-center
                        justify-center gap-3 text-center">

                        <div className="flex h-14 w-14
                            items-center justify-center
                            rounded-xl bg-indigo-50
                            text-[#4338CA]">

                            <ChartNoAxesColumn size={27} />

                        </div>

                        <p className="text-sm font-medium
                            text-zinc-700">

                            Ticket activity unavailable

                        </p>

                        <p className="max-w-60 text-xs
                            leading-relaxed text-zinc-500">

                            Analytics will appear once ticket
                            data is connected.

                        </p>

                    </div>

                </section>

                {/* Technician workload */}

                <section className="rounded-xl
                    border border-zinc-200 bg-white p-6">

                    <h2 className="font-semibold
                        text-zinc-900">

                        Technician Workload

                    </h2>

                    <p className="mt-1 text-xs text-zinc-500">

                        Current ticket distribution

                    </p>

                    <div className="flex min-h-64
                        flex-col items-center
                        justify-center gap-3 text-center">

                        <div className="flex h-14 w-14
                            items-center justify-center
                            rounded-xl bg-indigo-50
                            text-[#4338CA]">

                            <UsersRound size={27} />

                        </div>

                        <p className="text-sm font-medium
                            text-zinc-700">

                            Workload unavailable

                        </p>

                        <p className="text-xs text-zinc-500">

                            Assignment data is not connected.

                        </p>

                    </div>

                </section>

            </div>

            {/* Recent tickets */}

            <section className="overflow-hidden
                rounded-xl border border-zinc-200
                bg-white">

                <div className="flex items-center
                    justify-between p-6">

                    <div>

                        <h2 className="font-semibold
                            text-zinc-900">

                            Recent Tickets

                        </h2>

                        <p className="mt-1 text-xs
                            text-zinc-500">

                            Latest submitted IT issues

                        </p>

                    </div>

                    <Link
                        to="/admin/tickets"
                        className="text-sm font-medium
                            text-[#4338CA] hover:underline"
                    >

                        View all

                    </Link>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full
                        whitespace-nowrap text-left text-sm">

                        <thead className="border-y
                            border-zinc-200 bg-zinc-50
                            text-xs font-medium text-zinc-500">

                            <tr>

                                <th className="px-6 py-4">
                                    Ticket ID
                                </th>

                                <th className="px-6 py-4">
                                    Subject
                                </th>

                                <th className="px-6 py-4">
                                    Category
                                </th>

                                <th className="px-6 py-4">
                                    Priority
                                </th>

                                <th className="px-6 py-4">
                                    Status
                                </th>

                                <th className="px-6 py-4">
                                    Assigned To
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            <tr>

                                <td
                                    colSpan={6}
                                    className="px-6 py-14"
                                >

                                    <div className="flex
                                        flex-col items-center
                                        justify-center gap-3">

                                        <ClipboardList
                                            size={30}
                                            className="text-zinc-400"
                                        />

                                        <p className="text-sm
                                            text-zinc-500">

                                            Ticket data is not connected.

                                        </p>

                                    </div>

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>

            </section>

        </div>

    );
};

export default AdminDashboard;
