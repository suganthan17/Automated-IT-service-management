
import { NavLink, useNavigate } from "react-router-dom";

import {
  ShieldCheck,
  LayoutDashboard,
  Ticket,
  UsersRound,
  Contact,
  ChartNoAxesColumn,
  Settings,
  LogOut,
  X
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const navigation = [
  {
    name: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true
  },
  {
    name: "All Tickets",
    path: "/admin/tickets",
    icon: Ticket
  },
  {
    name: "Technicians",
    path: "/admin/technicians",
    icon: UsersRound
  },
  {
    name: "Employees",
    path: "/admin/employees",
    icon: Contact
  },
  {
    name: "Analytics",
    path: "/admin/analytics",
    icon: ChartNoAxesColumn
  },
  {
    name: "Settings",
    path: "/admin/settings",
    icon: Settings
  }
];

const AdminSidebar = ({
  sidebarOpen,
  setSidebarOpen
}) => {

  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex
        w-[220px] flex-col bg-[#312E81] text-white
        transition-transform duration-200
        lg:translate-x-0
        ${sidebarOpen
          ? "translate-x-0"
          : "-translate-x-full"
        }`}
    >

      {/* Brand */}

      <div className="flex h-[60px] shrink-0
        items-center gap-2.5 border-b
        border-white/10 px-4">

        <div className="flex h-9 w-9 shrink-0
          items-center justify-center rounded-lg
          bg-white/10">

          <ShieldCheck size={21} strokeWidth={1.8} />

        </div>

        <div className="flex-1">

          <h1 className="text-[16px] font-semibold
            leading-tight">
            ITSM
          </h1>

          <p className="mt-0.5 text-[11px]
            text-indigo-200">
            Admin Portal
          </p>

        </div>

        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden"
        >
          <X size={18} />
        </button>

      </div>

      {/* Navigation */}

      <nav className="flex-1 overflow-y-auto
        px-3 py-5">

        <p className="mb-3 px-2 text-[10px]
          font-semibold uppercase tracking-wider
          text-indigo-200">
          Workspace
        </p>

        <div className="space-y-1">

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex h-[38px] items-center
                  gap-2.5 rounded-md px-3
                  text-[13px] font-medium
                  transition-colors
                  ${isActive
                    ? "bg-[#4338CA] text-white"
                    : "text-indigo-100 hover:bg-white/10"
                  }`
                }
              >

                <Icon
                  size={17}
                  strokeWidth={1.8}
                  className="shrink-0"
                />

                {item.name}

              </NavLink>
            );
          })}

        </div>

      </nav>

      {/* Logout */}

      <div className="border-t border-white/10 p-3">

        <button
          type="button"
          onClick={handleLogout}
          className="flex h-[38px] w-full
            items-center gap-2.5 rounded-md
            px-3 text-[13px] font-medium
            text-indigo-100 transition-colors
            hover:bg-white/10"
        >

          <LogOut size={17} strokeWidth={1.8} />

          Logout

        </button>

      </div>

    </aside>
  );
};

export default AdminSidebar;
