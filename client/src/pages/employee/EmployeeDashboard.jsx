
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  Ticket,
  Clock3,
  CircleCheck,
  LoaderCircle,
  Headset,
  Plus,
  MessageSquare,
  ClipboardList,
  ArrowRight,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getMyTickets } from "../../api/ticketApi";

import {
  TicketStatus,
  TicketPriority
} from "../../components/common/TicketStatus";

import notify from "../../utils/notify";


// COMPACT STAT CARD

const CompactStatCard = ({
  title,
  value,
  icon: Icon,
  color,
  background,
  description
}) => {

  return (
    <div className="rounded-lg border border-zinc-200
      bg-white p-3.5">

      <div className="flex items-center justify-between">

        <p className="text-[12px] font-medium text-zinc-500">
          {title}
        </p>

        <div
          style={{
            backgroundColor: background,
            color
          }}
          className="flex h-8 w-8 shrink-0 items-center
            justify-center rounded-md"
        >

          <Icon size={17} strokeWidth={1.8} />

        </div>

      </div>

      <p className="text-[26px] font-semibold leading-tight
        tracking-tight text-zinc-900 tabular-nums">

        {value}

      </p>

      <p className="mt-1.5 text-[11px] text-zinc-500">

        {description}

      </p>

    </div>
  );
};


// EMPLOYEE DASHBOARD

const EmployeeDashboard = () => {

  const { user } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Fetch tickets

  const fetchTickets = useCallback(async () => {

    try {

      setLoading(true);
      setError("");

      const response = await getMyTickets();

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
        { id: "employee-dashboard-error" }
      );

    } finally {

      setLoading(false);

    }

  }, []);


  useEffect(() => {

    fetchTickets();

  }, [fetchTickets]);


  // Calculate statistics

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
      title: "Open Tickets",
      value: tickets.filter(
        (ticket) =>
          ["Open", "Assigned"].includes(ticket.status)
      ).length,
      icon: Clock3,
      color: "#B45309",
      background: "#FFFBEB",
      description: "Awaiting support"
    },
    {
      title: "In Progress",
      value: tickets.filter(
        (ticket) => ticket.status === "In Progress"
      ).length,
      icon: LoaderCircle,
      color: "#0369A1",
      background: "#F0F9FF",
      description: "Currently being handled"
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


  // Recent five tickets

  const recentTickets = [...tickets]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);


  // Format date

  const formatDate = (date) => {

    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

  };


  return (
    <div className="space-y-5">

      {/* WELCOME SECTION */}

      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <div>

          <h1 className="text-[22px] font-semibold
            tracking-tight text-zinc-900">

            Welcome, {user?.name || "Employee"}

          </h1>

          <p className="mt-1 text-[13px] text-zinc-500">

            Manage your IT requests and get support.

          </p>

        </div>

        <button
          type="button"
          onClick={fetchTickets}
          disabled={loading}
          className="inline-flex h-9 items-center gap-2
            rounded-md border border-zinc-200 bg-white
            px-3 text-[12px] font-medium text-zinc-600
            hover:bg-zinc-50 disabled:opacity-50"
        >

          <RefreshCw
            size={14}
            className={loading ? "animate-spin" : ""}
          />

          Refresh

        </button>

      </div>


      {/* SUPPORT BANNER */}

      <section className="relative flex min-h-[145px]
        items-center justify-between gap-4 overflow-hidden
        rounded-lg border border-sky-100 bg-[#F0F9FF]
        px-5 py-5 sm:px-6">

        <div className="relative z-10">

          <h2 className="text-[22px] font-semibold
            tracking-tight text-[#075985]">

            How can we help you?

          </h2>

          <p className="mt-1.5 max-w-xl text-[13px]
            leading-relaxed text-slate-600">

            Raise a support ticket or get instant
            assistance from our AI Helpdesk.

          </p>

          <div className="mt-4 flex flex-wrap gap-2">

            <Link
              to="/employee/raise-ticket"
              className="inline-flex h-9 items-center
                justify-center gap-1.5 rounded-md
                bg-[#0369A1] px-3.5 text-[12px]
                font-medium text-white
                hover:bg-[#075985]"
            >

              <Plus size={16} />

              Raise Ticket

            </Link>

            <Link
              to="/employee/helpdesk"
              className="inline-flex h-9 items-center
                justify-center gap-1.5 rounded-md
                border border-sky-200 bg-white px-3.5
                text-[12px] font-medium text-[#0369A1]
                hover:bg-sky-50"
            >

              <MessageSquare size={15} />

              AI Helpdesk

            </Link>

          </div>

        </div>

        <div className="mr-2 hidden h-[88px] w-[88px]
          shrink-0 items-center justify-center
          rounded-full bg-sky-100 sm:flex lg:mr-6">

          <Headset
            size={48}
            strokeWidth={1.5}
            className="text-[#0369A1]"
          />

        </div>

      </section>


      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-3
        min-[420px]:grid-cols-2 xl:grid-cols-4">

        {statistics.map((stat) => (

          <CompactStatCard
            key={stat.title}
            {...stat}
            value={loading || error ? "—" : stat.value}
          />

        ))}

      </div>


      {/* RECENT TICKETS */}

      <section className="overflow-hidden rounded-lg
        border border-zinc-200 bg-white">

        <div className="flex items-center
          justify-between gap-3 px-4 py-4">

          <div>

            <h2 className="text-[14px] font-semibold
              text-zinc-900">

              My Recent Tickets

            </h2>

            <p className="mt-1 text-[12px] text-zinc-500">

              Track your latest support requests.

            </p>

          </div>

          <Link
            to="/employee/tickets"
            className="flex shrink-0 items-center gap-1.5
              text-[12px] font-medium text-[#0369A1]
              hover:underline"
          >

            View all

            <ArrowRight size={14} />

          </Link>

        </div>

        {/* Ticket table */}

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap
            text-left text-[13px]">

            <thead className="border-y border-zinc-200
              bg-[#FAFAFA] text-[11px] text-zinc-500">

              <tr>

                {[
                  "Ticket ID",
                  "Subject",
                  "Category",
                  "Priority",
                  "Status",
                  "Created Date"
                ].map((heading) => (

                  <th
                    key={heading}
                    className="px-4 py-3 font-medium"
                  >

                    {heading}

                  </th>

                ))}

              </tr>

            </thead>

            <tbody className="divide-y divide-zinc-100">

              {loading ? (

                <tr>

                  <td colSpan={6} className="px-4 py-10">

                    <div className="flex items-center
                      justify-center gap-2 text-[13px]
                      text-zinc-500">

                      <LoaderCircle
                        size={18}
                        className="animate-spin text-[#0369A1]"
                      />

                      Loading tickets...

                    </div>

                  </td>

                </tr>

              ) : error ? (

                <tr>

                  <td colSpan={6} className="px-4 py-10">

                    <div className="flex flex-col
                      items-center gap-2 text-center">

                      <AlertCircle
                        size={24}
                        className="text-red-500"
                      />

                      <p className="text-[13px] text-zinc-600">
                        {error}
                      </p>

                      <button
                        onClick={fetchTickets}
                        className="text-[12px] font-medium
                          text-[#0369A1] hover:underline"
                      >

                        Try again

                      </button>

                    </div>

                  </td>

                </tr>

              ) : recentTickets.length === 0 ? (

                <tr>

                  <td colSpan={6} className="px-4 py-10">

                    <div className="flex flex-col
                      items-center justify-center gap-2">

                      <div className="flex h-10 w-10
                        items-center justify-center
                        rounded-lg bg-sky-50 text-[#0369A1]">

                        <ClipboardList size={21} />

                      </div>

                      <p className="text-[13px] font-medium
                        text-zinc-700">

                        No tickets yet

                      </p>

                      <p className="text-[12px] text-zinc-500">

                        Your submitted tickets will appear here.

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
                      className="px-4 py-3 text-[11px]
                        font-medium text-[#0369A1]"
                    >

                      {ticket.ticketId?.length > 17
                        ? `${ticket.ticketId.slice(0, 17)}...`
                        : ticket.ticketId}

                    </td>

                    <td
                      title={ticket.summary}
                      className="max-w-[240px] truncate
                        px-4 py-3 text-[12px] font-medium
                        text-zinc-800"
                    >

                      {ticket.summary}

                    </td>

                    <td className="px-4 py-3 text-[12px]
                      text-zinc-600">

                      {ticket.category}

                    </td>

                    <td className="px-4 py-3">

                      <TicketPriority
                        priority={ticket.priority}
                      />

                    </td>

                    <td className="px-4 py-3">

                      <TicketStatus status={ticket.status} />

                    </td>

                    <td className="px-4 py-3 text-[12px]
                      text-zinc-500">

                      {formatDate(ticket.createdAt)}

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

export default EmployeeDashboard;
