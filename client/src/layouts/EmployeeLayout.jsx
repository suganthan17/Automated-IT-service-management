
import { useState } from "react";
import { Outlet } from "react-router-dom";

import EmployeeSidebar from
    "../components/employee/EmployeeSidebar";

import EmployeeHeader from
    "../components/employee/EmployeeHeader";

const EmployeeLayout = () => {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (

        <div className="min-h-screen bg-[#F8FAFC]">

            <EmployeeSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="min-h-screen lg:ml-64">

                <EmployeeHeader
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="p-5 sm:p-8">

                    <Outlet />

                </main>

            </div>

        </div>

    );

};

export default EmployeeLayout;
