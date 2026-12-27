
import {
    Pencil,
    UserRoundCheck,
    UserRoundX,
    UsersRound,
    LoaderCircle
} from "lucide-react";

import Avatar from "../common/Avatar";

const TechnicianTable = ({
    technicians,
    loading,
    onEdit,
    onToggleStatus,
    statusUpdating
}) => {

    return (

        <div className="overflow-x-auto">

            <table className="w-full
                whitespace-nowrap text-left text-sm">

                <thead className="border-y
                    border-zinc-200 bg-zinc-50
                    text-xs font-medium text-zinc-500">

                    <tr>

                        <th className="px-6 py-4">
                            Technician
                        </th>

                        <th className="px-6 py-4">
                            Expertise
                        </th>

                        <th className="px-6 py-4">
                            Status
                        </th>

                        <th className="px-6 py-4">
                            Date Added
                        </th>

                        <th className="px-6 py-4 text-right">
                            Actions
                        </th>

                    </tr>

                </thead>

                <tbody className="divide-y divide-zinc-100">

                    {loading ? (

                        <tr>

                            <td
                                colSpan={5}
                                className="px-6 py-16"
                            >

                                <div className="flex
                                    items-center justify-center
                                    gap-3 text-zinc-500">

                                    <LoaderCircle
                                        size={22}
                                        className="animate-spin
                                            text-indigo-600"
                                    />

                                    Loading technicians...

                                </div>

                            </td>

                        </tr>

                    ) : technicians.length === 0 ? (

                        <tr>

                            <td
                                colSpan={5}
                                className="px-6 py-16"
                            >

                                <div className="flex flex-col
                                    items-center justify-center
                                    gap-3">

                                    <div className="flex h-14 w-14
                                        items-center justify-center
                                        rounded-xl bg-indigo-50
                                        text-indigo-600">

                                        <UsersRound size={27} />

                                    </div>

                                    <p className="font-medium
                                        text-zinc-700">

                                        No technicians found

                                    </p>

                                    <p className="text-xs
                                        text-zinc-500">

                                        Add a technician or
                                        change your search filters.

                                    </p>

                                </div>

                            </td>

                        </tr>

                    ) : (

                        technicians.map((technician) => {

                            const id =
                                technician._id || technician.id;

                            const updating =
                                statusUpdating === id;

                            return (

                                <tr
                                    key={id}
                                    className="transition-colors
                                        hover:bg-zinc-50/70"
                                >

                                    {/* Technician identity */}

                                    <td className="px-6 py-5">

                                        <div className="flex
                                            items-center gap-3">

                                            <Avatar
                                                user={technician}
                                                size={40}
                                                color="#4338CA"
                                                background="#EEF2FF"
                                            />

                                            <div>

                                                <p className="font-medium
                                                    text-zinc-900">

                                                    {technician.name}

                                                </p>

                                                <p className="mt-1
                                                    text-xs text-zinc-500">

                                                    {technician.email}

                                                </p>

                                            </div>

                                        </div>

                                    </td>

                                    {/* Expertise */}

                                    <td className="px-6 py-5">

                                        <div className="flex
                                            min-w-[180px]
                                            max-w-[280px]
                                            flex-wrap gap-1.5">

                                            {technician.expertise?.map(
                                                (category) => (

                                                    <span
                                                        key={category}
                                                        className="rounded-md
                                                            bg-zinc-100
                                                            px-2.5 py-1
                                                            text-xs
                                                            font-medium
                                                            text-zinc-600"
                                                    >

                                                        {category}

                                                    </span>

                                                )
                                            )}

                                            {!technician.expertise?.length && (

                                                <span className="text-xs
                                                    text-zinc-400">

                                                    Not configured

                                                </span>

                                            )}

                                        </div>

                                    </td>

                                    {/* Status */}

                                    <td className="px-6 py-5">

                                        <span
                                            className={`inline-flex
                                                items-center gap-1.5
                                                rounded-full px-2.5
                                                py-1 text-xs font-medium
                                                ${technician.isActive
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-zinc-100 text-zinc-600"
                                                }`}
                                        >

                                            <span
                                                className={`h-1.5 w-1.5
                                                    rounded-full
                                                    ${technician.isActive
                                                        ? "bg-green-500"
                                                        : "bg-zinc-400"
                                                    }`}
                                            />

                                            {technician.isActive
                                                ? "Active"
                                                : "Inactive"}

                                        </span>

                                    </td>

                                    {/* Created date */}

                                    <td className="px-6 py-5
                                        text-xs text-zinc-500">

                                        {technician.createdAt

                                            ? new Date(
                                                technician.createdAt
                                            ).toLocaleDateString(
                                                "en-IN",
                                                {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric"
                                                }
                                            )

                                            : "—"

                                        }

                                    </td>

                                    {/* Actions */}

                                    <td className="px-6 py-5">

                                        <div className="flex
                                            justify-end gap-2">

                                            <button
                                                type="button"
                                                title="Edit technician"
                                                aria-label={`Edit ${technician.name}`}
                                                disabled={Boolean(statusUpdating)}
                                                onClick={() =>
                                                    onEdit(technician)
                                                }
                                                className="rounded-lg
                                                    border border-zinc-200
                                                    p-2 text-zinc-500
                                                    hover:border-indigo-200
                                                    hover:bg-indigo-50
                                                    hover:text-indigo-600
                                                    disabled:opacity-50"
                                            >

                                                <Pencil size={16} />

                                            </button>

                                            <button
                                                type="button"
                                                title={
                                                    technician.isActive
                                                        ? "Deactivate technician"
                                                        : "Activate technician"
                                                }
                                                aria-label={
                                                    technician.isActive
                                                        ? `Deactivate ${technician.name}`
                                                        : `Activate ${technician.name}`
                                                }
                                                disabled={Boolean(statusUpdating)}
                                                onClick={() =>
                                                    onToggleStatus(
                                                        technician
                                                    )
                                                }
                                                className={`rounded-lg
                                                    border border-zinc-200
                                                    p-2 transition-colors
                                                    disabled:opacity-50
                                                    ${technician.isActive
                                                        ? "text-red-500 hover:border-red-200 hover:bg-red-50"
                                                        : "text-green-600 hover:border-green-200 hover:bg-green-50"
                                                    }`}
                                            >

                                                {updating ? (

                                                    <LoaderCircle
                                                        size={16}
                                                        className="animate-spin"
                                                    />

                                                ) : technician.isActive ? (

                                                    <UserRoundX size={16} />

                                                ) : (

                                                    <UserRoundCheck size={16} />

                                                )}

                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            );

                        })

                    )}

                </tbody>

            </table>

        </div>

    );

};

export default TechnicianTable;
