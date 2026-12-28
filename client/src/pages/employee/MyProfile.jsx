import { useState, useEffect, useCallback } from "react";

import {
  UserRound,
  MapPin,
  Save,
  LoaderCircle,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import {
  getEmployeeProfile,
  updateEmployeeProfile
} from "../../api/profileApi";

import Avatar from "../../components/common/Avatar";

import WorkstationFields, {
  emptyWorkstation
} from "../../components/common/WorkstationFields";

import notify from "../../utils/notify";

const inputStyle = `
  h-10 w-full rounded-md border border-zinc-200
  bg-white px-3 text-[13px] text-zinc-800
  outline-none focus:border-sky-500
  focus:ring-2 focus:ring-sky-100
  disabled:bg-zinc-50 disabled:text-zinc-500
`;

const MyProfile = () => {

  const [profile, setProfile] = useState(null);

  const [form, setForm] = useState({
    department: "",
    employeeId: "",
    workstation: { ...emptyWorkstation }
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEmployeeProfile();
      const user = response.user;

      setProfile(user);

      setForm({
        department: user.department || "",
        employeeId: user.employeeId || "",
        workstation: {
          ...emptyWorkstation,
          ...user.workstation
        }
      });

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (saving || loading) return;

    try {
      setSaving(true);

      const response = await updateEmployeeProfile(form);

      const user = response.user;

      setProfile(user);

      setForm({
        department: user.department || "",
        employeeId: user.employeeId || "",
        workstation: {
          ...emptyWorkstation,
          ...user.workstation
        }
      });

      notify.success(
        "Profile updated",
        "Your employee information has been saved."
      );

    } catch (error) {
      notify.error(
        "Update failed",
        error.response?.data?.message ||
          "Unable to save profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center
        justify-center gap-2 py-16
        text-[13px] text-zinc-500">

        <LoaderCircle
          size={20}
          className="animate-spin text-sky-600"
        />

        Loading profile...

      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center
        gap-3 rounded-lg border border-zinc-200
        bg-white p-8">

        <AlertCircle
          size={24}
          className="text-red-500"
        />

        <p className="text-[13px] text-zinc-600">
          {error}
        </p>

        <button
          onClick={loadProfile}
          className="text-[12px] font-medium
            text-sky-700 hover:underline"
        >
          Try again
        </button>

      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">

      {/* Heading */}

      <div className="flex items-center
        justify-between gap-3">

        <div>
          <h1 className="text-[22px] font-semibold
            tracking-tight text-zinc-900">
            My Profile
          </h1>

          <p className="mt-1 text-[13px] text-zinc-500">
            Manage your employee and workstation information.
          </p>
        </div>

        <button
          type="button"
          onClick={loadProfile}
          disabled={saving}
          className="inline-flex h-9 items-center
            gap-2 rounded-md border border-zinc-200
            bg-white px-3 text-[12px] text-zinc-600
            hover:bg-zinc-50 disabled:opacity-50"
        >
          <RefreshCw size={14} />
          Refresh
        </button>

      </div>

      {/* Account overview */}

      <section className="flex items-center
        gap-4 rounded-lg border border-zinc-200
        bg-white p-4">

        <Avatar
          user={profile}
          size={52}
          color="#0369A1"
          background="#E0F2FE"
        />

        <div className="min-w-0 flex-1">

          <h2 className="truncate text-[16px]
            font-semibold text-zinc-900">
            {profile?.name}
          </h2>

          <p className="mt-0.5 break-all
            text-[12px] text-zinc-500">
            {profile?.email}
          </p>

          <span className="mt-2 inline-block
            rounded-md bg-sky-50 px-2 py-1
            text-[11px] font-medium text-sky-700">
            Employee
          </span>

        </div>

      </section>

      <form onSubmit={handleSave} className="space-y-4">

        <fieldset disabled={saving} className="space-y-4">

          {/* Employee information */}

          <section className="rounded-lg border
            border-zinc-200 bg-white">

            <div className="flex items-center gap-2
              border-b border-zinc-100 px-4 py-3">

              <UserRound
                size={17}
                className="text-sky-700"
              />

              <h2 className="text-[14px]
                font-semibold text-zinc-900">
                Employee Information
              </h2>

            </div>

            <div className="grid grid-cols-1 gap-4
              p-4 sm:grid-cols-2">

              <label>
                <span className="mb-1.5 block
                  text-[12px] font-medium text-zinc-700">
                  Full Name
                </span>

                <input
                  value={profile?.name || ""}
                  disabled
                  className={inputStyle}
                />
              </label>

              <label>
                <span className="mb-1.5 block
                  text-[12px] font-medium text-zinc-700">
                  Email Address
                </span>

                <input
                  value={profile?.email || ""}
                  disabled
                  className={inputStyle}
                />
              </label>

              <label>
                <span className="mb-1.5 block
                  text-[12px] font-medium text-zinc-700">
                  Employee ID
                </span>

                <input
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
                  maxLength={50}
                  placeholder="EMP-1024"
                  className={inputStyle}
                />
              </label>

              <label>
                <span className="mb-1.5 block
                  text-[12px] font-medium text-zinc-700">
                  Department
                </span>

                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="Software Development"
                  className={inputStyle}
                />
              </label>

            </div>

          </section>

          {/* Workstation information */}

          <section className="rounded-lg border
            border-zinc-200 bg-white">

            <div className="border-b
              border-zinc-100 px-4 py-3">

              <div className="flex items-center gap-2">

                <MapPin
                  size={17}
                  className="text-sky-700"
                />

                <h2 className="text-[14px]
                  font-semibold text-zinc-900">
                  Workstation Information
                </h2>

              </div>

              <p className="mt-1 text-[12px] text-zinc-500">
                These details help technicians locate
                your workstation during on-site support.
              </p>

            </div>

            <div className="p-4">

              <WorkstationFields
                value={form.workstation}
                onChange={(workstation) =>
                  setForm((previous) => ({
                    ...previous,
                    workstation
                  }))
                }
              />

              <p className="mt-3 rounded-md
                bg-sky-50 p-2.5 text-[11px]
                text-sky-700">

                Your default workstation information will
                automatically be filled when raising a ticket.

              </p>

            </div>

          </section>

        </fieldset>

        <div className="flex justify-end">

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center
              gap-2 rounded-md bg-[#0369A1]
              px-4 text-[12px] font-medium
              text-white hover:bg-[#075985]
              disabled:opacity-50"
          >

            {saving ? (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            ) : (
              <Save size={15} />
            )}

            {saving ? "Saving..." : "Save Changes"}

          </button>

        </div>

      </form>

    </div>
  );
};

export default MyProfile;