
import { useState } from "react";
import { Outlet } from "react-router-dom";

import EmployeeSidebar from "../components/employee/EmployeeSidebar";
import EmployeeHeader from "../components/employee/EmployeeHeader";

const EmployeeLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F9FB]">

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <EmployeeSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="min-h-screen lg:ml-[220px]">

        <EmployeeHeader
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-4 sm:p-5 lg:p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default EmployeeLayout;
