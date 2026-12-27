
import { useEffect, useRef, useState } from "react";

import {
    X,
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    LoaderCircle,
    Check
} from "lucide-react";

import { TICKET_CATEGORIES } from
    "../../constants/ticketCategories";

import notify from "../../utils/notify";

const TechnicianForm = ({
    technician,
    onClose,
    onSubmit,
    saving
}) => {

    const isEditing = Boolean(technician);
    const dialogRef = useRef(null);

    const [showPassword, setShowPassword] = useState(false);

    const [form, setForm] = useState({
        name: technician?.name || "",
        email: technician?.email || "",
        password: "",
        expertise: technician?.expertise || []
    });

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        return () => {
            dialog.close();
        };
    }, []);

    const handleChange = (e) => {
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const toggleExpertise = (category) => {

        setForm((previous) => ({
            ...previous,

            expertise: previous.expertise.includes(category)

                ? previous.expertise.filter(
                    (item) => item !== category
                )

                : [...previous.expertise, category]
        }));

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (saving) return;

        if (!form.name.trim() || !form.email.trim()) {

            notify.warning(
                "Missing information",
                "Please complete all required fields."
            );

            return;

        }

        if (!isEditing && form.password.length < 8) {

            notify.warning(
                "Invalid password",
                "Password must contain at least 8 characters."
            );

            return;

        }

        if (!isEditing &&
            new TextEncoder().encode(form.password).length > 72) {

            notify.warning(
                "Invalid password",
                "Password must not exceed 72 bytes."
            );

            return;

        }

        if (form.expertise.length === 0) {

            notify.warning(
                "Expertise required",
                "Select at least one area of expertise."
            );

            return;

        }

        const payload = {
            name: form.name.trim(),
            expertise: form.expertise
        };

        if (!isEditing) {

            payload.email = form.email.trim().toLowerCase();
            payload.password = form.password;

        }

        await onSubmit(payload);

    };

    const inputStyle = `
        h-11 w-full rounded-lg
        border border-zinc-200 bg-white
        pl-11 pr-4 text-sm text-zinc-800
        outline-none transition
        placeholder:text-zinc-400
        focus:border-indigo-500
        focus:ring-2 focus:ring-indigo-100
        disabled:bg-zinc-50
        disabled:text-zinc-500
    `;

    return (

        <dialog
            ref={dialogRef}
            aria-labelledby="technician-form-title"
            onCancel={(e) => {
                e.preventDefault();

                if (!saving) onClose();
            }}
            className="fixed inset-0 m-auto
                max-h-[90dvh] w-[calc(100%-2rem)]
                max-w-[560px] overflow-y-auto
                rounded-2xl border-0 bg-white
                p-0 shadow-2xl backdrop:bg-black/40"
        >

            {/* Modal header */}

            <div className="flex items-start
                justify-between border-b
                border-zinc-200 px-6 py-5">

                <div>

                    <h2
                        id="technician-form-title"
                        className="text-xl font-semibold
                            text-zinc-900"
                    >

                        {isEditing
                            ? "Edit Technician"
                            : "Add Technician"}

                    </h2>

                    <p className="mt-1 text-sm
                        text-zinc-500">

                        {isEditing
                            ? "Update technician details and expertise."
                            : "Create a new technician account."}

                    </p>

                </div>

                <button
                    type="button"
                    onClick={onClose}
                    disabled={saving}
                    aria-label="Close form"
                    className="rounded-lg p-2
                        text-zinc-500 hover:bg-zinc-100"
                >

                    <X size={20} />

                </button>

            </div>

            <form onSubmit={handleSubmit}>

                <fieldset
                    disabled={saving}
                    className="space-y-5 px-6 py-6"
                >

                    {/* Full name */}

                    <div>

                        <label
                            htmlFor="technician-name"
                            className="mb-2 block text-sm
                                font-medium text-zinc-700"
                        >

                            Full name

                            <span className="ml-1 text-red-500">
                                *
                            </span>

                        </label>

                        <div className="relative">

                            <UserRound
                                size={18}
                                className="absolute left-4
                                    top-1/2 -translate-y-1/2
                                    text-zinc-400"
                            />

                            <input
                                id="technician-name"
                                name="name"
                                type="text"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter full name"
                                autoComplete="name"
                                required
                                className={inputStyle}
                            />

                        </div>

                    </div>

                    {/* Email */}

                    <div>

                        <label
                            htmlFor="technician-email"
                            className="mb-2 block text-sm
                                font-medium text-zinc-700"
                        >

                            Email address

                            <span className="ml-1 text-red-500">
                                *
                            </span>

                        </label>

                        <div className="relative">

                            <Mail
                                size={18}
                                className="absolute left-4
                                    top-1/2 -translate-y-1/2
                                    text-zinc-400"
                            />

                            <input
                                id="technician-email"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Enter email address"
                                required
                                disabled={isEditing}
                                className={inputStyle}
                            />

                        </div>

                        {isEditing && (

                            <p className="mt-1.5 text-xs
                                text-zinc-500">

                                Email cannot be changed here.

                            </p>

                        )}

                    </div>

                    {/* Password — creation only */}

                    {!isEditing && (

                        <div>

                            <label
                                htmlFor="technician-password"
                                className="mb-2 block text-sm
                                    font-medium text-zinc-700"
                            >

                                Password

                                <span className="ml-1 text-red-500">
                                    *
                                </span>

                            </label>

                            <div className="relative">

                                <LockKeyhole
                                    size={18}
                                    className="absolute left-4
                                        top-1/2 -translate-y-1/2
                                        text-zinc-400"
                                />

                                <input
                                    id="technician-password"
                                    name="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Minimum 8 characters"
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    className={`${inputStyle} pr-12`}
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    onClick={() =>
                                        setShowPassword(
                                            (previous) => !previous
                                        )
                                    }
                                    className="absolute inset-y-0
                                        right-0 flex items-center
                                        px-4 text-zinc-400
                                        hover:text-zinc-700"
                                >

                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />}

                                </button>

                            </div>

                            <p className="mt-1.5 text-xs
                                text-zinc-500">

                                The technician will use this
                                password to sign in.

                            </p>

                        </div>

                    )}

                    {/* Areas of expertise */}

                    <div>

                        <h3 className="text-sm font-medium
                            text-zinc-700">

                            Areas of expertise

                            <span className="ml-1 text-red-500">
                                *
                            </span>

                        </h3>

                        <p className="mb-3 mt-1 text-xs
                            text-zinc-500">

                            Select all applicable categories.

                        </p>

                        <div className="grid grid-cols-1
                            gap-2 sm:grid-cols-2">

                            {TICKET_CATEGORIES.map((category) => {

                                const selected =
                                    form.expertise.includes(category);

                                return (

                                    <button
                                        key={category}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() =>
                                            toggleExpertise(category)
                                        }
                                        className={`flex items-center
                                            gap-3 rounded-lg border
                                            px-3 py-3 text-left
                                            text-xs font-medium
                                            transition-colors
                                            ${selected
                                                ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                                                : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                                            }`}
                                    >

                                        <span
                                            className={`flex h-4 w-4
                                                shrink-0 items-center
                                                justify-center
                                                rounded border
                                                ${selected
                                                    ? "border-indigo-600 bg-indigo-600"
                                                    : "border-zinc-300"
                                                }`}
                                        >

                                            {selected && (

                                                <Check
                                                    size={12}
                                                    strokeWidth={3}
                                                    className="text-white"
                                                />

                                            )}

                                        </span>

                                        {category}

                                    </button>

                                );

                            })}

                        </div>

                        <p className="mt-3 text-xs
                            font-medium text-indigo-600">

                            {form.expertise.length} selected

                        </p>

                    </div>

                </fieldset>

                {/* Modal footer */}

                <div className="flex justify-end gap-3
                    border-t border-zinc-200
                    bg-zinc-50 px-6 py-4">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg border
                            border-zinc-200 bg-white
                            px-4 py-2.5 text-sm
                            font-medium text-zinc-700
                            hover:bg-zinc-100"
                    >

                        Cancel

                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center
                            justify-center gap-2
                            rounded-lg bg-[#4338CA]
                            px-5 py-2.5 text-sm
                            font-medium text-white
                            hover:bg-[#3730A3]
                            disabled:cursor-not-allowed
                            disabled:opacity-60"
                    >

                        {saving && (

                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                            />

                        )}

                        {saving

                            ? "Saving..."

                            : isEditing
                                ? "Save Changes"
                                : "Create Technician"

                        }

                    </button>

                </div>

            </form>

        </dialog>

    );

};

export default TechnicianForm;
