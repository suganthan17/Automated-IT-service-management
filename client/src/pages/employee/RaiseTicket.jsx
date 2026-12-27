
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Sparkles,
    Bot,
    ArrowRight,
    Send,
    LoaderCircle,
    Pencil,
    RotateCcw,
    ClipboardList,
    Info
} from "lucide-react";

import { generateTicketWithAI } from "../../api/aiApi";
import { createTicket } from "../../api/ticketApi";

import { TICKET_CATEGORIES } from
    "../../constants/ticketCategories";

import notify from "../../utils/notify";

const initialForm = {
    originalIssue: "",
    summary: "",
    description: "",
    category: "",
    impact: "Individual",
    urgency: "Medium"
};

const priorityMatrix = {
    Individual: {
        Low: "Low",
        Medium: "Medium",
        High: "High"
    },
    "Multiple Users": {
        Low: "Medium",
        Medium: "High",
        High: "High"
    },
    Organization: {
        Low: "High",
        Medium: "High",
        High: "Critical"
    }
};

const RaiseTicket = () => {

    const navigate = useNavigate();

    const [form, setForm] = useState(initialForm);

    const [showDetails, setShowDetails] = useState(false);

    const [generating, setGenerating] = useState(false);

    const [submitting, setSubmitting] = useState(false);

    const [generated, setGenerated] = useState(false);

    const busy = generating || submitting;

    const priority =
        priorityMatrix[form.impact]?.[form.urgency];

    const inputStyle = `
        w-full rounded-lg border
        border-zinc-200 bg-white
        px-4 py-3 text-sm text-zinc-800
        outline-none transition
        placeholder:text-zinc-400
        focus:border-sky-500
        focus:ring-2 focus:ring-sky-100
        disabled:bg-zinc-50
    `;

    const labelStyle = `
        mb-2 block text-sm
        font-medium text-zinc-700
    `;

    const priorityStyles = {
        Low: "bg-green-50 text-green-700",
        Medium: "bg-amber-50 text-amber-700",
        High: "bg-orange-50 text-orange-700",
        Critical: "bg-red-50 text-red-700"
    };

    // Handle input changes

    const handleChange = (e) => {

        const { name, value } = e.target;

        if (name === "originalIssue") {

            setForm({
                ...initialForm,
                originalIssue: value
            });

            setGenerated(false);
            setShowDetails(false);

            return;

        }

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };

    // Generate AI ticket details

    const handleGenerate = async () => {

        if (busy) return;

        if (form.originalIssue.trim().length < 10) {

            notify.warning(
                "More details required",
                "Please describe your issue."
            );

            return;

        }

        try {

            setGenerating(true);

            const response = await generateTicketWithAI(
                form.originalIssue.trim()
            );

            const details = response.data;

            setForm((previous) => ({

                ...previous,

                summary: details.summary,

                description: details.description,

                category: details.category,

                impact: details.impact,

                urgency: details.urgency

            }));

            setGenerated(true);
            setShowDetails(true);

            notify.success(
                "Ticket generated",
                "Review your ticket details."
            );

        } catch (error) {

            notify.error(
                "AI generation failed",
                error.response?.data?.message ||
                "Please try again or enter details manually."
            );

        } finally {

            setGenerating(false);

        }

    };

    // Manual entry fallback

    const handleManualEntry = () => {

        setGenerated(false);

        setForm((previous) => ({
            ...previous,
            description:
                previous.description ||
                previous.originalIssue
        }));

        setShowDetails(true);

    };

    // Reset form

    const handleReset = () => {

        setForm({ ...initialForm });
        setGenerated(false);
        setShowDetails(false);

    };

    // Submit final ticket

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (busy || !showDetails) return;

        if (
            !form.originalIssue.trim() ||
            !form.summary.trim() ||
            !form.description.trim() ||
            !form.category
        ) {

            notify.warning(
                "Missing information",
                "Please complete all required fields."
            );

            return;

        }

        try {

            setSubmitting(true);

            await createTicket({

                ...form,

                originalIssue: form.originalIssue.trim(),

                summary: form.summary.trim(),

                description: form.description.trim()

            });

            notify.success(
                "Ticket submitted",
                "Your support request has been created."
            );

            navigate("/employee/tickets");

        } catch (error) {

            notify.error(
                "Submission failed",
                error.response?.data?.message ||
                "Unable to submit your ticket."
            );

        } finally {

            setSubmitting(false);

        }

    };

    return (

        <div className="mx-auto max-w-4xl space-y-6">

            {/* Page heading */}

            <div>

                <h1 className="text-2xl font-semibold
                    tracking-tight text-zinc-900">

                    Raise a Ticket

                </h1>

                <p className="mt-2 text-sm text-zinc-500">

                    Tell us what problem you are facing.

                </p>

            </div>

            {/* AI Helpdesk banner */}

            <section className="flex flex-wrap
                items-center justify-between gap-4
                rounded-xl border border-sky-100
                bg-[#F0F9FF] p-5">

                <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11
                        shrink-0 items-center
                        justify-center rounded-xl
                        bg-sky-100 text-[#0369A1]">

                        <Bot size={24} />

                    </div>

                    <div>

                        <h2 className="text-sm font-semibold
                            text-[#075985]">

                            Need a quick solution?

                        </h2>

                        <p className="mt-1 text-xs
                            text-zinc-500">

                            AI Helpdesk support is coming soon.

                        </p>

                    </div>

                </div>

                <Link
                    to="/employee/helpdesk"
                    className="inline-flex items-center
                        gap-2 text-sm font-medium
                        text-[#0369A1]"
                >

                    AI Helpdesk

                    <ArrowRight size={16} />

                </Link>

            </section>

            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >

                <fieldset
                    disabled={busy}
                    className="space-y-6"
                >

                    {/* STEP 1: Describe issue */}

                    <section className="rounded-xl
                        border border-zinc-200 bg-white">

                        <div className="flex items-center
                            gap-3 border-b
                            border-zinc-200 px-6 py-5">

                            <div className="flex h-10 w-10
                                items-center justify-center
                                rounded-lg bg-sky-50
                                text-[#0369A1]">

                                <ClipboardList size={21} />

                            </div>

                            <div>

                                <h2 className="font-semibold
                                    text-zinc-900">

                                    Describe Your Issue

                                </h2>

                                <p className="mt-1 text-xs
                                    text-zinc-500">

                                    Explain the problem
                                    in your own words.

                                </p>

                            </div>

                        </div>

                        <div className="space-y-4 p-6">

                            <textarea
                                name="originalIssue"
                                aria-label="Describe your issue"
                                value={form.originalIssue}
                                onChange={handleChange}
                                rows={5}
                                maxLength={3000}
                                required
                                placeholder="Example: My laptop is connected to Wi-Fi, but I cannot access the internet."
                                className={`${inputStyle} resize-y`}
                            />

                            <p className="text-right
                                text-xs text-zinc-400">

                                {form.originalIssue.length}/3000

                            </p>

                            <p className="text-xs text-zinc-500">
                                Do not include passwords, API keys
                                or confidential information.
                            </p>

                            <div className="flex flex-wrap
                                items-center justify-end gap-3">

                                <button
                                    type="button"
                                    onClick={handleManualEntry}
                                    className="inline-flex
                                        items-center gap-2
                                        rounded-lg border
                                        border-zinc-200
                                        px-4 py-3 text-sm
                                        font-medium
                                        text-zinc-600
                                        hover:bg-zinc-50"
                                >

                                    <Pencil size={15} />

                                    Enter Manually

                                </button>

                                <button
                                    type="button"
                                    onClick={handleGenerate}
                                    disabled={busy}
                                    className="inline-flex
                                        items-center gap-2
                                        rounded-lg bg-[#0369A1]
                                        px-5 py-3 text-sm
                                        font-medium text-white
                                        hover:bg-[#075985]
                                        disabled:opacity-60"
                                >

                                    {generating ? (

                                        <>

                                            <LoaderCircle
                                                size={17}
                                                className="animate-spin"
                                            />

                                            Generating...

                                        </>

                                    ) : (

                                        <>

                                            <Sparkles size={17} />

                                            {generated
                                                ? "Regenerate"
                                                : "Generate with AI"}

                                        </>

                                    )}

                                </button>

                            </div>

                        </div>

                    </section>

                    {/* STEP 2: Review ticket details */}

                    {showDetails && (

                        <section className="rounded-xl
                            border border-zinc-200 bg-white">

                            <div className="flex items-center
                                gap-3 border-b
                                border-zinc-200 px-6 py-5">

                                <div className="flex h-10 w-10
                                    items-center justify-center
                                    rounded-lg bg-sky-50
                                    text-[#0369A1]">

                                    {generated
                                        ? <Sparkles size={21} />
                                        : <Pencil size={21} />}

                                </div>

                                <div>

                                    <h2 className="font-semibold
                                        text-zinc-900">

                                        {generated
                                            ? "Review Your Ticket"
                                            : "Ticket Details"}

                                    </h2>

                                    <p className="mt-1 text-xs
                                        text-zinc-500">

                                        {generated
                                            ? "Review and edit the AI-generated details."
                                            : "Enter the details of your issue."}

                                    </p>

                                </div>

                            </div>

                            <div className="space-y-5 p-6">

                                {/* Summary */}

                                <div>

                                    <label
                                        htmlFor="summary"
                                        className={labelStyle}
                                    >
                                        Summary
                                    </label>

                                    <input
                                        id="summary"
                                        name="summary"
                                        value={form.summary}
                                        onChange={handleChange}
                                        maxLength={150}
                                        required
                                        placeholder="Short title of the issue"
                                        className={inputStyle}
                                    />

                                </div>

                                {/* Description */}

                                <div>

                                    <label
                                        htmlFor="description"
                                        className={labelStyle}
                                    >
                                        Description
                                    </label>

                                    <textarea
                                        id="description"
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        maxLength={5000}
                                        rows={4}
                                        required
                                        placeholder="Detailed issue description"
                                        className={`${inputStyle} resize-y`}
                                    />

                                </div>

                                {/* Category and priority */}

                                <div className="grid
                                    grid-cols-1 gap-5
                                    sm:grid-cols-2">

                                    <div>

                                        <label
                                            htmlFor="category"
                                            className={labelStyle}
                                        >
                                            Category
                                        </label>

                                        <select
                                            id="category"
                                            name="category"
                                            value={form.category}
                                            onChange={handleChange}
                                            required
                                            className={inputStyle}
                                        >

                                            <option value="">
                                                Select category
                                            </option>

                                            {TICKET_CATEGORIES.map(
                                                (category) => (

                                                    <option
                                                        key={category}
                                                        value={category}
                                                    >
                                                        {category}
                                                    </option>

                                                )
                                            )}

                                        </select>

                                    </div>

                                    <div>

                                        <label className={labelStyle}>
                                            Estimated Priority
                                        </label>

                                        <div className={`flex
                                            items-center
                                            rounded-lg px-4
                                            py-3 text-sm
                                            font-medium
                                            ${priorityStyles[priority]}`}>

                                            {priority}

                                        </div>

                                    </div>

                                </div>

                                {/* Impact and urgency */}

                                <div className="grid
                                    grid-cols-1 gap-5
                                    sm:grid-cols-2">

                                    <div>

                                        <label
                                            htmlFor="impact"
                                            className={labelStyle}
                                        >
                                            Who is affected?
                                        </label>

                                        <select
                                            id="impact"
                                            name="impact"
                                            value={form.impact}
                                            onChange={handleChange}
                                            className={inputStyle}
                                        >

                                            <option value="Individual">
                                                Only me
                                            </option>

                                            <option value="Multiple Users">
                                                Multiple employees
                                            </option>

                                            <option value="Organization">
                                                Entire organization
                                            </option>

                                        </select>

                                    </div>

                                    <div>

                                        <label
                                            htmlFor="urgency"
                                            className={labelStyle}
                                        >
                                            How urgent is it?
                                        </label>

                                        <select
                                            id="urgency"
                                            name="urgency"
                                            value={form.urgency}
                                            onChange={handleChange}
                                            className={inputStyle}
                                        >

                                            <option value="Low">
                                                Low — Minor inconvenience
                                            </option>

                                            <option value="Medium">
                                                Medium — Work affected
                                            </option>

                                            <option value="High">
                                                High — Unable to work
                                            </option>

                                        </select>

                                    </div>

                                </div>

                                {/* Information */}

                                <div className="flex items-start
                                    gap-3 rounded-lg
                                    bg-zinc-50 p-4">

                                    <Info
                                        size={18}
                                        className="shrink-0
                                            text-zinc-500"
                                    />

                                    <p className="text-xs
                                        leading-relaxed
                                        text-zinc-600">

                                        Review the details before
                                        submitting. Final priority
                                        is calculated by the system.

                                    </p>

                                </div>

                            </div>

                            {/* Form actions */}

                            <div className="flex flex-wrap
                                justify-end gap-3
                                border-t border-zinc-200
                                px-6 py-5">

                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="inline-flex
                                        items-center gap-2
                                        rounded-lg border
                                        border-zinc-200
                                        px-4 py-3 text-sm
                                        font-medium
                                        text-zinc-600
                                        hover:bg-zinc-50"
                                >

                                    <RotateCcw size={16} />

                                    Reset

                                </button>

                                <button
                                    type="submit"
                                    disabled={busy}
                                    className="inline-flex
                                        items-center gap-2
                                        rounded-lg bg-[#0369A1]
                                        px-5 py-3 text-sm
                                        font-medium text-white
                                        hover:bg-[#075985]
                                        disabled:opacity-60"
                                >

                                    {submitting ? (

                                        <>

                                            <LoaderCircle
                                                size={17}
                                                className="animate-spin"
                                            />

                                            Submitting...

                                        </>

                                    ) : (

                                        <>

                                            <Send size={17} />

                                            Submit Ticket

                                        </>

                                    )}

                                </button>

                            </div>

                        </section>

                    )}

                </fieldset>

            </form>

        </div>

    );

};

export default RaiseTicket;
