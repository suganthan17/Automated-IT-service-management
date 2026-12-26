
import { Menu, ChevronDown } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const pageNames = {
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

    const pageName =
        pageNames[location.pathname] || "Administration";

    const initials = (user?.name || "Admin")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase();

    return (

        <header className="sticky top-0 z-30
            flex h-20 items-center justify-between
            border-b border-zinc-200 bg-white
            px-5 sm:px-8">

            {/* Left section */}

            <div className="flex items-center gap-4">

                <button
                    onClick={onMenuClick}
                    aria-label="Open sidebar"
                    className="rounded-lg p-2
                        text-zinc-600 hover:bg-zinc-100
                        lg:hidden"
                >

                    <Menu size={23} />

                </button>

                <div>

                    <p className="text-xs text-zinc-500">
                        Administration
                    </p>

                    <h2 className="mt-1 text-lg
                        font-semibold text-zinc-900">

                        {pageName}

                    </h2>

                </div>

            </div>

            {/* Administrator profile */}

            <div className="flex items-center gap-3">

                <div className="flex h-10 w-10
                    items-center justify-center
                    rounded-full bg-indigo-100
                    text-sm font-semibold text-[#4338CA]">

                    {initials}

                </div>

                <div className="hidden sm:block">

                    <p className="text-sm font-semibold
                        text-zinc-800">

                        {user?.name || "Administrator"}

                    </p>

                    <p className="text-xs text-zinc-500">
                        Administrator
                    </p>

                </div>

            </div>

        </header>
    );
};

export default AdminHeader;
