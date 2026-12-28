import { MapPin } from "lucide-react";

const WorkstationDetails = ({
  workstation,
  accent = "#0369A1"
}) => {
  const fields = [
    ["Building / Block", workstation?.building],
    ["Floor", workstation?.floor],
    ["Desk Number", workstation?.deskNumber],
    ["System / Asset ID", workstation?.systemId]
  ];

  const hasDetails =
    fields.some(([, value]) => Boolean(value)) ||
    Boolean(workstation?.additionalDetails);

  return (
    <section className="rounded-lg border
      border-zinc-200 bg-white p-3">

      <div className="mb-3 flex items-center gap-2">

        <MapPin
          size={16}
          style={{ color: accent }}
        />

        <h3 className="text-[13px] font-semibold text-zinc-800">
          Workstation Information
        </h3>

      </div>

      {!hasDetails ? (
        <p className="text-[12px] text-zinc-500">
          No workstation information provided.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

            {fields.map(([label, value]) => (
              <div key={label}>

                <p className="text-[11px] text-zinc-500">
                  {label}
                </p>

                <p className="mt-1 break-words text-[12px]
                  font-medium text-zinc-800">

                  {value || "Not provided"}

                </p>

              </div>
            ))}

          </div>

          {workstation?.additionalDetails && (
            <div className="mt-3 border-t border-zinc-100 pt-3">

              <p className="text-[11px] text-zinc-500">
                Additional Location Details
              </p>

              <p className="mt-1 whitespace-pre-wrap
                break-words text-[12px] text-zinc-700">

                {workstation.additionalDetails}

              </p>

            </div>
          )}
        </>
      )}

    </section>
  );
};

export default WorkstationDetails;