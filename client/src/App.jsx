import { Routes, Route, Navigate } from "react-router-dom";

// Authentication
import Login from "./pages/auth/Login";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

// Layouts
import AdminLayout from "./layouts/AdminLayout";
import EmployeeLayout from "./layouts/EmployeeLayout";
import TechnicianLayout from "./layouts/TechnicianLayout";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import Technicians from "./pages/admin/Technicians";
import AllTickets from "./pages/admin/AllTickets";

// Employee Pages
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import RaiseTicket from "./pages/employee/RaiseTicket";
import MyTickets from "./pages/employee/MyTickets";

// Technician Pages
import TechnicianDashboard from "./pages/technician/TechnicianDashboard";
import TechnicianTickets from "./pages/technician/TechnicianTickets";

// Placeholder for upcoming modules

const Placeholder = ({ title }) => {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-zinc-900">{title}</h1>

      <div
        className="flex min-h-[300px]
                flex-col items-center justify-center
                rounded-xl border border-zinc-200
                bg-white p-8"
      >
        <h2 className="text-lg font-semibold text-zinc-700">Coming Soon</h2>

        <p className="mt-2 text-sm text-zinc-500">
          This module is currently under development.
        </p>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Routes>
      {/* DEFAULT ROUTE */}

      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* PUBLIC ROUTES */}

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* ADMIN ROUTES */}

      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />

          <Route path="tickets" element={<AllTickets />} />

          <Route path="technicians" element={<Technicians />} />

          <Route
            path="employees"
            element={<Placeholder title="Employee Management" />}
          />

          <Route path="analytics" element={<Placeholder title="Analytics" />} />

          <Route path="settings" element={<Placeholder title="Settings" />} />

          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>

      {/* EMPLOYEE ROUTES */}

      <Route element={<ProtectedRoute allowedRoles={["employee"]} />}>
        <Route path="/employee" element={<EmployeeLayout />}>
          <Route index element={<EmployeeDashboard />} />

          <Route path="raise-ticket" element={<RaiseTicket />} />

          <Route path="tickets" element={<MyTickets />} />

          <Route
            path="helpdesk"
            element={<Placeholder title="AI Helpdesk" />}
          />

          <Route
            path="notifications"
            element={<Placeholder title="Notifications" />}
          />

          <Route path="profile" element={<Placeholder title="My Profile" />} />

          <Route path="*" element={<Navigate to="/employee" replace />} />
        </Route>
      </Route>

      {/* TECHNICIAN ROUTES */}

      <Route element={<ProtectedRoute allowedRoles={["technician"]} />}>
        <Route path="/technician" element={<TechnicianLayout />}>
          <Route index element={<TechnicianDashboard />} />

          <Route
            path="assigned"
            element={<TechnicianTickets status="Assigned" />}
          />

          <Route
            path="in-progress"
            element={<TechnicianTickets status="In Progress" />}
          />

          <Route
            path="completed"
            element={<TechnicianTickets status="Resolved" />}
          />

          <Route
            path="assistant"
            element={<Placeholder title="AI Assistant" />}
          />

          <Route
            path="notifications"
            element={<Placeholder title="Notifications" />}
          />

          <Route path="profile" element={<Placeholder title="My Profile" />} />

          <Route path="*" element={<Navigate to="/technician" replace />} />
        </Route>
      </Route>

      {/* INVALID ROUTES */}

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
