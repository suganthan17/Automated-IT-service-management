
import { Link, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Avatar from "../common/Avatar";

const pageTitles = {
  "/admin": "Dashboard",
  "/admin/tickets": "All Tickets",
  "/admin/technicians": "Technicians",
  "/admin/employees": "Employees",
  "/admin/analytics": "Analytics",
  "/admin/settings": "Settings"
};

const AdminHeader = ({ onMenuClick }) => {

  const { user } = useAuth();
  const location = useLocation();

  const title =
    pageTitles[location.pathname] || "Dashboard";

  return (
    <header className="sticky top-0 z-30 flex
      h-[60px] items-center justify-between
      border-b border-zinc-200 bg-white
      px-4 sm:px-6">

      {/* Page title */}

      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-md p-1.5
            text-zinc-600 hover:bg-zinc-100
            lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div>

          <p className="text-[11px] text-zinc-500">
            Admin Portal
          </p>

          <h2 className="mt-0.5 text-[15px]
            font-semibold leading-tight
            text-zinc-900">

            {title}

          </h2>

        </div>

      </div>

      {/* Administrator profile */}

      <Link
        to="/admin/settings"
        className="flex items-center gap-2.5"
      >

        <Avatar
          user={user}
          size={34}
          color="#4338CA"
          background="#EEF2FF"
        />

        <div className="hidden sm:block">

          <p className="max-w-[180px] truncate
            text-[13px] font-semibold text-zinc-800">

            {user?.name || "Administrator"}

          </p>

          <p className="text-[11px] text-zinc-500">
            Administrator
          </p>

        </div>

      </Link>

    </header>
  );
};

export default AdminHeader;
