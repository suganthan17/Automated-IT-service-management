import { useState, useEffect, useRef } from "react";

import {
  Link,
  useNavigate,
  useLocation
} from "react-router-dom";

import {
  Bot,
  ArrowRight,
  Sparkles,
  Pencil,
  Send,
  LoaderCircle,
  RotateCcw,
  Info,
  MapPin
} from "lucide-react";

import { generateTicketWithAI } from "../../api/aiApi";
import { createTicket } from "../../api/ticketApi";
import { getEmployeeProfile } from "../../api/profileApi";

import { TICKET_CATEGORIES } from "../../constants/ticketCategories";

import WorkstationFields, {
  emptyWorkstation
} from "../../components/common/WorkstationFields";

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

const priorityStyles = {
  Low: "bg-green-50 text-green-700",
  Medium: "bg-amber-50 text-amber-700",
  High: "bg-orange-50 text-orange-700",
  Critical: "bg-red-50 text-red-700"
};

const inputStyle = `
  w-full rounded-md border border-zinc-200
  bg-white px-3 py-2.5 text-[13px]
  text-zinc-800 outline-none
  placeholder:text-zinc-400
  focus:border-sky-500 focus:ring-2
  focus:ring-sky-100 disabled:bg-zinc-50
`;

const labelStyle = `
  mb-1.5 block text-[12px]
  font-medium text-zinc-700
`;

const primaryButton = `
  inline-flex h-9 items-center justify-center
  gap-2 rounded-md bg-[#0369A1] px-4
  text-[12px] font-medium text-white
  hover:bg-[#075985] disabled:opacity-50
  disabled:cursor-not-allowed
`;

const secondaryButton = `
  inline-flex h-9 items-center justify-center
  gap-2 rounded-md border border-zinc-200
  bg-white px-3 text-[12px]
  font-medium text-zinc-600
  hover:bg-zinc-50 disabled:opacity-50
`;

const RaiseTicket = () => {

  const navigate = useNavigate();
  const location = useLocation();

  const busyRef = useRef(false);

  // Ticket form

  const [form, setForm] = useState(() => ({
    ...initialForm,
    originalIssue: String(
      location.state?.originalIssue || ""
    ).slice(0, 3000)
  }));

  const [showDetails, setShowDetails] = useState(false);
  const [generated, setGenerated] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Workstation information

  const [workstation, setWorkstation] = useState({
    ...emptyWorkstation
  });

  const [defaultWorkstation, setDefaultWorkstation] =
    useState({ ...emptyWorkstation });

  const [locationLoading, setLocationLoading] =
    useState(true);

  const busy = generating || submitting;

  // Calculate estimated priority

  const priority =
    priorityMatrix[form.impact]?.[form.urgency];

  // Load saved workstation details

  useEffect(() => {

    let cancelled = false;

    const loadWorkstation = async () => {

      try {

        const response = await getEmployeeProfile();

        if (cancelled) return;

        const savedWorkstation = {
          ...emptyWorkstation,
          ...response.user?.workstation
        };

        setDefaultWorkstation(savedWorkstation);

        setWorkstation({
          ...savedWorkstation
        });

      } catch (error) {

        if (cancelled) return;

        notify.warning(
          "Workstation unavailable",
          "Please enter your workstation details manually."
        );

      } finally {

        if (!cancelled) {
          setLocationLoading(false);
        }

      }

    };

    loadWorkstation();

    return () => {
      cancelled = true;
    };

  }, []);

  // Handle input changes

  const handleChange = (e) => {

    const { name, value } = e.target;

    if (name === "originalIssue") {

      setForm((previous) => ({
        ...previous,
        originalIssue: value
      }));

      // Existing AI-generated details should be reviewed
      // again if the original issue changes.

      if (generated) {
        setGenerated(false);
      }

      return;

    }

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

  };

  // Generate ticket using AI

  const handleGenerate = async () => {

    if (busyRef.current) return;

    if (form.originalIssue.trim().length < 10) {

      notify.warning(
        "More details required",
        "Please describe your issue using at least 10 characters."
      );

      return;

    }

    busyRef.current = true;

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
      busyRef.current = false;

    }

  };

  // Manual ticket creation
  // Initial issue description is NOT required

  const handleManualEntry = () => {

    if (busyRef.current) return;

    setGenerated(false);

    setForm((previous) => ({
      ...previous,

      description:
        previous.description ||
        previous.originalIssue
    }));

    setShowDetails(true);

  };

  // Restore saved workstation details

  const handleDefaultLocation = () => {

    setWorkstation({
      ...defaultWorkstation
    });

  };

  // Reset form

  const handleReset = () => {

    if (busyRef.current) return;

    setForm({ ...initialForm });

    setGenerated(false);
    setShowDetails(false);

    setWorkstation({
      ...defaultWorkstation
    });

  };

  // Submit ticket

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      busyRef.current ||
      locationLoading ||
      !showDetails
    ) {
      return;
    }

    // Validate required ticket fields

    if (
      !form.summary.trim() ||
      !form.description.trim() ||
      !form.category
    ) {

      notify.warning(
        "Missing information",
        "Please complete all required ticket fields."
      );

      return;

    }

    // Validate classification

    if (
      !TICKET_CATEGORIES.includes(form.category) ||
      !priority
    ) {

      notify.warning(
        "Invalid ticket details",
        "Please select a valid category, impact and urgency."
      );

      return;

    }

    // Validate mandatory workstation fields

    if (
      !workstation.building?.trim() ||
      !workstation.floor?.trim() ||
      !workstation.deskNumber?.trim()
    ) {

      notify.warning(
        "Workstation details required",
        "Enter building, floor and desk number."
      );

      return;

    }

    // System ID and additional information are optional

    const confirmedWorkstation = {
      building: workstation.building.trim(),

      floor: workstation.floor.trim(),

      deskNumber: workstation.deskNumber.trim(),

      systemId:
        workstation.systemId?.trim() || "",

      additionalDetails:
        workstation.additionalDetails?.trim() || ""
    };

    // For manual entry, use the entered description
    // if the original issue is empty.

    const originalIssue = (
      form.originalIssue.trim() ||
      form.description.trim()
    ).slice(0, 3000);

    busyRef.current = true;

    try {

      setSubmitting(true);

      const response = await createTicket({

        originalIssue,

        summary: form.summary.trim(),

        description: form.description.trim(),

        category: form.category,

        impact: form.impact,

        urgency: form.urgency,

        workstation: confirmedWorkstation

      });

      notify.success(
        "Ticket submitted",

        response.message ||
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
      busyRef.current = false;

    }

  };

  return (
    <div className="mx-auto max-w-5xl space-y-4">

      {/* Page heading */}

      <div>

        <h1 className="text-[22px] font-semibold
          tracking-tight text-zinc-900">

          Raise a Ticket

        </h1>

        <p className="mt-1 text-[13px] text-zinc-500">

          Report an IT issue to your support team.

        </p>

      </div>

      {/* AI Helpdesk banner */}

      <section className="flex flex-wrap items-center
        justify-between gap-3 rounded-lg
        border border-sky-100 bg-[#F0F9FF] p-3.5">

        <div className="flex items-center gap-3">

          <div className="flex h-9 w-9 shrink-0
            items-center justify-center rounded-md
            bg-sky-100 text-[#0369A1]">

            <Bot size={21} />

          </div>

          <div>

            <h2 className="text-[13px] font-semibold
              text-[#075985]">

              Need a quick solution?

            </h2>

            <p className="mt-0.5 text-[12px]
              text-zinc-500">

              Try troubleshooting with AI Helpdesk.

            </p>

          </div>

        </div>

        <Link
          to="/employee/helpdesk"
          className="inline-flex items-center gap-1.5
            text-[12px] font-medium text-[#0369A1]
            hover:underline"
        >

          Open Helpdesk

          <ArrowRight size={14} />

        </Link>

      </section>

      {/* Ticket form */}

      <form onSubmit={handleSubmit}>

        <fieldset
          disabled={busy}
          className="space-y-4"
        >

          {/* Original issue */}

          <section className="rounded-lg border
            border-zinc-200 bg-white">

            <div className="border-b border-zinc-100
              px-4 py-3">

              <h2 className="text-[14px] font-semibold
                text-zinc-900">

                Describe Your Issue

              </h2>

              <p className="mt-1 text-[12px]
                text-zinc-500">

                Describe your issue for AI generation
                or enter ticket details manually.

              </p>

            </div>

            <div className="space-y-3 p-4">

              <textarea
                name="originalIssue"
                aria-label="Describe your issue"
                value={form.originalIssue}
                onChange={handleChange}
                rows={4}
                maxLength={3000}
                placeholder="Example: My laptop is connected to Wi-Fi but I cannot access the internet."
                className={`${inputStyle} resize-y`}
              />

              <div className="flex items-center
                justify-between gap-2 text-[11px]
                text-zinc-500">

                <span>

                  Optional for manual entry.
                  Never include passwords.

                </span>

                <span className="shrink-0">

                  {form.originalIssue.length}/3000

                </span>

              </div>

              <div className="flex flex-wrap
                justify-end gap-2">

                <button
                  type="button"
                  onClick={handleManualEntry}
                  className={secondaryButton}
                >

                  <Pencil size={14} />

                  Enter Manually

                </button>

                <button
                  type="button"
                  onClick={handleGenerate}
                  className={primaryButton}
                >

                  {generating ? (

                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />

                  ) : (

                    <Sparkles size={15} />

                  )}

                  {generating
                    ? "Generating..."
                    : generated
                    ? "Regenerate"
                    : "Generate with AI"}

                </button>

              </div>

            </div>

          </section>

          {/* Ticket details */}

          {showDetails && (

            <section className="rounded-lg border
              border-zinc-200 bg-white">

              <div className="flex items-center gap-2.5
                border-b border-zinc-100 px-4 py-3">

                <div className="flex h-8 w-8
                  items-center justify-center rounded-md
                  bg-sky-50 text-[#0369A1]">

                  {generated
                    ? <Sparkles size={17} />
                    : <Pencil size={17} />}

                </div>

                <div>

                  <h2 className="text-[14px]
                    font-semibold text-zinc-900">

                    {generated
                      ? "Review Ticket Details"
                      : "Ticket Details"}

                  </h2>

                  <p className="mt-0.5 text-[11px]
                    text-zinc-500">

                    {generated
                      ? "Review the information before submitting."
                      : "Enter the details of your IT issue."}

                  </p>

                </div>

              </div>

              <div className="space-y-4 p-4">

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
                    placeholder="Short title of your issue"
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

                    <span className="ml-1 text-red-500">
                      *
                    </span>

                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={5000}
                    required
                    placeholder="Explain the issue in detail..."
                    className={`${inputStyle} resize-y`}
                  />

                  <p className="mt-1 text-right
                    text-[11px] text-zinc-400">

                    {form.description.length}/5000

                  </p>

                </div>

                {/* Ticket classification */}

                <div className="grid grid-cols-1
                  gap-4 sm:grid-cols-2">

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
                        Select category
                      </option>

                      {TICKET_CATEGORIES.map((category) => (

                        <option
                          key={category}
                          value={category}
                        >

                          {category}

                        </option>

                      ))}

                    </select>

                  </div>

                  {/* Estimated priority */}

                  <div>

                    <p className={labelStyle}>

                      Estimated Priority

                    </p>

                    <div className={`flex h-[40px]
                      items-center rounded-md px-3
                      text-[13px] font-medium
                      ${priorityStyles[priority] || ""}`}>

                      {priority || "—"}

                    </div>

                  </div>

                  {/* Impact */}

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

                  {/* Urgency */}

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

                {/* Priority information */}

                <div className="flex items-center gap-2
                  rounded-md bg-zinc-50 p-2.5
                  text-[11px] text-zinc-500">

                  <Info
                    size={15}
                    className="shrink-0"
                  />

                  Final priority is calculated by the system.

                </div>

              </div>

            </section>

          )}

          {/* Workstation details */}

          {showDetails && (

            <section className="rounded-lg border
              border-zinc-200 bg-white">

              <div className="flex flex-wrap items-center
                justify-between gap-3 border-b
                border-zinc-100 px-4 py-3">

                <div className="flex items-center gap-2.5">

                  <div className="flex h-8 w-8
                    shrink-0 items-center justify-center
                    rounded-md bg-sky-50
                    text-[#0369A1]">

                    <MapPin size={17} />

                  </div>

                  <div>

                    <h2 className="text-[14px]
                      font-semibold text-zinc-900">

                      Workstation Details

                    </h2>

                    <p className="mt-0.5 text-[11px]
                      text-zinc-500">

                      Confirm your current workstation location.

                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  disabled={locationLoading || busy}
                  onClick={handleDefaultLocation}
                  className="inline-flex items-center
                    gap-1.5 text-[12px] font-medium
                    text-[#0369A1] hover:underline
                    disabled:opacity-50"
                >

                  <RotateCcw size={13} />

                  Use Default Location

                </button>

              </div>

              <div className="p-4">

                {locationLoading ? (

                  <div className="flex items-center
                    justify-center gap-2 py-8
                    text-[12px] text-zinc-500">

                    <LoaderCircle
                      size={18}
                      className="animate-spin text-sky-600"
                    />

                    Loading workstation details...

                  </div>

                ) : (

                  <WorkstationFields
                    value={workstation}
                    onChange={setWorkstation}
                    disabled={busy}
                    required={true}
                  />

                )}

              </div>

            </section>

          )}

          {/* Form actions */}

          {showDetails && (

            <div className="flex flex-wrap
              justify-end gap-2">

              <button
                type="button"
                onClick={handleReset}
                disabled={locationLoading || busy}
                className={secondaryButton}
              >

                <RotateCcw size={14} />

                Reset

              </button>

              <button
                type="submit"
                disabled={locationLoading || busy}
                className={primaryButton}
              >

                {submitting ? (

                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />

                ) : (

                  <Send size={15} />

                )}

                {submitting
                  ? "Submitting..."
                  : "Submit Ticket"}

              </button>

            </div>

          )}

        </fieldset>

      </form>

    </div>
  );
};

export default RaiseTicket;