
import { NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    SquarePlus,
    Ticket,
    MessageSquare,
    Bell,
    UserRound,
    LogOut,
    Headset,
    X
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const menuItems = [
    {
        name: "Dashboard",
        path: "/employee",
        icon: LayoutDashboard
    },
    {
        name: "Raise Ticket",
        path: "/employee/raise-ticket",
        icon: SquarePlus
    },
    {
        name: "My Tickets",
        path: "/employee/tickets",
        icon: Ticket
    },
    {
        name: "AI Helpdesk",
        path: "/employee/helpdesk",
        icon: MessageSquare
    },
    {
        name: "Notifications",
        path: "/employee/notifications",
        icon: Bell
    },
    {
        name: "My Profile",
        path: "/employee/profile",
        icon: UserRound
    }
];

const EmployeeSidebar = ({ isOpen, onClose }) => {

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

            {isOpen && (

                <div
                    className="fixed inset-0 z-40
                        bg-black/40 lg:hidden"
                    onClick={onClose}
                />

            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50
                    flex w-64 flex-col bg-[#075985]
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

                        <Headset size={23} />

                    </div>

                    <div className="flex-1">

                        <h1 className="text-lg font-semibold">
                            ITSM
                        </h1>

                        <p className="text-xs text-sky-200">
                            Employee Portal
                        </p>

                    </div>

                    <button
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
                        text-sky-200">

                        WORKSPACE

                    </p>

                    {menuItems.map((item) => {

                        const Icon = item.icon;

                        return (

                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/employee"}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    `flex items-center gap-3
                                    rounded-lg px-3 py-3
                                    text-sm font-medium
                                    transition-colors
                                    ${isActive
                                        ? "bg-[#0369A1] text-white"
                                        : "text-sky-100 hover:bg-white/10"}`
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
                        onClick={handleLogout}
                        className="flex w-full items-center
                            gap-3 rounded-lg px-3 py-3
                            text-sm font-medium text-sky-100
                            transition hover:bg-white/10"
                    >

                        <LogOut size={19} />

                        Logout

                    </button>

                </div>

            </aside>

        </>

    );

};

export default EmployeeSidebar;
