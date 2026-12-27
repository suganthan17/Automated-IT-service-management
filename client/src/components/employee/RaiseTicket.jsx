
import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
    Bot,
    ArrowRight,
    Send,
    LoaderCircle,
    ClipboardList,
    Info
} from "lucide-react";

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


const RaiseTicket = () => {

    const navigate = useNavigate();

    const [form, setForm] = useState(initialForm);

    const [submitting, setSubmitting] = useState(false);


    const handleChange = (e) => {

        const { name, value } = e.target;

        setForm((previous) => ({

            ...previous,

            [name]: value

        }));

    };


    const handleReset = () => {

        setForm(initialForm);

    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        if (submitting) return;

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
                "Unable to create ticket. Please try again."

            );

        } finally {

            setSubmitting(false);

        }

    };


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


    return (

        <div className="mx-auto max-w-5xl space-y-6">

            {/* Page heading */}

            <div>

                <h1 className="text-2xl font-semibold
                    tracking-tight text-zinc-900">

                    Raise a Support Ticket

                </h1>

                <p className="mt-2 text-sm text-zinc-500">

                    Describe your IT issue and get
                    assistance from the support team.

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

                        <Bot size={25} />

                    </div>

                    <div>

                        <h2 className="text-sm font-semibold
                            text-[#075985]">

                            Need a quick solution?

                        </h2>

                        <p className="mt-1 text-xs
                            text-slate-600">

                            AI Helpdesk support is coming soon.

                        </p>

                    </div>

                </div>

                <Link
                    to="/employee/helpdesk"
                    className="inline-flex items-center
                        gap-2 text-sm font-medium
                        text-[#0369A1] hover:underline"
                >

                    AI Helpdesk

                    <ArrowRight size={16} />

                </Link>

            </section>


            <form onSubmit={handleSubmit}>

                <fieldset
                    disabled={submitting}
                    className="space-y-6"
                >

                    {/* Original issue */}

                    <section className="rounded-xl
                        border border-zinc-200 bg-white">

                        <div className="flex items-center
                            gap-3 border-b
                            border-zinc-200 px-6 py-5">

                            <div className="flex h-9 w-9
                                items-center justify-center
                                rounded-lg bg-sky-50
                                text-[#0369A1]">

                                <ClipboardList size={20} />

                            </div>

                            <div>

                                <h2 className="font-semibold
                                    text-zinc-900">

                                    Describe Your Issue

                                </h2>

                                <p className="mt-1 text-xs
                                    text-zinc-500">

                                    Explain the problem in your own words.

                                </p>

                            </div>

                        </div>

                        <div className="p-6">

                            <label
                                htmlFor="originalIssue"
                                className={labelStyle}
                            >

                                What problem are you facing?

                                <span className="ml-1 text-red-500">
                                    *
                                </span>

                            </label>

                            <textarea
                                id="originalIssue"
                                name="originalIssue"
                                value={form.originalIssue}
                                onChange={handleChange}
                                rows={5}
                                maxLength={3000}
                                required
                                placeholder="Example: My laptop is connected to Wi-Fi, but I cannot access the internet..."
                                className={`${inputStyle} resize-y`}
                            />

                            <p className="mt-2 text-right
                                text-xs text-zinc-400">

                                {form.originalIssue.length}/3000

                            </p>

                        </div>

                    </section>


                    {/* Ticket details */}

                    <section className="rounded-xl
                        border border-zinc-200 bg-white">

                        <div className="border-b
                            border-zinc-200 px-6 py-5">

                            <h2 className="font-semibold
                                text-zinc-900">

                                Ticket Details

                            </h2>

                            <p className="mt-1 text-xs
                                text-zinc-500">

                                Provide the information needed
                                by the IT support team.

                            </p>

                        </div>

                        <div className="space-y-5 p-6">

                            {/* Summary */}

                            <div>

                                <label
                                    htmlFor="summary"
                                    className={labelStyle}
                                >

                                    Summary

                                    <span className="ml-1 text-red-500">
                                        *
                                    </span>

                                </label>

                                <input
                                    id="summary"
                                    name="summary"
                                    value={form.summary}
                                    onChange={handleChange}
                                    maxLength={150}
                                    required
                                    placeholder="Enter a short title for your issue"
                                    className={inputStyle}
                                />

                            </div>


                            {/* Description */}

                            <div>

                                <label
                                    htmlFor="description"
                                    className={labelStyle}
                                >

                                    Detailed Description

                                    <span className="ml-1 text-red-500">
                                        *
                                    </span>

                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    rows={5}
                                    maxLength={5000}
                                    required
                                    placeholder="Include error messages, affected applications and troubleshooting steps already attempted."
                                    className={`${inputStyle} resize-y`}
                                />

                            </div>


                            {/* Category */}

                            <div>

                                <label
                                    htmlFor="category"
                                    className={labelStyle}
                                >

                                    Category

                                    <span className="ml-1 text-red-500">
                                        *
                                    </span>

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
                                        Select a category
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


                            {/* Impact and urgency */}

                            <div className="grid grid-cols-1
                                gap-5 md:grid-cols-2">

                                <div>

                                    <label
                                        htmlFor="impact"
                                        className={labelStyle}
                                    >

                                        Impact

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

                                    <p className="mt-2 text-xs
                                        text-zinc-500">

                                        Who is affected by this issue?

                                    </p>

                                </div>

                                <div>

                                    <label
                                        htmlFor="urgency"
                                        className={labelStyle}
                                    >

                                        Urgency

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

                                    <p className="mt-2 text-xs
                                        text-zinc-500">

                                        How severely is work interrupted?

                                    </p>

                                </div>

                            </div>


                            {/* Priority information */}

                            <div className="flex items-start
                                gap-3 rounded-lg
                                bg-zinc-50 p-4">

                                <Info
                                    size={18}
                                    className="mt-0.5 shrink-0
                                        text-zinc-500"
                                />

                                <p className="text-xs
                                    leading-relaxed text-zinc-600">

                                    Ticket priority is calculated
                                    automatically based on the
                                    reported impact and urgency.
                                    Your ticket will remain open
                                    until assignment is available.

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
                                className="rounded-lg border
                                    border-zinc-200 bg-white
                                    px-5 py-3 text-sm
                                    font-medium text-zinc-700
                                    hover:bg-zinc-50"
                            >

                                Reset

                            </button>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="inline-flex
                                    items-center justify-center
                                    gap-2 rounded-lg
                                    bg-[#0369A1] px-5 py-3
                                    text-sm font-medium
                                    text-white
                                    hover:bg-[#075985]
                                    disabled:cursor-not-allowed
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

                </fieldset>

            </form>

        </div>

    );

};

export default RaiseTicket;
