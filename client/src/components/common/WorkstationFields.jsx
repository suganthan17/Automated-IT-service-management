export const emptyWorkstation = {
  building: "",
  floor: "",
  deskNumber: "",
  systemId: "",
  additionalDetails: ""
};

const fields = [
  {
    name: "building",
    label: "Building / Block",
    placeholder: "Block A",
    maxLength: 100,
    mandatory: true
  },
  {
    name: "floor",
    label: "Floor",
    placeholder: "2nd Floor",
    maxLength: 50,
    mandatory: true
  },
  {
    name: "deskNumber",
    label: "Desk Number",
    placeholder: "D-204",
    maxLength: 50,
    mandatory: true
  },
  {
    name: "systemId",
    label: "System / Asset ID",
    placeholder: "SYS-1045",
    maxLength: 100,
    mandatory: false
  }
];

const inputStyle = `
  h-10 w-full rounded-md border border-zinc-200
  bg-white px-3 text-[13px] text-zinc-800
  outline-none placeholder:text-zinc-400
  focus:border-sky-500 focus:ring-2
  focus:ring-sky-100 disabled:bg-zinc-50
`;

const WorkstationFields = ({
  value = {},
  onChange,
  disabled = false,
  required = true
}) => {

  const handleChange = (e) => {
    const { name, value: fieldValue } = e.target;

    onChange({
      ...value,
      [name]: fieldValue
    });
  };

  return (
    <fieldset disabled={disabled} className="space-y-3">

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        {fields.map((field) => (

          <label key={field.name} className="block">

            <span className="mb-1.5 block text-[12px]
              font-medium text-zinc-700">

              {field.label}

              {required && field.mandatory ? (

                <span className="ml-1 text-red-500">
                  *
                </span>

              ) : (

                <span className="ml-1 text-[11px]
                  font-normal text-zinc-400">

                  (Optional)

                </span>

              )}

            </span>

            <input
              name={field.name}
              value={value[field.name] || ""}
              onChange={handleChange}
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              required={required && field.mandatory}
              className={inputStyle}
            />

            {field.name === "systemId" && (

              <p className="mt-1 text-[11px] text-zinc-400">
                Leave empty if using a personal device.
              </p>

            )}

          </label>

        ))}

      </div>

      {/* Additional location details */}

      <label className="block">

        <span className="mb-1.5 block text-[12px]
          font-medium text-zinc-700">

          Additional Location Details

          <span className="ml-1 text-[11px]
            font-normal text-zinc-400">
            (Optional)
          </span>

        </span>

        <textarea
          name="additionalDetails"
          value={value.additionalDetails || ""}
          onChange={handleChange}
          rows={2}
          maxLength={500}
          placeholder="Near the conference room, printer area..."
          className={`${inputStyle} h-auto resize-y py-2.5`}
        />

      </label>

      {required && (

        <p className="text-[11px] text-zinc-500">

          Fields marked with * are required.

        </p>

      )}

    </fieldset>
  );
};

export default WorkstationFields;