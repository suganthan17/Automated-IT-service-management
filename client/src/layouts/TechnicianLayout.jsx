
import { useState } from "react";
import { Outlet } from "react-router-dom";

import TechnicianSidebar from
    "../components/technician/TechnicianSidebar";

import TechnicianHeader from
    "../components/technician/TechnicianHeader";

const TechnicianLayout = () => {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (

        <div className="min-h-screen bg-[#F8FAFC]">

            <TechnicianSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="min-h-screen lg:ml-64">

                <TechnicianHeader
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="p-5 sm:p-8">

                    <Outlet />

                </main>

            </div>

        </div>

    );

};

export default TechnicianLayout;
