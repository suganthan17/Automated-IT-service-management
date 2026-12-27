
import { NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    ClipboardList,
    Clock3,
    CircleCheck,
    Bot,
    Bell,
    UserRound,
    LogOut,
    Wrench,
    X
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const menuItems = [
    {
        name: "Dashboard",
        path: "/technician",
        icon: LayoutDashboard
    },
    {
        name: "Assigned Tickets",
        path: "/technician/assigned",
        icon: ClipboardList
    },
    {
        name: "In Progress",
        path: "/technician/in-progress",
        icon: Clock3
    },
    {
        name: "Completed Tickets",
        path: "/technician/completed",
        icon: CircleCheck
    },
    {
        name: "AI Assistant",
        path: "/technician/assistant",
        icon: Bot
    },
    {
        name: "Notifications",
        path: "/technician/notifications",
        icon: Bell
    },
    {
        name: "My Profile",
        path: "/technician/profile",
        icon: UserRound
    }
];

const TechnicianSidebar = ({ isOpen, onClose }) => {

    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {

        logout();

        navigate("/login", {
            replace: true
        });

    };

    return (

        <>

            {/* Mobile overlay */}

            {isOpen && (

                <div
                    className="fixed inset-0 z-40
                        bg-black/40 lg:hidden"
                    onClick={onClose}
                />

            )}

            {/* Sidebar */}

            <aside
                className={`fixed inset-y-0 left-0 z-50
                    flex w-64 flex-col bg-[#134E4A]
                    text-white transition-transform
                    duration-300 lg:translate-x-0
                    ${isOpen
                        ? "translate-x-0"
                        : "-translate-x-full"}`}
            >

                {/* Branding */}

                <div className="flex h-20 items-center
                    gap-3 border-b border-white/10 px-6">

                    <div className="flex h-10 w-10
                        items-center justify-center
                        rounded-xl bg-white/10">

                        <Wrench size={23} />

                    </div>

                    <div className="flex-1">

                        <h1 className="text-lg font-semibold">
                            ITSM
                        </h1>

                        <p className="text-xs text-teal-200">
                            Technician Portal
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close sidebar"
                        className="lg:hidden"
                    >

                        <X size={20} />

                    </button>

                </div>

                {/* Navigation */}

                <nav className="flex-1 space-y-1
                    overflow-y-auto px-4 py-6">

                    <p className="mb-4 px-3 text-[11px]
                        font-semibold tracking-widest
                        text-teal-200">

                        WORKSPACE

                    </p>

                    {menuItems.map((item) => {

                        const Icon = item.icon;

                        return (

                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/technician"}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    `flex items-center gap-3
                                    rounded-lg px-3 py-3
                                    text-sm font-medium
                                    transition-colors
                                    ${isActive
                                        ? "bg-[#0F766E] text-white"
                                        : "text-teal-100 hover:bg-white/10"}`
                                }
                            >

                                <Icon
                                    size={19}
                                    strokeWidth={1.8}
                                />

                                {item.name}

                            </NavLink>

                        );

                    })}

                </nav>

                {/* Logout */}

                <div className="border-t
                    border-white/10 p-4">

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center
                            gap-3 rounded-lg px-3 py-3
                            text-sm font-medium text-teal-100
                            transition-colors
                            hover:bg-white/10"
                    >

                        <LogOut size={19} />

                        Logout

                    </button>

                </div>

            </aside>

        </>

    );

};

export default TechnicianSidebar;
