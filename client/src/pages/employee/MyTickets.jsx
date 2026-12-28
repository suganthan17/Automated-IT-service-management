import {
  useState,
  useEffect,
  useCallback,
  Fragment
} from "react";

import { Link } from "react-router-dom";

import {
  Ticket,
  Clock3,
  CircleCheck,
  Plus,
  Search,
  RefreshCw,
  LoaderCircle,
  ClipboardList,
  AlertCircle,
  ChevronDown,
  Eye
} from "lucide-react";

import { getMyTickets } from "../../api/ticketApi";

import {
  TicketStatus,
  TicketPriority
} from "../../components/common/TicketStatus";

import WorkstationDetails from
  "../../components/common/WorkstationDetails";

import ResolutionMethod from
  "../../components/common/ResolutionMethod";

import notify from "../../utils/notify";

const stages = [
  "Open",
  "Assigned",
  "In Progress",
  "Resolved"
];

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    : "—";

const MyTickets = () => {

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [expandedTicket, setExpandedTicket] = useState(null);

  // Load tickets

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

  // Statistics

  const statistics = [
    {
      title: "Total Tickets",
      value: tickets.length,
      icon: Ticket,
      color: "#0369A1",
      background: "#E0F2FE"
    },
    {
      title: "Active Tickets",
      value: tickets.filter(
        (ticket) => ticket.status !== "Resolved"
      ).length,
      icon: Clock3,
      color: "#B45309",
      background: "#FFFBEB"
    },
    {
      title: "Resolved Tickets",
      value: tickets.filter(
        (ticket) => ticket.status === "Resolved"
      ).length,
      icon: CircleCheck,
      color: "#15803D",
      background: "#F0FDF4"
    }
  ];

  // Search and filters

  const filteredTickets = tickets
    .filter((ticket) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        ticket.ticketId,
        ticket.summary,
        ticket.category,
        ticket.assignedTo?.name
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      return (
        matchesSearch &&
        (
          statusFilter === "All" ||
          ticket.status === statusFilter
        )
      );
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );

  return (
    <div className="space-y-4">

      {/* Page heading */}

      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <div>
          <h1 className="text-[22px] font-semibold
            tracking-tight text-zinc-900">
            My Tickets
          </h1>

          <p className="mt-1 text-[13px] text-zinc-500">
            Track and manage your support requests.
          </p>
        </div>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={fetchTickets}
            disabled={loading}
            className="inline-flex h-9 items-center
              gap-1.5 rounded-md border border-zinc-200
              bg-white px-3 text-[12px] font-medium
              text-zinc-600 hover:bg-zinc-50
              disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />

            Refresh
          </button>

          <Link
            to="/employee/raise-ticket"
            className="inline-flex h-9 items-center
              gap-1.5 rounded-md bg-[#0369A1]
              px-3.5 text-[12px] font-medium
              text-white hover:bg-[#075985]"
          >
            <Plus size={16} />
            Raise Ticket
          </Link>

        </div>

      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1
        gap-3 sm:grid-cols-3">

        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="flex items-center justify-between
                rounded-lg border border-zinc-200
                bg-white px-4 py-3"
            >

              <div>
                <p className="text-[12px] font-medium
                  text-zinc-500">
                  {stat.title}
                </p>

                <p className="mt-1 text-[25px]
                  font-semibold leading-tight
                  text-zinc-900 tabular-nums">

                  {loading || error ? "—" : stat.value}

                </p>
              </div>

              <div
                style={{
                  backgroundColor: stat.background,
                  color: stat.color
                }}
                className="flex h-9 w-9 items-center
                  justify-center rounded-md"
              >
                <Icon size={19} strokeWidth={1.8} />
              </div>

            </div>
          );
        })}

      </div>

      {/* Ticket workspace */}

      <section className="overflow-hidden rounded-lg
        border border-zinc-200 bg-white">

        {/* Filters */}

        <div className="flex flex-wrap items-center
          gap-2 border-b border-zinc-200 p-3">

          <div className="relative min-w-[180px] flex-1">

            <Search
              size={15}
              className="absolute left-3 top-1/2
                -translate-y-1/2 text-zinc-400"
            />

            <input
              type="text"
              aria-label="Search tickets"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tickets..."
              className="h-9 w-full rounded-md
                border border-zinc-200 pl-9 pr-3
                text-[12px] outline-none
                focus:border-sky-500
                focus:ring-2 focus:ring-sky-100"
            />

          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="h-9 rounded-md border
              border-zinc-200 bg-white px-3
              text-[12px] text-zinc-600 outline-none"
          >

            <option value="All">All Status</option>

            {stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}

          </select>

          {!loading && !error && (
            <span className="px-2 text-[11px]
              text-zinc-500">
              {filteredTickets.length} of {tickets.length}
            </span>
          )}

        </div>

        {loading ? (

          <div className="flex items-center
            justify-center gap-2 py-12 text-[13px]
            text-zinc-500">

            <LoaderCircle
              size={19}
              className="animate-spin text-[#0369A1]"
            />

            Loading tickets...

          </div>

        ) : error ? (

          <div className="flex flex-col items-center
            gap-2 py-12">

            <AlertCircle
              size={25}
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

        ) : filteredTickets.length === 0 ? (

          <div className="flex flex-col items-center
            gap-2 py-12">

            <div className="flex h-11 w-11
              items-center justify-center rounded-lg
              bg-sky-50 text-[#0369A1]">

              <ClipboardList size={24} />

            </div>

            <h3 className="text-[14px]
              font-medium text-zinc-800">

              {tickets.length === 0
                ? "No tickets yet"
                : "No matching tickets"}

            </h3>

            <p className="text-[12px] text-zinc-500">

              {tickets.length === 0
                ? "Your support requests will appear here."
                : "Try changing your search or status filter."}

            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap
              text-left text-[12px]">

              <thead className="border-b border-zinc-200
                bg-[#FAFAFA] text-[11px] text-zinc-500">

                <tr>
                  {[
                    "Ticket ID",
                    "Subject",
                    "Category",
                    "Priority",
                    "Status",
                    "Created",
                    "Action"
                  ].map((heading) => (

                    <th
                      key={heading}
                      className="px-3 py-3 font-medium"
                    >
                      {heading}
                    </th>

                  ))}
                </tr>

              </thead>

              <tbody className="divide-y divide-zinc-100">

                {filteredTickets.map((ticket) => {

                  const expanded =
                    expandedTicket === ticket._id;

                  return (
                    <Fragment key={ticket._id}>

                      <tr className={
                        expanded
                          ? "bg-sky-50/50"
                          : "hover:bg-zinc-50"
                      }>

                        <td
                          title={ticket.ticketId}
                          className="px-3 py-3 text-[11px]
                            font-medium text-[#0369A1]"
                        >
                          {ticket.ticketId?.length > 17
                            ? `${ticket.ticketId.slice(0, 17)}...`
                            : ticket.ticketId}
                        </td>

                        <td
                          title={ticket.summary}
                          className="max-w-[240px] truncate
                            px-3 py-3 font-medium
                            text-zinc-800"
                        >
                          {ticket.summary}
                        </td>

                        <td className="px-3 py-3
                          text-zinc-600">
                          {ticket.category}
                        </td>

                        <td className="px-3 py-3">
                          <TicketPriority
                            priority={ticket.priority}
                          />
                        </td>

                        <td className="px-3 py-3">
                          <TicketStatus
                            status={ticket.status}
                          />
                        </td>

                        <td className="px-3 py-3
                          text-zinc-500">
                          {formatDate(ticket.createdAt)}
                        </td>

                        <td className="px-3 py-3">

                          <button
                            type="button"
                            aria-expanded={expanded}
                            onClick={() =>
                              setExpandedTicket(
                                expanded ? null : ticket._id
                              )
                            }
                            className="inline-flex items-center
                              gap-1.5 rounded-md border
                              border-zinc-200 bg-white
                              px-2.5 py-1.5 text-[11px]
                              font-medium text-[#0369A1]
                              hover:bg-sky-50"
                          >

                            <Eye size={13} />

                            {expanded ? "Hide" : "View"}

                            <ChevronDown
                              size={12}
                              className={
                                expanded ? "rotate-180" : ""
                              }
                            />

                          </button>

                        </td>

                      </tr>

                      {/* Expanded details */}

                      {expanded && (

                        <tr>

                          <td
                            colSpan={7}
                            className="whitespace-normal
                              bg-zinc-50 p-4"
                          >

                            <div className="space-y-4">

                              <div>
                                <p className="text-[11px]
                                  text-zinc-500">
                                  Full Ticket ID
                                </p>

                                <p className="mt-1 break-all
                                  text-[12px] font-medium
                                  text-[#0369A1]">
                                  {ticket.ticketId}
                                </p>
                              </div>

                              <div>

                                <h3 className="text-[13px]
                                  font-semibold text-zinc-800">
                                  Issue Description
                                </h3>

                                <p className="mt-1.5
                                  whitespace-pre-wrap break-words
                                  text-[13px] leading-relaxed
                                  text-zinc-600">
                                  {ticket.description}
                                </p>

                              </div>

                              <div className="grid grid-cols-2
                                gap-3 rounded-md border
                                border-zinc-200 bg-white p-3
                                lg:grid-cols-4">

                                {[
                                  [
                                    "Assigned Technician",
                                    ticket.assignedTo?.name ||
                                      "Awaiting assignment"
                                  ],
                                  ["Impact", ticket.impact],
                                  ["Urgency", ticket.urgency],
                                  [
                                    "Last Updated",
                                    formatDate(ticket.updatedAt)
                                  ]
                                ].map(([label, value]) => (

                                  <div key={label}>

                                    <p className="text-[11px]
                                      text-zinc-500">
                                      {label}
                                    </p>

                                    <p className="mt-1
                                      break-words text-[12px]
                                      font-medium text-zinc-800">
                                      {value || "—"}
                                    </p>

                                  </div>

                                ))}

                              </div>

                              {/* Workstation location */}

                              <WorkstationDetails
                                workstation={ticket.workstation}
                                accent="#0369A1"
                              />

                              {/* Ticket progress */}

                              <div>

                                <h3 className="mb-2 text-[13px]
                                  font-semibold text-zinc-800">
                                  Ticket Progress
                                </h3>

                                <div className="grid grid-cols-2
                                  gap-2 sm:grid-cols-4">

                                  {stages.map((stage, index) => {

                                    const reached =
                                      index <= stages.indexOf(
                                        ticket.status
                                      );

                                    return (
                                      <div
                                        key={stage}
                                        className={`flex items-center
                                          gap-2 rounded-md border
                                          p-2.5 text-[11px]
                                          ${reached
                                            ? "border-sky-200 bg-sky-50 text-sky-700"
                                            : "border-zinc-200 bg-white text-zinc-400"
                                          }`}
                                      >

                                        {reached
                                          ? <CircleCheck size={15} />
                                          : <Clock3 size={15} />}

                                        {stage}

                                      </div>
                                    );
                                  })}

                                </div>

                              </div>

                              {/* Resolution information */}

                              {ticket.status === "Resolved" && (

                                <div className="rounded-md
                                  border border-green-200
                                  bg-green-50 p-3">

                                  <h3 className="mb-3 flex
                                    items-center gap-2 text-[13px]
                                    font-semibold text-green-800">

                                    <CircleCheck size={16} />
                                    Resolution Details

                                  </h3>

                                  <div className="mb-3">

                                    <p className="mb-1.5
                                      text-[11px] font-medium
                                      text-green-800">

                                      Resolution Method

                                    </p>

                                    <ResolutionMethod
                                      method={ticket.resolutionMethod}
                                    />

                                  </div>

                                  <p className="whitespace-pre-wrap
                                    break-words text-[12px]
                                    text-green-800">

                                    {ticket.resolution ||
                                      "No resolution details available."}

                                  </p>

                                  <p className="mt-2 text-[11px]
                                    text-green-700">

                                    Resolved on:{" "}
                                    {formatDate(ticket.resolvedAt)}

                                  </p>

                                </div>

                              )}

                            </div>

                          </td>

                        </tr>

                      )}

                    </Fragment>
                  );
                })}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>
  );
};

export default MyTickets;