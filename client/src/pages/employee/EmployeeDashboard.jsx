
import {
    Ticket,
    Clock3,
    CircleCheck,
    LoaderCircle,
    Headset,
    Plus,
    MessageSquare,
    ClipboardList,
    ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/common/StatCard";

const EmployeeDashboard = () => {

    const { user } = useAuth();

    const statistics = [
        {
            title: "Total Tickets",
            value: "—",
            icon: Ticket,
            color: "#0369A1",
            background: "#E0F2FE",
            description: "All your submitted tickets"
        },
        {
            title: "Open Tickets",
            value: "—",
            icon: Clock3,
            color: "#B45309",
            background: "#FFFBEB",
            description: "Awaiting resolution"
        },
        {
            title: "In Progress",
            value: "—",
            icon: LoaderCircle,
            color: "#0369A1",
            background: "#F0F9FF",
            description: "Currently being handled"
        },
        {
            title: "Resolved Tickets",
            value: "—",
            icon: CircleCheck,
            color: "#15803D",
            background: "#F0FDF4",
            description: "Successfully completed"
        }
    ];

    return (

        <div className="space-y-7">

            {/* Welcome section */}

            <div>

                <h1 className="text-2xl font-semibold
                    tracking-tight text-zinc-900">

                    Welcome, {user?.name || "Employee"}

                </h1>

                <p className="mt-2 text-sm text-zinc-500">

                    Manage your IT requests and get support.

                </p>

            </div>

            {/* Helpdesk banner */}

            <section className="relative overflow-hidden
                rounded-2xl border border-sky-100
                bg-[#F0F9FF] p-7 sm:p-9">

                <div className="relative z-10
                    max-w-xl">

                    <h2 className="text-2xl font-semibold
                        tracking-tight text-[#075985]
                        sm:text-3xl">

                        How can we help you?

                    </h2>

                    <p className="mt-3 text-sm
                        leading-relaxed text-slate-600">

                        Experiencing an IT issue? Raise a
                        support ticket or get assistance
                        from our AI Helpdesk.

                    </p>

                    <div className="mt-6 flex
                        flex-wrap gap-3">

                        <Link
                            to="/employee/raise-ticket"
                            className="inline-flex items-center
                                justify-center gap-2
                                rounded-lg bg-[#0369A1]
                                px-5 py-3 text-sm
                                font-medium text-white
                                transition hover:bg-[#075985]"
                        >

                            <Plus size={19} />

                            Raise Ticket

                        </Link>

                        <Link
                            to="/employee/helpdesk"
                            className="inline-flex items-center
                                justify-center gap-2
                                rounded-lg border
                                border-sky-200 bg-white
                                px-5 py-3 text-sm
                                font-medium text-[#0369A1]
                                transition hover:bg-sky-50"
                        >

                            <MessageSquare size={18} />

                            AI Helpdesk

                        </Link>

                    </div>

                </div>

                {/* Decorative support icon */}

                <div className="pointer-events-none
                    absolute right-12 top-1/2
                    hidden h-40 w-40
                    -translate-y-1/2 items-center
                    justify-center rounded-full
                    bg-sky-100 xl:flex">

                    <Headset
                        size={86}
                        strokeWidth={1.2}
                        className="text-[#0369A1]"
                    />

                </div>

            </section>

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

            {/* Recent tickets */}

            <section className="overflow-hidden
                rounded-xl border border-zinc-200
                bg-white">

                <div className="flex items-center
                    justify-between gap-4 p-6">

                    <div>

                        <h2 className="font-semibold
                            text-zinc-900">

                            My Recent Tickets

                        </h2>

                        <p className="mt-1 text-xs
                            text-zinc-500">

                            Track your latest support requests.

                        </p>

                    </div>

                    <Link
                        to="/employee/tickets"
                        className="flex shrink-0 items-center
                            gap-2 text-sm font-medium
                            text-[#0369A1] hover:underline"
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
                                    Created Date
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            <tr>

                                <td
                                    colSpan={6}
                                    className="px-6 py-16"
                                >

                                    <div className="flex
                                        flex-col items-center
                                        justify-center gap-3">

                                        <div className="flex
                                            h-14 w-14
                                            items-center
                                            justify-center
                                            rounded-xl bg-sky-50
                                            text-[#0369A1]">

                                            <ClipboardList
                                                size={28}
                                            />

                                        </div>

                                        <p className="text-sm
                                            font-medium
                                            text-zinc-700">

                                            Ticket data unavailable

                                        </p>

                                        <p className="text-xs
                                            text-zinc-500">

                                            Your tickets will appear here.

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

export default EmployeeDashboard;
