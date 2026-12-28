import { useState, useEffect, useCallback } from "react";

import {
  UsersRound,
  UserCheck,
  UserX,
  UserPlus,
  Search,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import {
  getTechnicians,
  createTechnician,
  updateTechnician,
  updateTechnicianStatus
} from "../../api/technicianApi";

import TechnicianForm from "../../components/admin/TechnicianForm";
import TechnicianTable from "../../components/admin/TechnicianTable";

import { TICKET_CATEGORIES } from "../../constants/ticketCategories";

import notify from "../../utils/notify";

const Technicians = () => {

  const [technicians, setTechnicians] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [expertiseFilter, setExpertiseFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [selectedTechnician, setSelectedTechnician] = useState(null);

  const [saving, setSaving] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(null);

  // Fetch technicians

  const fetchTechnicians = useCallback(async () => {

    try {

      setLoading(true);
      setError("");

      const response = await getTechnicians();

      const data =
        response.technicians ||
        response.data ||
        response;

      if (!Array.isArray(data)) {
        throw new Error("Invalid technician response.");
      }

      setTechnicians(data);

    } catch (error) {

      const message =
        error.response?.data?.message ||
        "Unable to load technicians.";

      setError(message);

      notify.error("Loading failed", message);

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {
    fetchTechnicians();
  }, [fetchTechnicians]);

  // Statistics

  const statistics = [
    {
      title: "Total Technicians",
      value: technicians.length,
      icon: UsersRound,
      color: "#4338CA",
      background: "#EEF2FF"
    },
    {
      title: "Active Technicians",
      value: technicians.filter(
        (technician) => technician.isActive
      ).length,
      icon: UserCheck,
      color: "#15803D",
      background: "#F0FDF4"
    },
    {
      title: "Inactive Technicians",
      value: technicians.filter(
        (technician) => !technician.isActive
      ).length,
      icon: UserX,
      color: "#B45309",
      background: "#FFFBEB"
    }
  ];

  // Search and filters

  const filteredTechnicians = technicians.filter(
    (technician) => {

      const query = search.trim().toLowerCase();

      const matchesSearch = [
        technician.name,
        technician.email,
        ...(technician.expertise || [])
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query)
      );

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && technician.isActive) ||
        (statusFilter === "Inactive" && !technician.isActive);

      const matchesExpertise =
        expertiseFilter === "All" ||
        technician.expertise?.includes(expertiseFilter);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesExpertise
      );
    }
  );

  // Open create form

  const handleAdd = () => {
    setSelectedTechnician(null);
    setFormOpen(true);
  };

  // Open edit form

  const handleEdit = (technician) => {
    setSelectedTechnician(technician);
    setFormOpen(true);
  };

  // Close form

  const handleClose = () => {
    if (saving) return;

    setFormOpen(false);
    setSelectedTechnician(null);
  };

  // Create or update technician

  const handleSave = async (data) => {

    if (saving) return;

    try {

      setSaving(true);

      if (selectedTechnician) {

        await updateTechnician(
          selectedTechnician._id,
          data
        );

        notify.success(
          "Technician updated",
          "Technician information has been saved."
        );

      } else {

        await createTechnician(data);

        notify.success(
          "Technician created",
          "New technician account has been created."
        );

      }

      setFormOpen(false);
      setSelectedTechnician(null);

      await fetchTechnicians();

    } finally {

      setSaving(false);

    }

  };

  // Activate or deactivate

  const handleToggleStatus = async (technician) => {

    if (statusUpdating) return;

    const nextStatus = !technician.isActive;

    const message = nextStatus
      ? `Activate ${technician.name}?`
      : `Deactivate ${technician.name}? Existing assigned tickets will not be automatically reassigned.`;

    if (!window.confirm(message)) {
      return;
    }

    try {

      setStatusUpdating(technician._id);

      await updateTechnicianStatus(
        technician._id,
        nextStatus
      );

      notify.success(
        nextStatus
          ? "Technician activated"
          : "Technician deactivated",
        `${technician.name}'s account status has been updated.`
      );

      await fetchTechnicians();

    } catch (error) {

      notify.error(
        "Status update failed",
        error.response?.data?.message ||
          "Unable to update technician status."
      );

    } finally {

      setStatusUpdating(null);

    }

  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setExpertiseFilter("All");
  };

  return (
    <div className="space-y-4">

      {/* Page heading */}

      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <div>

          <h1 className="text-[22px] font-semibold
            tracking-tight text-zinc-900">

            Technicians

          </h1>

          <p className="mt-1 text-[13px] text-zinc-500">

            Manage technician accounts and expertise.

          </p>

        </div>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={fetchTechnicians}
            disabled={loading}
            className="inline-flex h-9 items-center
              gap-1.5 rounded-md border
              border-zinc-200 bg-white px-3
              text-[12px] font-medium text-zinc-600
              hover:bg-zinc-50 disabled:opacity-50"
          >

            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />

            Refresh

          </button>

          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex h-9 items-center
              gap-1.5 rounded-md bg-[#4338CA]
              px-3.5 text-[12px] font-medium
              text-white hover:bg-[#3730A3]"
          >

            <UserPlus size={16} />

            Add Technician

          </button>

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
              className="flex items-center
                justify-between rounded-lg border
                border-zinc-200 bg-white px-4 py-3"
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

      {/* Technician management */}

      <section className="overflow-hidden rounded-lg
        border border-zinc-200 bg-white">

        {/* Search and filters */}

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
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search technicians"
              placeholder="Search name, email or expertise..."
              className="h-9 w-full rounded-md
                border border-zinc-200 pl-9 pr-3
                text-[12px] outline-none
                focus:border-indigo-500
                focus:ring-2 focus:ring-indigo-100"
            />

          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-9 rounded-md border
              border-zinc-200 bg-white px-3
              text-[12px] text-zinc-600 outline-none"
          >

            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>

          </select>

          <select
            value={expertiseFilter}
            onChange={(e) => setExpertiseFilter(e.target.value)}
            aria-label="Filter by expertise"
            className="h-9 rounded-md border
              border-zinc-200 bg-white px-3
              text-[12px] text-zinc-600 outline-none"
          >

            <option value="All">All Expertise</option>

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
            Clear
          </button>

          {!loading && !error && (

            <span className="text-[11px] text-zinc-500">

              {filteredTechnicians.length} of {technicians.length}

            </span>

          )}

        </div>

        {/* Table */}

        {error ? (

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
              type="button"
              onClick={fetchTechnicians}
              className="text-[12px] font-medium
                text-indigo-600 hover:underline"
            >
              Try again
            </button>

          </div>

        ) : (

          <TechnicianTable
            technicians={filteredTechnicians}
            loading={loading}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
            statusUpdating={statusUpdating}
          />

        )}

      </section>

      {/* Add / Edit modal */}

      {formOpen && (

        <TechnicianForm
          technician={selectedTechnician}
          onClose={handleClose}
          onSubmit={handleSave}
          saving={saving}
        />

      )}

    </div>
  );
};

export default Technicians;