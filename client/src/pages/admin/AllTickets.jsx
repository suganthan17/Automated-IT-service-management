import {
  useState,
  useEffect,
  useCallback,
  Fragment
} from "react";

import {
  Ticket,
  Clock3,
  CircleCheck,
  UsersRound,
  Search,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  Eye,
  ChevronDown,
  ClipboardList
} from "lucide-react";

import { getAllTickets } from "../../api/ticketApi";
import { TICKET_CATEGORIES } from "../../constants/ticketCategories";

import {
  TicketStatus,
  TicketPriority
} from "../../components/common/TicketStatus";

import WorkstationDetails from
  "../../components/common/WorkstationDetails";

import ResolutionMethod from
  "../../components/common/ResolutionMethod";

import notify from "../../utils/notify";

const statuses = [
  "Open",
  "Assigned",
  "In Progress",
  "Resolved"
];

const priorities = [
  "Critical",
  "High",
  "Medium",
  "Low"
];

const priorityOrder = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    : "—";

const filterStyle = `
  h-9 rounded-md border border-zinc-200
  bg-white px-3 text-[12px]
  text-zinc-600 outline-none
  focus:border-indigo-500
`;

const DetailItem = ({ label, value }) => (
  <div>
    <p className="text-[11px] text-zinc-500">
      {label}
    </p>

    <p className="mt-1 break-words text-[12px]
      font-medium text-zinc-800">
      {value || "—"}
    </p>
  </div>
);

const AllTickets = () => {

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [expandedTicket, setExpandedTicket] = useState(null);

  // Fetch tickets

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllTickets();

      const data =
        response.tickets || response.data || response;

      if (!Array.isArray(data)) {
        throw new Error("Invalid ticket response.");
      }

      setTickets(data);

    } catch (error) {

      const message =
        error.response?.data?.message ||
        "Unable to load tickets.";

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

  const unassigned = tickets.filter(
    (ticket) =>
      !ticket.assignedTo &&
      ticket.status !== "Resolved"
  );

  const statistics = [
    {
      title: "Total Tickets",
      value: tickets.length,
      icon: Ticket,
      color: "#4338CA",
      background: "#EEF2FF"
    },
    {
      title: "Unassigned",
      value: unassigned.length,
      icon: UsersRound,
      color: "#B45309",
      background: "#FFFBEB"
    },
    {
      title: "Active Tickets",
      value: tickets.filter(
        (ticket) =>
          ["Assigned", "In Progress"].includes(ticket.status)
      ).length,
      icon: Clock3,
      color: "#0369A1",
      background: "#F0F9FF"
    },
    {
      title: "Resolved",
      value: tickets.filter(
        (ticket) => ticket.status === "Resolved"
      ).length,
      icon: CircleCheck,
      color: "#15803D",
      background: "#F0FDF4"
    }
  ];

  // Search, filter and sort

  const filteredTickets = tickets
    .filter((ticket) => {

      const query = search.trim().toLowerCase();

      const matchesSearch = [
        ticket.ticketId,
        ticket.summary,
        ticket.category,
        ticket.createdBy?.name,
        ticket.createdBy?.email,
        ticket.createdBy?.employeeId,
        ticket.assignedTo?.name,
        ticket.workstation?.building,
        ticket.workstation?.deskNumber,
        ticket.workstation?.systemId
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      return (
        matchesSearch &&
        (statusFilter === "All" ||
          ticket.status === statusFilter) &&
        (priorityFilter === "All" ||
          ticket.priority === priorityFilter) &&
        (categoryFilter === "All" ||
          ticket.category === categoryFilter)
      );

    })
    .sort((a, b) => {

      if (sortBy === "priority") {
        return (
          (priorityOrder[b.priority] || 0) -
          (priorityOrder[a.priority] || 0) ||
          new Date(a.createdAt) - new Date(b.createdAt)
        );
      }

      if (sortBy === "oldest") {
        return new Date(a.createdAt) -
          new Date(b.createdAt);
      }

      return new Date(b.createdAt) -
        new Date(a.createdAt);
    });

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setCategoryFilter("All");
    setSortBy("newest");
  };

  return (
    <div className="space-y-4">

      {/* Page heading */}

      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <div>
          <h1 className="text-[22px] font-semibold
            tracking-tight text-zinc-900">
            All Tickets
          </h1>

          <p className="mt-1 text-[13px] text-zinc-500">
            Monitor support requests across the organization.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchTickets}
          disabled={loading}
          className="inline-flex h-9 items-center gap-2
            rounded-md border border-zinc-200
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

      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-3
        min-[420px]:grid-cols-2 xl:grid-cols-4">

        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="flex items-center justify-between
                gap-2 rounded-lg border border-zinc-200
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
                className="flex h-9 w-9 shrink-0
                  items-center justify-center rounded-md"
              >
                <Icon size={18} strokeWidth={1.8} />
              </div>

            </div>
          );
        })}

      </div>

      {/* Unassigned warning */}

      {!loading && !error && unassigned.length > 0 && (

        <div className="flex items-center gap-3
          rounded-lg border border-amber-200
          bg-amber-50 px-3.5 py-3">

          <AlertCircle
            size={19}
            className="shrink-0 text-amber-600"
          />

          <div>
            <p className="text-[12px] font-semibold
              text-amber-800">

              {unassigned.length} ticket(s) awaiting assignment

            </p>

            <p className="mt-0.5 text-[11px]
              text-amber-700">

              Check technician availability and expertise.
              Assignment is handled automatically.

            </p>
          </div>

        </div>

      )}

      <section className="overflow-hidden rounded-lg
        border border-zinc-200 bg-white">

        {/* Filters */}

        <div className="space-y-3 border-b
          border-zinc-200 p-3">

          <div className="flex flex-wrap items-center gap-2">

            <div className="relative min-w-[180px] flex-1">

              <Search
                size={15}
                className="absolute left-3 top-1/2
                  -translate-y-1/2 text-zinc-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search tickets"
                placeholder="Search tickets, employees, system IDs..."
                className="h-9 w-full rounded-md
                  border border-zinc-200 pl-9 pr-3
                  text-[12px] outline-none
                  focus:border-indigo-500
                  focus:ring-2 focus:ring-indigo-100"
              />

            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort tickets"
              className={filterStyle}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="priority">Highest Priority</option>
            </select>

          </div>

          <div className="flex flex-wrap items-center gap-2">

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className={filterStyle}
            >
              <option value="All">All Status</option>

              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
              className={filterStyle}
            >
              <option value="All">All Priorities</option>

              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className={filterStyle}
            >
              <option value="All">All Categories</option>

              {TICKET_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="px-2 text-[12px] font-medium
                text-indigo-600 hover:underline"
            >
              Clear Filters
            </button>

            {!loading && !error && (
              <span className="ml-auto text-[11px]
                text-zinc-500">

                {filteredTickets.length} of {tickets.length} tickets

              </span>
            )}

          </div>

        </div>

        {/* Table states */}

        {loading ? (

          <div className="flex items-center justify-center
            gap-2 py-12 text-[13px] text-zinc-500">

            <LoaderCircle
              size={19}
              className="animate-spin text-indigo-600"
            />

            Loading tickets...

          </div>

        ) : error ? (

          <div className="flex flex-col items-center
            gap-2 px-4 py-12 text-center">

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
                text-indigo-600 hover:underline"
            >
              Try again
            </button>

          </div>

        ) : filteredTickets.length === 0 ? (

          <div className="flex flex-col items-center
            gap-2 py-12">

            <div className="flex h-11 w-11 items-center
              justify-center rounded-lg
              bg-indigo-50 text-indigo-600">
              <ClipboardList size={23} />
            </div>

            <p className="text-[13px] font-medium
              text-zinc-800">
              No tickets found
            </p>

            <p className="text-[12px] text-zinc-500">
              {tickets.length === 0
                ? "Submitted tickets will appear here."
                : "Try changing your search or filters."}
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
                    "Employee",
                    "Category",
                    "Priority",
                    "Technician",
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
                          ? "bg-indigo-50/50"
                          : "hover:bg-zinc-50"
                      }>

                        <td
                          title={ticket.ticketId}
                          className="px-3 py-3 text-[11px]
                            font-medium text-indigo-600"
                        >
                          {ticket.ticketId?.length > 14
                            ? `${ticket.ticketId.slice(0, 14)}...`
                            : ticket.ticketId}
                        </td>

                        <td
                          title={ticket.summary}
                          className="max-w-[180px] truncate
                            px-3 py-3 font-medium
                            text-zinc-800"
                        >
                          {ticket.summary}
                        </td>

                        <td className="px-3 py-3 text-zinc-600">
                          {ticket.createdBy?.name || "—"}
                        </td>

                        <td className="px-3 py-3 text-zinc-600">
                          {ticket.category}
                        </td>

                        <td className="px-3 py-3">
                          <TicketPriority
                            priority={ticket.priority}
                          />
                        </td>

                        <td className="px-3 py-3">

                          <span className={
                            ticket.assignedTo
                              ? "text-zinc-600"
                              : "font-medium text-amber-600"
                          }>
                            {ticket.assignedTo?.name ||
                              "Unassigned"}
                          </span>

                        </td>

                        <td className="px-3 py-3">
                          <TicketStatus
                            status={ticket.status}
                          />
                        </td>

                        <td className="px-3 py-3 text-zinc-500">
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
                              font-medium text-indigo-600
                              hover:bg-indigo-50"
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
                            colSpan={9}
                            className="whitespace-normal
                              bg-zinc-50 p-4"
                          >

                            <div className="space-y-4">

                              <DetailItem
                                label="Full Ticket ID"
                                value={ticket.ticketId}
                              />

                              <div className="grid gap-4
                                lg:grid-cols-2">

                                <div>

                                  <h3 className="mb-1.5
                                    text-[13px] font-semibold
                                    text-zinc-800">

                                    Original Employee Report

                                  </h3>

                                  <p className="whitespace-pre-wrap
                                    break-words text-[12px]
                                    leading-relaxed text-zinc-600">

                                    {ticket.originalIssue || "—"}

                                  </p>

                                </div>

                                <div>

                                  <h3 className="mb-1.5
                                    text-[13px] font-semibold
                                    text-zinc-800">

                                    Issue Description

                                  </h3>

                                  <p className="whitespace-pre-wrap
                                    break-words text-[12px]
                                    leading-relaxed text-zinc-600">

                                    {ticket.description}

                                  </p>

                                </div>

                              </div>

                              {/* Employee and ticket information */}

                              <div className="grid grid-cols-2
                                gap-4 rounded-md border
                                border-zinc-200 bg-white p-3
                                lg:grid-cols-4">

                                {[
                                  ["Employee", ticket.createdBy?.name],
                                  ["Employee ID", ticket.createdBy?.employeeId],
                                  ["Employee Email", ticket.createdBy?.email],
                                  ["Department", ticket.createdBy?.department],
                                  [
                                    "Assigned Technician",
                                    ticket.assignedTo?.name || "Unassigned"
                                  ],
                                  ["Assigned On", formatDate(ticket.assignedAt)],
                                  ["Impact", ticket.impact],
                                  ["Urgency", ticket.urgency],
                                  ["Created On", formatDate(ticket.createdAt)],
                                  ["Last Updated", formatDate(ticket.updatedAt)]
                                ].map(([label, value]) => (

                                  <DetailItem
                                    key={label}
                                    label={label}
                                    value={value}
                                  />

                                ))}

                              </div>

                              {/* Workstation information */}

                              <WorkstationDetails
                                workstation={ticket.workstation}
                                accent="#4338CA"
                              />

                              {/* Progress */}

                              <div>

                                <h3 className="mb-2 text-[13px]
                                  font-semibold text-zinc-800">

                                  Ticket Progress

                                </h3>

                                <div className="grid grid-cols-2
                                  gap-2 sm:grid-cols-4">

                                  {statuses.map((status, index) => {

                                    const reached =
                                      index <= statuses.indexOf(
                                        ticket.status
                                      );

                                    return (
                                      <div
                                        key={status}
                                        className={`flex items-center
                                          gap-2 rounded-md border
                                          p-2.5 text-[11px]
                                          ${reached
                                            ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                                            : "border-zinc-200 bg-white text-zinc-400"
                                          }`}
                                      >

                                        {reached
                                          ? <CircleCheck size={15} />
                                          : <Clock3 size={15} />}

                                        {status}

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

export default AllTickets;