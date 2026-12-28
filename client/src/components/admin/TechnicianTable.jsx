import {
  Pencil,
  UserCheck,
  UserX,
  LoaderCircle,
  UsersRound
} from "lucide-react";

import Avatar from "../common/Avatar";

const TechnicianTable = ({
  technicians = [],
  loading,
  onEdit,
  onToggleStatus,
  statusUpdating
}) => {

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        })
      : "—";

  return (
    <div className="overflow-x-auto">

      <table className="w-full whitespace-nowrap
        text-left text-[12px]">

        <thead className="border-b border-zinc-200
          bg-[#FAFAFA] text-[11px] text-zinc-500">

          <tr>
            {[
              "Technician",
              "Expertise",
              "Status",
              "Created Date",
              "Actions"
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
              <td colSpan={5} className="py-12">

                <div className="flex items-center
                  justify-center gap-2
                  text-[13px] text-zinc-500">

                  <LoaderCircle
                    size={18}
                    className="animate-spin text-indigo-600"
                  />

                  Loading technicians...

                </div>

              </td>
            </tr>

          ) : technicians.length === 0 ? (

            <tr>
              <td colSpan={5} className="py-12">

                <div className="flex flex-col items-center gap-2">

                  <div className="flex h-11 w-11
                    items-center justify-center
                    rounded-lg bg-indigo-50
                    text-indigo-600">
                    <UsersRound size={23} />
                  </div>

                  <p className="text-[13px]
                    font-medium text-zinc-700">
                    No technicians found
                  </p>

                  <p className="text-[12px] text-zinc-500">
                    Add a technician or change your filters.
                  </p>

                </div>

              </td>
            </tr>

          ) : (

            technicians.map((technician) => {

              const updating =
                statusUpdating === technician._id;

              return (
                <tr
                  key={technician._id}
                  className="hover:bg-zinc-50"
                >

                  {/* Technician details */}

                  <td className="px-4 py-3">

                    <div className="flex items-center gap-3">

                      <Avatar
                        user={technician}
                        size={34}
                        color="#4338CA"
                        background="#EEF2FF"
                      />

                      <div>

                        <p className="text-[13px]
                          font-medium text-zinc-800">
                          {technician.name}
                        </p>

                        <p className="mt-0.5 text-[11px]
                          text-zinc-500">
                          {technician.email}
                        </p>

                      </div>

                    </div>

                  </td>

                  {/* Expertise */}

                  <td className="px-4 py-3">

                    <div className="flex max-w-[320px]
                      flex-wrap gap-1.5">

                      {technician.expertise?.length > 0 ? (

                        technician.expertise.map((category) => (

                          <span
                            key={category}
                            className="rounded-md bg-indigo-50
                              px-2 py-1 text-[10px]
                              font-medium text-indigo-700"
                          >
                            {category}
                          </span>

                        ))

                      ) : (

                        <span className="text-zinc-400">
                          No expertise
                        </span>

                      )}

                    </div>

                  </td>

                  {/* Status */}

                  <td className="px-4 py-3">

                    <span className={`inline-flex
                      items-center gap-1.5 rounded-md
                      px-2 py-1 text-[11px] font-medium
                      ${technician.isActive
                        ? "bg-green-50 text-green-700"
                        : "bg-zinc-100 text-zinc-500"
                      }`}>

                      <span className={`h-1.5 w-1.5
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

                  <td className="px-4 py-3 text-zinc-500">
                    {formatDate(technician.createdAt)}
                  </td>

                  {/* Actions */}

                  <td className="px-4 py-3">

                    <div className="flex items-center gap-2">

                      <button
                        type="button"
                        title="Edit technician"
                        aria-label={`Edit ${technician.name}`}
                        onClick={() => onEdit(technician)}
                        disabled={updating}
                        className="flex h-8 w-8 items-center
                          justify-center rounded-md border
                          border-zinc-200 bg-white
                          text-indigo-600 hover:bg-indigo-50
                          disabled:opacity-50"
                      >
                        <Pencil size={14} />
                      </button>

                      <button
                        type="button"
                        title={
                          technician.isActive
                            ? "Deactivate technician"
                            : "Activate technician"
                        }
                        aria-label={`${technician.isActive
                          ? "Deactivate"
                          : "Activate"} ${technician.name}`}
                        disabled={updating}
                        onClick={() => onToggleStatus(technician)}
                        className={`inline-flex h-8 items-center
                          gap-1.5 rounded-md border px-2.5
                          text-[11px] font-medium
                          disabled:opacity-50
                          ${technician.isActive
                            ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                            : "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                          }`}
                      >

                        {updating ? (

                          <LoaderCircle
                            size={14}
                            className="animate-spin"
                          />

                        ) : technician.isActive ? (

                          <UserX size={14} />

                        ) : (

                          <UserCheck size={14} />

                        )}

                        {technician.isActive
                          ? "Deactivate"
                          : "Activate"}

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