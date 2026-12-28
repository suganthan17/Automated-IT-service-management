import { useState, useEffect, useCallback } from "react";

import { Link } from "react-router-dom";

import {
  Ticket,
  Clock3,
  CircleCheck,
  UsersRound,
  RefreshCw,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  ClipboardList,
  ChartNoAxesColumn,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import { getAllTickets } from "../../api/ticketApi";
import { getTechnicians } from "../../api/technicianApi";

import {
  TicketStatus,
  TicketPriority,
} from "../../components/common/TicketStatus";

import Avatar from "../../components/common/Avatar";

import notify from "../../utils/notify";

// Compact statistics card

const CompactStatCard = ({
  title,
  value,
  icon: Icon,
  color,
  background,
  description,
}) => {
  return (
    <div
      className="rounded-lg border
      border-zinc-200 bg-white p-3.5"
    >
      <div
        className="flex items-center
        justify-between gap-2"
      >
        <p
          className="text-[12px] font-medium
          text-zinc-500"
        >
          {title}
        </p>

        <div
          style={{
            backgroundColor: background,
            color,
          }}
          className="flex h-8 w-8 shrink-0
            items-center justify-center rounded-md"
        >
          <Icon size={17} strokeWidth={1.8} />
        </div>
      </div>

      <p
        className="text-[26px] font-semibold
        leading-tight tracking-tight
        text-zinc-900 tabular-nums"
      >
        {value}
      </p>

      <p
        className="mt-1.5 text-[11px]
        text-zinc-500"
      >
        {description}
      </p>
    </div>
  );
};

// Date formatting

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Last seven days activity

const getWeeklyActivity = (tickets) => {
  return Array.from({ length: 7 }, (_, index) => {
    const start = new Date();

    start.setDate(start.getDate() - (6 - index));
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const count = tickets.filter((ticket) => {
      const createdAt = new Date(ticket.createdAt);

      return createdAt >= start && createdAt < end;
    }).length;

    return {
      label: start.toLocaleDateString("en-IN", {
        weekday: "short",
      }),
      date: start.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      count,
    };
  });
};

// Admin Dashboard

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

      const [ticketResponse, technicianResponse] = await Promise.all([
        getAllTickets(),
        getTechnicians(),
      ]);

      const ticketData =
        ticketResponse.tickets || ticketResponse.data || ticketResponse;

      const technicianData =
        technicianResponse.technicians ||
        technicianResponse.data ||
        technicianResponse;

      if (!Array.isArray(ticketData) || !Array.isArray(technicianData)) {
        throw new Error("Invalid dashboard response.");
      }

      setTickets(ticketData);
      setTechnicians(technicianData);
    } catch (error) {
      const message =
        error.response?.data?.message || "Unable to load dashboard data.";

      setError(message);

      notify.error("Loading failed", message, { id: "admin-dashboard-error" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Calculate statistics

  const unresolvedTickets = tickets.filter(
    (ticket) => ticket.status !== "Resolved",
  );

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "Resolved",
  );

  const activeTechnicians = technicians.filter(
    (technician) => technician.isActive,
  );

  const unassignedTickets = tickets.filter(
    (ticket) => ticket.status !== "Resolved" && !ticket.assignedTo,
  );

  const statistics = [
    {
      title: "Total Tickets",
      value: tickets.length,
      icon: Ticket,
      color: "#4338CA",
      background: "#EEF2FF",
      description: "All submitted tickets",
    },
    {
      title: "Unresolved Tickets",
      value: unresolvedTickets.length,
      icon: Clock3,
      color: "#B45309",
      background: "#FFFBEB",
      description: "Awaiting resolution",
    },
    {
      title: "Resolved Tickets",
      value: resolvedTickets.length,
      icon: CircleCheck,
      color: "#15803D",
      background: "#F0FDF4",
      description: "Successfully completed",
    },
    {
      title: "Technicians",
      value: technicians.length,
      icon: UsersRound,
      color: "#4338CA",
      background: "#EEF2FF",
      description: `${activeTechnicians.length} active technicians`,
    },
  ];

  // Weekly activity

  const weeklyActivity = getWeeklyActivity(tickets);

  const maximumActivity = Math.max(
    1,
    ...weeklyActivity.map((day) => day.count),
  );

  const weeklyTotal = weeklyActivity.reduce(
    (total, day) => total + day.count,
    0,
  );

  // Technician workload

  const technicianWorkload = technicians
    .map((technician) => {
      const technicianId = technician._id || technician.id;

      const workload = tickets.filter((ticket) => {
        const assignedId =
          ticket.assignedTo?._id || ticket.assignedTo?.id || ticket.assignedTo;

        return (
          assignedId &&
          technicianId &&
          String(assignedId) === String(technicianId) &&
          ["Assigned", "In Progress"].includes(ticket.status)
        );
      }).length;

      return {
        ...technician,
        workload,
      };
    })
    .sort((a, b) => b.workload - a.workload);

  const maximumWorkload = Math.max(
    1,
    ...technicianWorkload.map((technician) => technician.workload),
  );

  // Recent five tickets

  const recentTickets = [...tickets]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Page heading */}

      <div
        className="flex flex-wrap items-center
        justify-between gap-3"
      >
        <div>
          <h1
            className="text-[22px] font-semibold
            tracking-tight text-zinc-900"
          >
            Welcome, {user?.name || "Administrator"}
          </h1>

          <p
            className="mt-1 text-[13px]
            text-zinc-500"
          >
            Monitor your IT service operations.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          disabled={loading}
          className="inline-flex h-9 items-center
            gap-2 rounded-md border
            border-zinc-200 bg-white px-3
            text-[12px] font-medium text-zinc-600
            hover:bg-zinc-50 disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}

      <div
        className="grid grid-cols-1 gap-3
        min-[420px]:grid-cols-2 xl:grid-cols-4"
      >
        {statistics.map((stat) => (
          <CompactStatCard
            key={stat.title}
            {...stat}
            value={loading || error ? "—" : stat.value}
            description={loading || error ? "—" : stat.description}
          />
        ))}
      </div>

      {/* Error message */}

      {error && (
        <div
          className="flex flex-wrap items-center
          gap-2 rounded-lg border border-red-200
          bg-red-50 p-3 text-[12px] text-red-700"
        >
          <AlertCircle size={17} />

          <span className="flex-1">{error}</span>

          <button
            type="button"
            onClick={fetchDashboard}
            className="font-medium underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Pending assignment warning */}

      {!loading && !error && unassignedTickets.length > 0 && (
        <div
          className="flex flex-wrap items-center
          gap-3 rounded-lg border border-amber-200
          bg-amber-50 px-3.5 py-3"
        >
          <AlertCircle size={19} className="shrink-0 text-amber-600" />

          <div className="flex-1">
            <h3
              className="text-[12px] font-semibold
              text-amber-800"
            >
              {unassignedTickets.length}{" "}
              {unassignedTickets.length === 1 ? "ticket" : "tickets"} awaiting
              assignment
            </h3>

            <p
              className="mt-0.5 text-[11px]
              text-amber-700"
            >
              Automatic assignment is pending. Check technician availability and
              expertise.
            </p>
          </div>

          <Link
            to="/admin/tickets"
            className="inline-flex items-center
              gap-1 text-[12px] font-medium
              text-amber-800 hover:underline"
          >
            View tickets
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Analytics section */}

      <div
        className="grid grid-cols-1
        gap-4 xl:grid-cols-2"
      >
        {/* Ticket activity */}

        <section
          className="rounded-lg border
          border-zinc-200 bg-white"
        >
          <div
            className="flex items-center
            justify-between gap-3 border-b
            border-zinc-100 px-4 py-3"
          >
            <div>
              <h2
                className="text-[14px]
                font-semibold text-zinc-900"
              >
                Ticket Activity
              </h2>

              <p
                className="mt-0.5 text-[11px]
                text-zinc-500"
              >
                Tickets submitted in the last 7 days
              </p>
            </div>

            <ChartNoAxesColumn size={19} className="text-indigo-500" />
          </div>

          {loading || error ? (
            <div
              className="flex h-[220px]
              items-center justify-center gap-2
              text-[12px] text-zinc-500"
            >
              {loading && (
                <LoaderCircle
                  size={18}
                  className="animate-spin text-indigo-600"
                />
              )}

              {loading ? "Loading activity..." : "Activity unavailable"}
            </div>
          ) : (
            <div className="p-4">
              <div
                className="mb-4 flex items-baseline
                gap-2"
              >
                <span
                  className="text-[26px]
                  font-semibold leading-tight
                  text-zinc-900"
                >
                  {weeklyTotal}
                </span>

                <span
                  className="text-[11px]
                  text-zinc-500"
                >
                  Tickets this week
                </span>
              </div>

              {/* Chart */}

              <div className="relative">
                <div
                  className="pointer-events-none
                  absolute inset-x-0 top-0
                  flex h-[125px] flex-col
                  justify-between"
                >
                  {[0, 1, 2, 3].map((line) => (
                    <div
                      key={line}
                      className="border-t
                        border-dashed border-zinc-200"
                    />
                  ))}
                </div>

                <div
                  className="relative grid
                  grid-cols-7 gap-2"
                >
                  {weeklyActivity.map((day, index) => (
                    <div
                      key={index}
                      className="flex min-w-0 flex-col
                        items-center"
                    >
                      <div
                        className="flex h-[125px]
                        w-full items-end justify-center"
                      >
                        <div
                          tabIndex={0}
                          title={`${day.date}: ${day.count} tickets`}
                          aria-label={`${day.date}: ${day.count} tickets`}
                          style={{
                            height:
                              day.count === 0
                                ? "2px"
                                : `${(day.count / maximumActivity) * 100}%`,
                          }}
                          className={`relative w-full
                            max-w-[30px] rounded-t
                            transition-colors
                            ${
                              day.count === 0
                                ? "bg-indigo-100"
                                : "bg-[#6366F1] hover:bg-[#4338CA]"
                            }`}
                        />
                      </div>

                      <p
                        className="mt-2 text-[10px]
                        font-medium text-zinc-500"
                      >
                        {day.label}
                      </p>

                      <p
                        className="mt-0.5 text-[11px]
                        font-semibold text-zinc-700"
                      >
                        {day.count}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Technician workload */}

        <section
          className="rounded-lg border
          border-zinc-200 bg-white"
        >
          <div
            className="flex items-center
            justify-between gap-3 border-b
            border-zinc-100 px-4 py-3"
          >
            <div>
              <h2
                className="text-[14px]
                font-semibold text-zinc-900"
              >
                Technician Workload
              </h2>

              <p
                className="mt-0.5 text-[11px]
                text-zinc-500"
              >
                Assigned and in-progress tickets
              </p>
            </div>

            <Link
              to="/admin/technicians"
              className="inline-flex shrink-0
                items-center gap-1 text-[11px]
                font-medium text-[#4338CA]
                hover:underline"
            >
              View all
              <ArrowRight size={13} />
            </Link>
          </div>

          {loading || error ? (
            <div
              className="flex h-[220px]
              items-center justify-center gap-2
              text-[12px] text-zinc-500"
            >
              {loading && (
                <LoaderCircle
                  size={18}
                  className="animate-spin text-indigo-600"
                />
              )}

              {loading ? "Loading technicians..." : "Workload unavailable"}
            </div>
          ) : technicianWorkload.length === 0 ? (
            <div
              className="flex h-[220px]
              flex-col items-center justify-center
              gap-2"
            >
              <UsersRound size={25} className="text-zinc-300" />

              <p
                className="text-[12px]
                text-zinc-500"
              >
                No technicians available
              </p>

              <Link
                to="/admin/technicians"
                className="text-[12px] font-medium
                  text-indigo-600 hover:underline"
              >
                Manage technicians
              </Link>
            </div>
          ) : (
            <div
              className="max-h-[255px]
              space-y-4 overflow-y-auto p-4"
            >
              {technicianWorkload.map((technician) => (
                <div
                  key={technician._id || technician.id}
                  className="flex items-center gap-3"
                >
                  <Avatar
                    user={technician}
                    size={32}
                    color="#4338CA"
                    background="#EEF2FF"
                  />

                  <div className="min-w-0 flex-1">
                    <div
                      className="mb-1.5 flex
                      items-center justify-between gap-2"
                    >
                      <div
                        className="flex min-w-0
                        items-center gap-1.5"
                      >
                        <p
                          className="truncate text-[12px]
                          font-medium text-zinc-700"
                        >
                          {technician.name}
                        </p>

                        <span
                          title={technician.isActive ? "Active" : "Inactive"}
                          className={`h-1.5 w-1.5
                            shrink-0 rounded-full
                            ${
                              technician.isActive
                                ? "bg-green-500"
                                : "bg-zinc-400"
                            }`}
                        />
                      </div>

                      <span
                        className="shrink-0
                        text-[11px] text-zinc-500"
                      >
                        {technician.workload}{" "}
                        {technician.workload === 1 ? "ticket" : "tickets"}
                      </span>
                    </div>

                    <div
                      className="h-1.5 overflow-hidden
                      rounded-full bg-indigo-50"
                    >
                      <div
                        style={{
                          width: `${
                            (technician.workload / maximumWorkload) * 100
                          }%`,
                        }}
                        className="h-full rounded-full
                          bg-[#6366F1]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent tickets */}

      <section
        className="overflow-hidden rounded-lg
        border border-zinc-200 bg-white"
      >
        <div
          className="flex items-center
          justify-between gap-3 px-4 py-3.5"
        >
          <div>
            <h2
              className="text-[14px]
              font-semibold text-zinc-900"
            >
              Recent Tickets
            </h2>

            <p
              className="mt-1 text-[12px]
              text-zinc-500"
            >
              Latest support requests across the organization.
            </p>
          </div>

          <Link
            to="/admin/tickets"
            className="inline-flex shrink-0
              items-center gap-1.5 text-[12px]
              font-medium text-[#4338CA]
              hover:underline"
          >
            View all
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table
            className="w-full whitespace-nowrap
            text-left text-[12px]"
          >
            <thead
              className="border-y border-zinc-200
              bg-[#FAFAFA] text-[11px] text-zinc-500"
            >
              <tr>
                {[
                  "Ticket ID",
                  "Subject",
                  "Employee",
                  "Priority",
                  "Technician",
                  "Status",
                  "Created",
                ].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10">
                    <div
                      className="flex items-center
                      justify-center gap-2 text-[12px]
                      text-zinc-500"
                    >
                      <LoaderCircle
                        size={18}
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
                    className="py-10 text-center
                      text-[12px] text-zinc-500"
                  >
                    Unable to load tickets.
                  </td>
                </tr>
              ) : recentTickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10">
                    <div
                      className="flex flex-col
                      items-center justify-center gap-2"
                    >
                      <div
                        className="flex h-10 w-10
                        items-center justify-center
                        rounded-lg bg-indigo-50
                        text-indigo-600"
                      >
                        <ClipboardList size={22} />
                      </div>

                      <p
                        className="text-[13px]
                        font-medium text-zinc-700"
                      >
                        No tickets yet
                      </p>

                      <p
                        className="text-[12px]
                        text-zinc-500"
                      >
                        Submitted tickets will appear here.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                recentTickets.map((ticket) => (
                  <tr
                    key={ticket._id}
                    className="transition-colors
                      hover:bg-zinc-50"
                  >
                    <td
                      title={ticket.ticketId}
                      className="px-4 py-3 text-[11px]
                        font-medium text-[#4338CA]"
                    >
                      {ticket.ticketId?.length > 17
                        ? `${ticket.ticketId.slice(0, 17)}...`
                        : ticket.ticketId}
                    </td>

                    <td
                      title={ticket.summary}
                      className="max-w-[200px] truncate
                        px-4 py-3 font-medium
                        text-zinc-800"
                    >
                      {ticket.summary}
                    </td>

                    <td
                      className="px-4 py-3
                      text-zinc-600"
                    >
                      {ticket.createdBy?.name || "—"}
                    </td>

                    <td className="px-4 py-3">
                      <TicketPriority priority={ticket.priority} />
                    </td>

                    <td
                      className="px-4 py-3
                      text-zinc-600"
                    >
                      {ticket.assignedTo?.name || "Unassigned"}
                    </td>

                    <td className="px-4 py-3">
                      <TicketStatus status={ticket.status} />
                    </td>

                    <td
                      className="px-4 py-3
                      text-zinc-500"
                    >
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

export default AdminDashboard;
