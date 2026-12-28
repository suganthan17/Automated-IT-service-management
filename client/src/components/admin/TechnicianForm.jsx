import { useState, useEffect, useRef } from "react";

import {
  X,
  UserPlus,
  Pencil,
  Eye,
  EyeOff,
  Check,
  LoaderCircle
} from "lucide-react";

import { TICKET_CATEGORIES } from "../../constants/ticketCategories";

import notify from "../../utils/notify";

const inputStyle = `
  h-10 w-full rounded-md border border-zinc-200
  bg-white px-3 text-[13px] text-zinc-800
  outline-none placeholder:text-zinc-400
  focus:border-indigo-500
  focus:ring-2 focus:ring-indigo-100
  disabled:bg-zinc-50
`;

const labelStyle = `
  mb-1.5 block text-[12px]
  font-medium text-zinc-700
`;

const TechnicianForm = ({
  technician,
  onClose,
  onSubmit,
  saving
}) => {

  const dialogRef = useRef(null);

  const editing = Boolean(technician);

  const [form, setForm] = useState({
    name: technician?.name || "",
    email: technician?.email || "",
    password: "",
    expertise: technician?.expertise || []
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setError("");

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const toggleExpertise = (category) => {

    setError("");

    setForm((previous) => ({
      ...previous,
      expertise: previous.expertise.includes(category)
        ? previous.expertise.filter(
            (item) => item !== category
          )
        : [...previous.expertise, category]
    }));

  };

  const handleClose = () => {
    if (!saving) {
      onClose();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setError("");

    if (!form.name.trim()) {
      setError("Enter the technician's name.");
      return;
    }

    if (!editing && !form.email.trim()) {
      setError("Enter a valid email address.");
      return;
    }

    if (!editing && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      !editing &&
      new TextEncoder().encode(form.password).length > 72
    ) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    if (form.expertise.length === 0) {
      setError("Select at least one area of expertise.");
      return;
    }

    try {

      const payload = editing
        ? {
            name: form.name.trim(),
            expertise: form.expertise
          }
        : {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            password: form.password,
            expertise: form.expertise
          };

      await onSubmit(payload);

    } catch (error) {

      const message =
        error.response?.data?.message ||
        error.message ||
        "Unable to save technician.";

      setError(message);

      notify.error("Unable to save", message);

    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          handleClose();
        }
      }}
      className="fixed inset-0 m-auto
        max-h-[90dvh] w-[calc(100%-24px)]
        max-w-[500px] overflow-y-auto
        rounded-xl border border-zinc-200
        bg-white p-0 shadow-xl
        backdrop:bg-black/40"
    >

      <form onSubmit={handleSubmit}>

        {/* Modal header */}

        <div className="flex items-center
          justify-between gap-3 border-b
          border-zinc-200 px-4 py-3.5">

          <div className="flex items-center gap-3">

            <div className="flex h-9 w-9 items-center
              justify-center rounded-md
              bg-indigo-50 text-indigo-600">

              {editing
                ? <Pencil size={18} />
                : <UserPlus size={18} />}

            </div>

            <div>

              <h2 className="text-[15px]
                font-semibold text-zinc-900">

                {editing
                  ? "Edit Technician"
                  : "Add Technician"}

              </h2>

              <p className="mt-0.5 text-[11px]
                text-zinc-500">

                {editing
                  ? "Update technician information."
                  : "Create a new technician account."}

              </p>

            </div>

          </div>

          <button
            type="button"
            aria-label="Close dialog"
            disabled={saving}
            onClick={handleClose}
            className="flex h-8 w-8 items-center
              justify-center rounded-md
              text-zinc-400 hover:bg-zinc-100
              hover:text-zinc-700 disabled:opacity-50"
          >
            <X size={18} />
          </button>

        </div>

        {/* Form */}

        <fieldset disabled={saving} className="space-y-4 p-4">

          <div>
            <label htmlFor="technician-name" className={labelStyle}>
              Full Name
            </label>

            <input
              id="technician-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter full name"
              autoComplete="name"
              required
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="technician-email" className={labelStyle}>
              Email Address
            </label>

            <input
              id="technician-email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              disabled={editing}
              placeholder="technician@company.com"
              autoComplete="email"
              required
              className={inputStyle}
            />

            {editing && (
              <p className="mt-1 text-[11px] text-zinc-400">
                Email address cannot be changed.
              </p>
            )}
          </div>

          {!editing && (

            <div>
              <label
                htmlFor="technician-password"
                className={labelStyle}
              >
                Password
              </label>

              <div className="relative">

                <input
                  id="technician-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className={`${inputStyle} pr-10`}
                />

                <button
                  type="button"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2
                    -translate-y-1/2 text-zinc-400
                    hover:text-zinc-600"
                >

                  {showPassword
                    ? <EyeOff size={16} />
                    : <Eye size={16} />}

                </button>

              </div>

            </div>

          )}

          {/* Expertise selection */}

          <div>

            <p className={labelStyle}>
              Areas of Expertise
            </p>

            <p className="mb-2.5 text-[11px] text-zinc-500">
              Used for automatic ticket assignment.
            </p>

            <div className="grid grid-cols-2 gap-2">

              {TICKET_CATEGORIES.map((category) => {

                const selected =
                  form.expertise.includes(category);

                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleExpertise(category)}
                    className={`flex min-h-10
                      items-center gap-2 rounded-md
                      border px-2.5 py-2 text-left
                      text-[12px] font-medium
                      transition-colors
                      ${selected
                        ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                        : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                      }`}
                  >

                    <span className={`flex h-4 w-4
                      shrink-0 items-center justify-center
                      rounded border
                      ${selected
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-zinc-300 bg-white"
                      }`}>

                      {selected && <Check size={11} />}

                    </span>

                    {category}

                  </button>
                );
              })}

            </div>

            <p className="mt-2 text-[11px] text-zinc-500">
              {form.expertise.length} selected
            </p>

          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-200
                bg-red-50 p-2.5 text-[12px] text-red-700"
            >
              {error}
            </div>
          )}

        </fieldset>

        {/* Modal footer */}

        <div className="flex justify-end gap-2
          border-t border-zinc-200 bg-zinc-50
          px-4 py-3">

          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="h-9 rounded-md border
              border-zinc-200 bg-white px-4
              text-[12px] font-medium text-zinc-600
              hover:bg-zinc-100 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center
              justify-center gap-2 rounded-md
              bg-[#4338CA] px-4 text-[12px]
              font-medium text-white hover:bg-[#3730A3]
              disabled:opacity-50"
          >

            {saving && (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            )}

            {saving
              ? "Saving..."
              : editing
              ? "Save Changes"
              : "Create Technician"}

          </button>

        </div>

      </form>

    </dialog>
  );
};

export default TechnicianForm;