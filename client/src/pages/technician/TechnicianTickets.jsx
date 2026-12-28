import {
  useState,
  useEffect,
  useCallback,
  useRef,
  Fragment
} from "react";

import {
  Ticket,
  Clock3,
  CircleCheck,
  AlertCircle,
  Search,
  RefreshCw,
  LoaderCircle,
  Eye,
  ChevronDown,
  ClipboardList,
  Play,
  UserRound
} from "lucide-react";

import {
  getAssignedTickets,
  startTicket
} from "../../api/technicianTicketApi";

import {
  TicketStatus,
  TicketPriority
} from "../../components/common/TicketStatus";

import WorkstationDetails from
  "../../components/common/WorkstationDetails";

import ResolutionMethod from
  "../../components/common/ResolutionMethod";

import ResolutionForm from
  "../../components/technician/ResolutionForm";

import notify from "../../utils/notify";

const pageConfig = {
  Assigned: {
    title: "Assigned Tickets",
    description: "Review and start working on assigned support requests.",
    emptyTitle: "No assigned tickets",
    emptyDescription: "Newly assigned support requests will appear here.",
    icon: Ticket
  },
  "In Progress": {
    title: "In Progress",
    description: "Manage ongoing troubleshooting and resolve tickets.",
    emptyTitle: "No tickets in progress",
    emptyDescription: "Start working on an assigned ticket to continue.",
    icon: Clock3
  },
  Resolved: {
    title: "Completed Tickets",
    description: "Review previously resolved support requests.",
    emptyTitle: "No completed tickets",
    emptyDescription: "Resolved support requests will appear here.",
    icon: CircleCheck
  }
};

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

const DetailItem = ({ label, value }) => (
  <div className="min-w-0">

    <p className="text-[11px] text-zinc-500">
      {label}
    </p>

    <p className="mt-1 break-words
      text-[12px] font-medium text-zinc-800">

      {value || "Not provided"}

    </p>

  </div>
);

const TechnicianTickets = ({
  status = "Assigned"
}) => {

  const config =
    pageConfig[status] || pageConfig.Assigned;

  const PageIcon = config.icon;

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [expandedTicket, setExpandedTicket] =
    useState(null);

  const [startingTicket, setStartingTicket] =
    useState(null);

  const actionRef = useRef(false);

  // Fetch technician tickets

  const fetchTickets = useCallback(async () => {
    try {

      setLoading(true);
      setError("");

      const response = await getAssignedTickets();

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

  // Reset filters when navigating between ticket pages

  useEffect(() => {

    setSearch("");
    setPriorityFilter("All");
    setExpandedTicket(null);

  }, [status]);

  // Start working on a ticket

  const handleStart = async (ticket) => {

    if (actionRef.current) return;

    if (
      !window.confirm(
        "Start working on this support request?"
      )
    ) {
      return;
    }

    actionRef.current = true;

    try {

      setStartingTicket(ticket._id);

      await startTicket(ticket._id);

      notify.success(
        "Ticket started",
        "Ticket moved to In Progress."
      );

      setExpandedTicket(null);

      await fetchTickets();

    } catch (error) {

      notify.error(
        "Unable to start ticket",
        error.response?.data?.message ||
          "Please try again."
      );

    } finally {

      setStartingTicket(null);
      actionRef.current = false;

    }
  };

  // Update after resolution

  const handleResolved = async (updatedTicket) => {

    if (updatedTicket?._id) {

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket._id === updatedTicket._id
            ? { ...ticket, ...updatedTicket }
            : ticket
        )
      );

    }

    setExpandedTicket(null);

    await fetchTickets();
  };

  // Current page tickets

  const pageTickets = tickets.filter(
    (ticket) => ticket.status === status
  );

  const highPriorityTickets = pageTickets.filter(
    (ticket) =>
      ["High", "Critical"].includes(ticket.priority)
  );

  const criticalTickets = pageTickets.filter(
    (ticket) => ticket.priority === "Critical"
  );

  const statistics = [
    {
      title: status === "Resolved"
        ? "Completed Tickets"
        : status === "Assigned"
        ? "Assigned Tickets"
        : "In Progress",

      value: pageTickets.length,
      icon: PageIcon,
      color: "#0F766E",
      background: "#F0FDFA"
    },
    {
      title: "High & Critical",
      value: highPriorityTickets.length,
      icon: AlertCircle,
      color: "#C2410C",
      background: "#FFF7ED"
    },
    {
      title: "Critical Priority",
      value: criticalTickets.length,
      icon: AlertCircle,
      color: "#B91C1C",
      background: "#FEF2F2"
    }
  ];

  // Search and filter

  const filteredTickets = pageTickets
    .filter((ticket) => {

      const query = search.trim().toLowerCase();

      const matchesSearch = [
        ticket.ticketId,
        ticket.summary,
        ticket.category,
        ticket.createdBy?.name,
        ticket.createdBy?.email,
        ticket.createdBy?.employeeId,
        ticket.workstation?.building,
        ticket.workstation?.deskNumber,
        ticket.workstation?.systemId
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesPriority =
        priorityFilter === "All" ||
        ticket.priority === priorityFilter;

      return matchesSearch && matchesPriority;

    })
    .sort((a, b) => {

      if (status === "Resolved") {
        return new Date(b.resolvedAt || b.updatedAt) -
          new Date(a.resolvedAt || a.updatedAt);
      }

      return (
        (priorityOrder[b.priority] || 0) -
        (priorityOrder[a.priority] || 0) ||
        new Date(a.createdAt) - new Date(b.createdAt)
      );

    });

  return (
    <div className="space-y-4">

      {/* Page heading */}

      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <div>

          <h1 className="text-[22px] font-semibold
            tracking-tight text-zinc-900">

            {config.title}

          </h1>

          <p className="mt-1 text-[13px] text-zinc-500">

            {config.description}

          </p>

        </div>

        <button
          type="button"
          onClick={fetchTickets}
          disabled={loading || Boolean(startingTicket)}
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

      <div className="grid grid-cols-1
        gap-3 sm:grid-cols-3">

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

                <Icon size={19} strokeWidth={1.8} />

              </div>

            </div>
          );
        })}

      </div>

      {/* Ticket workspace */}

      <section className="overflow-hidden rounded-lg
        border border-zinc-200 bg-white">

        {/* Search and filter */}

        <div className="flex flex-wrap items-center
          gap-2 border-b border-zinc-200 p-3">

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
                focus:border-teal-500
                focus:ring-2 focus:ring-teal-100"
            />

          </div>

          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value)
            }
            aria-label="Filter by priority"
            className="h-9 rounded-md border
              border-zinc-200 bg-white px-3
              text-[12px] text-zinc-600 outline-none
              focus:border-teal-500"
          >

            <option value="All">All Priorities</option>

            {priorities.map((priority) => (

              <option key={priority} value={priority}>
                {priority}
              </option>

            ))}

          </select>

          {!loading && !error && (

            <span className="px-2 text-[11px]
              text-zinc-500">

              {filteredTickets.length} of {pageTickets.length}

            </span>

          )}

        </div>

        {/* Loading */}

        {loading ? (

          <div className="flex items-center
            justify-center gap-2 py-12 text-[13px]
            text-zinc-500">

            <LoaderCircle
              size={19}
              className="animate-spin text-teal-600"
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
              type="button"
              onClick={fetchTickets}
              className="text-[12px] font-medium
                text-teal-700 hover:underline"
            >
              Try again
            </button>

          </div>

        ) : filteredTickets.length === 0 ? (

          <div className="flex flex-col items-center
            gap-2 px-4 py-12 text-center">

            <div className="flex h-11 w-11
              items-center justify-center rounded-lg
              bg-teal-50 text-teal-700">

              <ClipboardList size={23} />

            </div>

            <h3 className="text-[14px]
              font-medium text-zinc-800">

              {pageTickets.length === 0
                ? config.emptyTitle
                : "No matching tickets"}

            </h3>

            <p className="text-[12px] text-zinc-500">

              {pageTickets.length === 0
                ? config.emptyDescription
                : "Try changing your search or priority filter."}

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
                    "Status",
                    status === "Resolved"
                      ? "Resolved On"
                      : "Assigned On",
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

                  const starting =
                    startingTicket === ticket._id;

                  return (
                    <Fragment key={ticket._id}>

                      <tr className={
                        expanded
                          ? "bg-teal-50/50"
                          : "hover:bg-zinc-50"
                      }>

                        <td
                          title={ticket.ticketId}
                          className="px-3 py-3 text-[11px]
                            font-medium text-[#0F766E]"
                        >

                          {ticket.ticketId?.length > 14
                            ? `${ticket.ticketId.slice(0, 14)}...`
                            : ticket.ticketId}

                        </td>

                        <td
                          title={ticket.summary}
                          className="max-w-[200px] truncate
                            px-3 py-3 font-medium
                            text-zinc-800"
                        >

                          {ticket.summary}

                        </td>

                        <td className="px-3 py-3
                          text-zinc-600">

                          {ticket.createdBy?.name || "—"}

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

                          {formatDate(
                            status === "Resolved"
                              ? ticket.resolvedAt
                              : ticket.assignedAt
                          )}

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
                              font-medium text-[#0F766E]
                              hover:bg-teal-50"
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

                      {/* Expanded ticket information */}

                      {expanded && (

                        <tr>

                          <td
                            colSpan={8}
                            className="whitespace-normal
                              bg-zinc-50 p-4"
                          >

                            <div className="space-y-4">

                              <DetailItem
                                label="Full Ticket ID"
                                value={ticket.ticketId}
                              />

                              {/* Report and description */}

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

                              {/* Employee information */}

                              <section className="rounded-lg
                                border border-zinc-200
                                bg-white p-3">

                                <div className="mb-3 flex
                                  items-center gap-2">

                                  <UserRound
                                    size={16}
                                    className="text-[#0F766E]"
                                  />

                                  <h3 className="text-[13px]
                                    font-semibold text-zinc-800">

                                    Employee Information

                                  </h3>

                                </div>

                                <div className="grid
                                  grid-cols-2 gap-3
                                  lg:grid-cols-4">

                                  <DetailItem
                                    label="Employee Name"
                                    value={ticket.createdBy?.name}
                                  />

                                  <DetailItem
                                    label="Employee ID"
                                    value={ticket.createdBy?.employeeId}
                                  />

                                  <DetailItem
                                    label="Email Address"
                                    value={ticket.createdBy?.email}
                                  />

                                  <DetailItem
                                    label="Department"
                                    value={ticket.createdBy?.department}
                                  />

                                </div>

                              </section>

                              {/* Workstation location */}

                              <WorkstationDetails
                                workstation={ticket.workstation}
                                accent="#0F766E"
                              />

                              {/* Ticket metadata */}

                              <div className="grid grid-cols-2
                                gap-3 rounded-lg border
                                border-zinc-200 bg-white p-3
                                lg:grid-cols-4">

                                <DetailItem
                                  label="Impact"
                                  value={ticket.impact}
                                />

                                <DetailItem
                                  label="Urgency"
                                  value={ticket.urgency}
                                />

                                <DetailItem
                                  label="Created On"
                                  value={formatDate(ticket.createdAt)}
                                />

                                <DetailItem
                                  label="Assigned On"
                                  value={formatDate(ticket.assignedAt)}
                                />

                                <DetailItem
                                  label="Last Updated"
                                  value={formatDate(ticket.updatedAt)}
                                />

                              </div>

                              {/* Start working */}

                              {ticket.status === "Assigned" && (

                                <div className="flex
                                  justify-end">

                                  <button
                                    type="button"
                                    disabled={Boolean(startingTicket)}
                                    onClick={() =>
                                      handleStart(ticket)
                                    }
                                    className="inline-flex h-9
                                      items-center justify-center
                                      gap-2 rounded-md bg-[#0F766E]
                                      px-4 text-[12px] font-medium
                                      text-white hover:bg-[#115E59]
                                      disabled:opacity-50"
                                  >

                                    {starting ? (

                                      <LoaderCircle
                                        size={15}
                                        className="animate-spin"
                                      />

                                    ) : (

                                      <Play size={15} />

                                    )}

                                    {starting
                                      ? "Starting..."
                                      : "Start Working"}

                                  </button>

                                </div>

                              )}

                              {/* Resolve ticket */}

                              {ticket.status === "In Progress" && (

                                <ResolutionForm
                                  key={ticket._id}
                                  ticket={ticket}
                                  onResolved={handleResolved}
                                />

                              )}

                              {/* Completed ticket resolution */}

                              {ticket.status === "Resolved" && (

                                <section className="rounded-lg
                                  border border-green-200
                                  bg-green-50 p-3">

                                  <h3 className="mb-3 flex
                                    items-center gap-2 text-[13px]
                                    font-semibold text-green-800">

                                    <CircleCheck size={17} />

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
                                    leading-relaxed text-green-800">

                                    {ticket.resolution ||
                                      "No resolution details available."}

                                  </p>

                                  <p className="mt-3 text-[11px]
                                    text-green-700">

                                    Resolved on:{" "}
                                    {formatDate(ticket.resolvedAt)}

                                  </p>

                                </section>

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

export default TechnicianTickets;