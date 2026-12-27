
import {
    useState,
    useEffect,
    useCallback
} from "react";

import {
    UsersRound,
    UserRoundCheck,
    UserRoundX,
    UserRoundPlus,
    Search,
    RefreshCw,
    AlertCircle
} from "lucide-react";

import StatCard from "../../components/common/StatCard";

import TechnicianForm from
    "../../components/admin/TechnicianForm";

import TechnicianTable from
    "../../components/admin/TechnicianTable";

import {
    getTechnicians,
    createTechnician,
    updateTechnician,
    updateTechnicianStatus
} from "../../api/technicianApi";

import notify from "../../utils/notify";

const Technicians = () => {

    const [technicians, setTechnicians] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [showForm, setShowForm] = useState(false);

    const [editingTechnician, setEditingTechnician] =
        useState(null);

    const [saving, setSaving] = useState(false);

    const [statusUpdating, setStatusUpdating] =
        useState(null);

    // Load technicians from MongoDB

    const fetchTechnicians = useCallback(async () => {

        try {

            setLoading(true);
            setLoadError("");

            const response = await getTechnicians();

            const records = Array.isArray(response)
                ? response
                : response.technicians ??
                  response.data?.technicians ??
                  response.data;

            if (!Array.isArray(records)) {

                throw new Error(
                    "Unexpected technician API response."
                );

            }

            setTechnicians(records);

        } catch (error) {

            const message =
                error.response?.data?.message ||
                error.message ||
                "Unable to load technicians.";

            setLoadError(message);

            notify.error(
                "Loading failed",
                message,
                { id: "technicians-load-error" }
            );

        } finally {

            setLoading(false);

        }

    }, []);

    useEffect(() => {

        fetchTechnicians();

    }, [fetchTechnicians]);

    // Open add technician form

    const handleAdd = () => {

        setEditingTechnician(null);
        setShowForm(true);

    };

    // Open edit technician form

    const handleEdit = (technician) => {

        setEditingTechnician(technician);
        setShowForm(true);

    };

    // Close form

    const handleCloseForm = () => {

        if (saving) return;

        setShowForm(false);
        setEditingTechnician(null);

    };

    // Create or update technician

    const handleSave = async (formData) => {

        if (saving) return;

        setSaving(true);

        try {

            if (editingTechnician) {

                const id =
                    editingTechnician._id ||
                    editingTechnician.id;

                await updateTechnician(id, formData);

            } else {

                await createTechnician(formData);

            }

            const wasEditing = Boolean(editingTechnician);

            setShowForm(false);
            setEditingTechnician(null);

            notify.success(

                wasEditing
                    ? "Technician updated"
                    : "Technician added",

                wasEditing
                    ? "Details updated successfully."
                    : "Account created successfully."

            );

            await fetchTechnicians();

        } catch (error) {

            notify.error(

                editingTechnician
                    ? "Update failed"
                    : "Creation failed",

                error.response?.data?.message ||
                "Please try again."

            );

        } finally {

            setSaving(false);

        }

    };

    // Activate or deactivate technician

    const handleToggleStatus = async (technician) => {

        if (statusUpdating) return;

        const id = technician._id || technician.id;

        const nextStatus = !technician.isActive;

        const confirmed = window.confirm(

            nextStatus

                ? `Activate ${technician.name}'s account?`

                : `Deactivate ${technician.name}'s account? They will no longer be able to sign in.`

        );

        if (!confirmed) return;

        setStatusUpdating(id);

        try {

            await updateTechnicianStatus(id, nextStatus);

            // Update local data after API success

            setTechnicians((previous) =>

                previous.map((item) =>

                    (item._id || item.id) === id

                        ? {
                            ...item,
                            isActive: nextStatus
                        }

                        : item

                )

            );

            notify.success(

                nextStatus
                    ? "Technician activated"
                    : "Technician deactivated",

                `${technician.name}'s account status has been updated.`

            );

        } catch (error) {

            notify.error(
                "Status update failed",
                error.response?.data?.message ||
                "Unable to update account status."
            );

        } finally {

            setStatusUpdating(null);

        }

    };

    // Search and status filter

    const filteredTechnicians = technicians.filter(
        (technician) => {

            const searchTerm = search.trim().toLowerCase();

            const matchesSearch =

                technician.name
                    ?.toLowerCase()
                    .includes(searchTerm) ||

                technician.email
                    ?.toLowerCase()
                    .includes(searchTerm) ||

                technician.expertise?.some(
                    (category) =>
                        category.toLowerCase()
                            .includes(searchTerm)
                );

            const matchesStatus =

                statusFilter === "all" ||

                (statusFilter === "active" &&
                    technician.isActive) ||

                (statusFilter === "inactive" &&
                    !technician.isActive);

            return matchesSearch && matchesStatus;

        }
    );

    // Statistics

    const totalTechnicians = technicians.length;

    const activeTechnicians = technicians.filter(
        (technician) => technician.isActive
    ).length;

    const inactiveTechnicians =
        totalTechnicians - activeTechnicians;

    const statistics = [

        {
            title: "Total Technicians",
            value: totalTechnicians,
            icon: UsersRound,
            color: "#4338CA",
            background: "#EEF2FF",
            description: "All registered technicians"
        },

        {
            title: "Active Technicians",
            value: activeTechnicians,
            icon: UserRoundCheck,
            color: "#15803D",
            background: "#F0FDF4",
            description: "Enabled technician accounts"
        },

        {
            title: "Inactive Technicians",
            value: inactiveTechnicians,
            icon: UserRoundX,
            color: "#71717A",
            background: "#F4F4F5",
            description: "Disabled technician accounts"
        }

    ];

    return (

        <div className="space-y-7">

            {/* Page heading */}

            <div className="flex flex-wrap
                items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl
                        font-semibold tracking-tight
                        text-zinc-900">

                        Technician Management

                    </h1>

                    <p className="mt-2 text-sm
                        text-zinc-500">

                        Manage technician accounts
                        and areas of expertise.

                    </p>

                </div>

                <button
                    type="button"
                    onClick={handleAdd}
                    disabled={Boolean(statusUpdating)}
                    className="inline-flex items-center
                        justify-center gap-2
                        rounded-lg bg-[#4338CA]
                        px-4 py-3 text-sm
                        font-medium text-white
                        transition-colors
                        hover:bg-[#3730A3]
                        disabled:opacity-50"
                >

                    <UserRoundPlus size={19} />

                    Add Technician

                </button>

            </div>

            {/* Statistics */}

            <div className="grid grid-cols-1
                gap-5 md:grid-cols-3">

                {statistics.map((stat) => (

                    <StatCard
                        key={stat.title}
                        {...stat}
                        value={
                            loading || loadError
                                ? "—"
                                : stat.value
                        }
                    />

                ))}

            </div>

            {/* Technician list */}

            <section className="overflow-hidden
                rounded-xl border border-zinc-200
                bg-white">

                {/* Search and filters */}

                <div className="flex flex-wrap
                    items-center justify-between
                    gap-4 p-5">

                    <div className="relative
                        w-full sm:max-w-[340px]">

                        <Search
                            size={18}
                            className="absolute left-3.5
                                top-1/2 -translate-y-1/2
                                text-zinc-400"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            aria-label="Search technicians"
                            placeholder="Search technicians..."
                            className="h-10 w-full
                                rounded-lg border
                                border-zinc-200
                                bg-white pl-10 pr-4
                                text-sm text-zinc-700
                                outline-none
                                placeholder:text-zinc-400
                                focus:border-indigo-500
                                focus:ring-2
                                focus:ring-indigo-100"
                        />

                    </div>

                    <div className="flex
                        items-center gap-3">

                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                            aria-label="Filter by account status"
                            className="h-10 rounded-lg
                                border border-zinc-200
                                bg-white px-3
                                text-sm text-zinc-700
                                outline-none
                                focus:border-indigo-500"
                        >

                            <option value="all">
                                All statuses
                            </option>

                            <option value="active">
                                Active
                            </option>

                            <option value="inactive">
                                Inactive
                            </option>

                        </select>

                        <button
                            type="button"
                            onClick={fetchTechnicians}
                            disabled={
                                loading ||
                                saving ||
                                Boolean(statusUpdating)
                            }
                            title="Refresh technicians"
                            aria-label="Refresh technicians"
                            className="flex h-10 w-10
                                items-center justify-center
                                rounded-lg border
                                border-zinc-200
                                text-zinc-500
                                hover:bg-indigo-50
                                hover:text-indigo-600
                                disabled:opacity-50"
                        >

                            <RefreshCw
                                size={17}
                                className={
                                    loading
                                        ? "animate-spin"
                                        : ""
                                }
                            />

                        </button>

                    </div>

                </div>

                {/* Error or table */}

                {loadError ? (

                    <div className="flex flex-col
                        items-center justify-center
                        gap-3 border-t border-zinc-200
                        px-6 py-16 text-center">

                        <AlertCircle
                            size={30}
                            className="text-red-500"
                        />

                        <p className="font-medium
                            text-zinc-800">

                            Unable to load technicians

                        </p>

                        <p className="text-sm
                            text-zinc-500">

                            {loadError}

                        </p>

                        <button
                            onClick={fetchTechnicians}
                            className="rounded-lg
                                bg-indigo-50 px-4 py-2
                                text-sm font-medium
                                text-indigo-700
                                hover:bg-indigo-100"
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

                {/* Table footer */}

                <div className="border-t
                    border-zinc-200 px-6 py-4">

                    <p className="text-xs text-zinc-500">

                        {loading || loadError

                            ? "Technician list"

                            : `Showing ${filteredTechnicians.length} of ${totalTechnicians} technicians`

                        }

                    </p>

                </div>

            </section>

            {/* Add / Edit modal */}

            {showForm && (

                <TechnicianForm
                    technician={editingTechnician}
                    onClose={handleCloseForm}
                    onSubmit={handleSave}
                    saving={saving}
                />

            )}

        </div>

    );

};

export default Technicians;
