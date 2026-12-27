
import { Menu, Bell } from "lucide-react";

import {
    Link,
    useLocation
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import Avatar from "../common/Avatar";

const pageNames = {
    "/technician": "Dashboard",
    "/technician/assigned": "Assigned Tickets",
    "/technician/in-progress": "In Progress",
    "/technician/completed": "Completed Tickets",
    "/technician/assistant": "AI Assistant",
    "/technician/notifications": "Notifications",
    "/technician/profile": "My Profile"
};

const TechnicianHeader = ({ onMenuClick }) => {

    const { user } = useAuth();
    const location = useLocation();

    const pageName =
        pageNames[location.pathname] || "Technician Portal";

    return (

        <header className="sticky top-0 z-30
            flex h-20 items-center justify-between
            border-b border-zinc-200 bg-white
            px-5 sm:px-8">

            {/* Page heading */}

            <div className="flex items-center gap-4">

                <button
                    type="button"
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

                        Technician Portal

                    </p>

                    <h2 className="mt-1 text-lg
                        font-semibold text-zinc-900">

                        {pageName}

                    </h2>

                </div>

            </div>

            {/* Notifications and profile */}

            <div className="flex items-center gap-4">

                <Link
                    to="/technician/notifications"
                    aria-label="Notifications"
                    className="rounded-lg p-2
                        text-zinc-500 hover:bg-teal-50
                        hover:text-[#0F766E]"
                >

                    <Bell size={21} />

                </Link>

                <div className="h-8 w-px bg-zinc-200" />

                <Link
                    to="/technician/profile"
                    aria-label="My profile"
                    className="flex items-center gap-3"
                >

                    <Avatar
                        user={user}
                        size={42}
                        color="#0F766E"
                        background="#CCFBF1"
                    />

                    <div className="hidden sm:block">

                        <p className="max-w-40 truncate
                            text-sm font-semibold
                            text-zinc-800">

                            {user?.name || "Technician"}

                        </p>

                        <p className="text-xs text-zinc-500">

                            IT Technician

                        </p>

                    </div>

                </Link>

            </div>

        </header>

    );

};

export default TechnicianHeader;
