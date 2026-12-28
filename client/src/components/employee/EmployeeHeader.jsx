
import { Link, useLocation } from "react-router-dom";
import { Menu, Bell } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Avatar from "../common/Avatar";

const pageTitles = {
  "/employee": "Dashboard",
  "/employee/raise-ticket": "Raise Ticket",
  "/employee/tickets": "My Tickets",
  "/employee/helpdesk": "AI Helpdesk",
  "/employee/notifications": "Notifications",
  "/employee/profile": "My Profile"
};

const EmployeeHeader = ({ onMenuClick }) => {

  const { user } = useAuth();
  const location = useLocation();

  const title = pageTitles[location.pathname] || "Dashboard";

  return (
    <header className="sticky top-0 z-30 flex h-[60px]
      items-center justify-between border-b
      border-zinc-200 bg-white px-4 sm:px-6">

      {/* Page title */}

      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-md p-1.5 text-zinc-600
            hover:bg-zinc-100 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div>

          <p className="text-[11px] text-zinc-500">
            Employee Portal
          </p>

          <h2 className="mt-0.5 text-[15px] font-semibold
            leading-tight text-zinc-900">

            {title}

          </h2>

        </div>

      </div>

      {/* Header actions */}

      <div className="flex items-center gap-4">

        <Link
          to="/employee/notifications"
          aria-label="Notifications"
          className="flex h-8 w-8 items-center
            justify-center rounded-md text-zinc-500
            hover:bg-zinc-100 hover:text-[#0369A1]"
        >
          <Bell size={19} strokeWidth={1.8} />
        </Link>

        <div className="h-7 w-px bg-zinc-200" />

        <Link
          to="/employee/profile"
          className="flex items-center gap-2.5"
        >

          <Avatar
            user={user}
            size={34}
            color="#0369A1"
            background="#E0F2FE"
          />

          <div className="hidden sm:block">

            <p className="max-w-[160px] truncate
              text-[13px] font-semibold text-zinc-800">

              {user?.name || "Employee"}

            </p>

            <p className="text-[11px] text-zinc-500">
              Employee
            </p>

          </div>

        </Link>

      </div>

    </header>
  );
};

export default EmployeeHeader;
