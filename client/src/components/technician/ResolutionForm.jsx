import { useState, useRef } from "react";

import {
  Monitor,
  Wrench,
  Layers,
  CircleCheck,
  LoaderCircle,
  MapPin,
} from "lucide-react";

import WorkstationFields, {
  emptyWorkstation,
} from "../common/WorkstationFields";

import { resolveTicket } from "../../api/technicianTicketApi";

import notify from "../../utils/notify";

const methods = [
  {
    value: "Remote",
    label: "Remote Support",
    description: "Resolved through online assistance",
    icon: Monitor,
  },
  {
    value: "On-site",
    label: "On-site Support",
    description: "Resolved at the employee's workstation",
    icon: Wrench,
  },
  {
    value: "Hybrid",
    label: "Hybrid Support",
    description: "Both remote and on-site assistance",
    icon: Layers,
  },
];

const ResolutionForm = ({ ticket, onResolved }) => {
  const [method, setMethod] = useState("");
  const [resolution, setResolution] = useState("");

  const [workstation, setWorkstation] = useState({
    ...emptyWorkstation,
    ...ticket.workstation,
  });

  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const busyRef = useRef(false);

  const requiresLocation = method === "On-site" || method === "Hybrid";

  // Submit ticket resolution

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (busyRef.current || completed) return;

    // Validate resolution method

    if (!method) {
      notify.warning(
        "Select resolution method",
        "Choose how the issue was resolved.",
      );

      return;
    }

    // Validate resolution description

    if (!resolution.trim() || resolution.trim().length > 5000) {
      notify.warning("Resolution required", "Enter valid resolution details.");

      return;
    }

    // Validate mandatory location fields

    if (
      requiresLocation &&
      (!workstation.building?.trim() ||
        !workstation.floor?.trim() ||
        !workstation.deskNumber?.trim())
    ) {
      notify.warning(
        "Location required",
        "Enter building, floor and desk number.",
      );

      return;
    }

    // System ID and additional details are optional

    const confirmedWorkstation = {
      building: workstation.building?.trim() || "",
      floor: workstation.floor?.trim() || "",
      deskNumber: workstation.deskNumber?.trim() || "",
      systemId: workstation.systemId?.trim() || "",
      additionalDetails: workstation.additionalDetails?.trim() || "",
    };

    // Confirm resolution

    if (!window.confirm("Confirm that this issue has been resolved?")) {
      return;
    }

    busyRef.current = true;

    let resolved = false;

    try {
      setSubmitting(true);

      const response = await resolveTicket(ticket._id, {
        resolution: resolution.trim(),
        resolutionMethod: method,

        ...(requiresLocation
          ? {
              workstation: confirmedWorkstation,
            }
          : {}),
      });

      resolved = true;

      setCompleted(true);

      notify.success(
        "Ticket resolved",
        "The resolution has been recorded successfully.",
      );

      await onResolved?.(response.ticket);
    } catch (error) {
      notify.error(
        resolved ? "Refresh failed" : "Resolution failed",

        resolved
          ? "The ticket was resolved. Refresh the page."
          : error.response?.data?.message || "Unable to resolve the ticket.",
      );
    } finally {
      setSubmitting(false);
      busyRef.current = false;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border
        border-zinc-200 bg-white p-4"
    >
      {/* Form heading */}

      <div className="flex items-center gap-2.5">
        <div
          className="flex h-9 w-9 shrink-0
          items-center justify-center rounded-md
          bg-teal-50 text-[#0F766E]"
        >
          <CircleCheck size={19} />
        </div>

        <div>
          <h3
            className="text-[14px] font-semibold
            text-zinc-900"
          >
            Resolve Ticket
          </h3>

          <p
            className="mt-0.5 text-[11px]
            text-zinc-500"
          >
            Record how the issue was resolved.
          </p>
        </div>
      </div>

      <fieldset disabled={submitting || completed} className="space-y-4">
        {/* Resolution method */}

        <div>
          <p
            className="mb-2 text-[12px]
            font-medium text-zinc-700"
          >
            Resolution Method
            <span className="ml-1 text-red-500">*</span>
          </p>

          <div
            className="grid grid-cols-1
            gap-2 sm:grid-cols-3"
          >
            {methods.map((item) => {
              const Icon = item.icon;

              const selected = method === item.value;

              return (
                <label
                  key={item.value}
                  className={`cursor-pointer rounded-md
                    border p-3 transition-colors
                    ${
                      selected
                        ? "border-teal-400 bg-teal-50"
                        : "border-zinc-200 bg-white hover:bg-zinc-50"
                    }`}
                >
                  <div
                    className="flex items-center
                    justify-between gap-2"
                  >
                    <Icon size={19} className="text-[#0F766E]" />

                    <input
                      type="radio"
                      name={`resolutionMethod-${ticket._id}`}
                      value={item.value}
                      checked={selected}
                      onChange={() => setMethod(item.value)}
                      required
                      className="accent-teal-700"
                    />
                  </div>

                  <p
                    className="mt-2 text-[12px]
                    font-semibold text-zinc-800"
                  >
                    {item.label}
                  </p>

                  <p
                    className="mt-1 text-[11px]
                    leading-relaxed text-zinc-500"
                  >
                    {item.description}
                  </p>
                </label>
              );
            })}
          </div>
        </div>

        {/* Workstation location confirmation */}

        {requiresLocation && (
          <section
            className="overflow-hidden rounded-lg
            border border-teal-200 bg-teal-50/30"
          >
            <div
              className="flex flex-wrap items-center
              justify-between gap-3 border-b
              border-teal-100 px-3.5 py-3"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-8 w-8
                  shrink-0 items-center justify-center
                  rounded-md bg-teal-100
                  text-[#0F766E]"
                >
                  <MapPin size={17} />
                </div>

                <div>
                  <h4
                    className="text-[13px]
                    font-semibold text-teal-800"
                  >
                    Confirm Workstation Location
                  </h4>

                  <p
                    className="mt-0.5 text-[11px]
                    text-zinc-500"
                  >
                    Verify where physical assistance was performed.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setWorkstation({
                    ...emptyWorkstation,
                    ...ticket.workstation,
                  })
                }
                className="text-[11px] font-medium
                  text-[#0F766E] hover:underline"
              >
                Use Ticket Location
              </button>
            </div>

            <div className="p-3.5">
              <WorkstationFields
                value={workstation}
                onChange={setWorkstation}
                required={true}
                disabled={submitting || completed}
              />
            </div>
          </section>
        )}

        {/* Resolution description */}

        <label className="block">
          <span
            className="mb-1.5 block
            text-[12px] font-medium text-zinc-700"
          >
            Resolution Details
            <span className="ml-1 text-red-500">*</span>
          </span>

          <textarea
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            rows={4}
            maxLength={5000}
            required
            placeholder="Describe the troubleshooting performed and how the issue was resolved..."
            className="w-full resize-y rounded-md
              border border-zinc-200 bg-white
              px-3 py-2.5 text-[13px]
              text-zinc-800 outline-none
              placeholder:text-zinc-400
              focus:border-teal-500
              focus:ring-2 focus:ring-teal-100
              disabled:bg-zinc-50"
          />

          <span
            className="mt-1 block text-right
            text-[11px] text-zinc-400"
          >
            {resolution.length}/5000
          </span>
        </label>
      </fieldset>

      {/* Submit resolution */}

      <div
        className="flex justify-end
        border-t border-zinc-100 pt-3"
      >
        <button
          type="submit"
          disabled={submitting || completed || !method || !resolution.trim()}
          className="inline-flex h-9 items-center
            justify-center gap-2 rounded-md
            bg-[#0F766E] px-4 text-[12px]
            font-medium text-white
            hover:bg-[#115E59]
            disabled:cursor-not-allowed
            disabled:opacity-50"
        >
          {submitting ? (
            <LoaderCircle size={15} className="animate-spin" />
          ) : (
            <CircleCheck size={15} />
          )}

          {completed
            ? "Resolved"
            : submitting
              ? "Resolving..."
              : "Mark as Resolved"}
        </button>
      </div>
    </form>
  );
};

export default ResolutionForm;
