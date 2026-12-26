
import { useState } from "react";
import { Outlet } from "react-router-dom";

import AdminSidebar from
    "../components/admin/AdminSidebar";

import AdminHeader from
    "../components/admin/AdminHeader";

const AdminLayout = () => {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (

        <div className="min-h-screen bg-[#F8FAFC]">

            <AdminSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="min-h-screen lg:ml-64">

                <AdminHeader
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="p-5 sm:p-8">

                    <Outlet />

                </main>

            </div>

        </div>

    );
};

export default AdminLayout;
