import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

// Authentication

import Login from "./pages/auth/Login";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

// Layouts

import AdminLayout from "./layouts/AdminLayout";
import EmployeeLayout from "./layouts/EmployeeLayout";
import TechnicianLayout from "./layouts/TechnicianLayout";

// Admin pages

import AdminDashboard from "./pages/admin/AdminDashboard";
import Technicians from "./pages/admin/Technicians";
import AllTickets from "./pages/admin/AllTickets";

// Employee pages

import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import RaiseTicket from "./pages/employee/RaiseTicket";
import MyTickets from "./pages/employee/MyTickets";
import AIHelpdesk from "./pages/employee/AIHelpdesk";
import MyProfile from "./pages/employee/MyProfile";

// Technician pages

import TechnicianDashboard from "./pages/technician/TechnicianDashboard";
import TechnicianTickets from "./pages/technician/TechnicianTickets";


// Placeholder for pending modules

const Placeholder = ({
  title,
  description = "This module is currently under development."
}) => {

  return (
    <div className="space-y-4">

      <div>

        <h1 className="text-[22px] font-semibold
          tracking-tight text-zinc-900">

          {title}

        </h1>

        <p className="mt-1 text-[13px] text-zinc-500">

          {description}

        </p>

      </div>

      <div className="rounded-lg border
        border-zinc-200 bg-white p-6">

        <p className="text-[13px] text-zinc-500">

          Coming soon.

        </p>

      </div>

    </div>
  );
};


const App = () => {

  return (
    <Routes>

      {/* Default route */}

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />


      {/* Public routes */}

      <Route element={<PublicRoute />}>

        <Route
          path="/login"
          element={<Login />}
        />

      </Route>


      {/* ADMIN PORTAL */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["admin"]} />
        }
      >

        <Route
          path="/admin"
          element={<AdminLayout />}
        >

          <Route
            index
            element={<AdminDashboard />}
          />

          <Route
            path="tickets"
            element={<AllTickets />}
          />

          <Route
            path="technicians"
            element={<Technicians />}
          />

          <Route
            path="employees"
            element={
              <Placeholder
                title="Employees"
                description="Manage employee accounts and information."
              />
            }
          />

          <Route
            path="analytics"
            element={
              <Placeholder
                title="Analytics"
                description="Monitor IT support performance and trends."
              />
            }
          />

          <Route
            path="settings"
            element={
              <Placeholder
                title="Settings"
                description="Manage platform preferences."
              />
            }
          />

          <Route
            path="*"
            element={<Navigate to="/admin" replace />}
          />

        </Route>

      </Route>


      {/* EMPLOYEE PORTAL */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["employee"]} />
        }
      >

        <Route
          path="/employee"
          element={<EmployeeLayout />}
        >

          <Route
            index
            element={<EmployeeDashboard />}
          />

          <Route
            path="raise-ticket"
            element={<RaiseTicket />}
          />

          <Route
            path="tickets"
            element={<MyTickets />}
          />

          <Route
            path="helpdesk"
            element={<AIHelpdesk />}
          />

          <Route
            path="notifications"
            element={
              <Placeholder
                title="Notifications"
                description="Stay updated on your support requests."
              />
            }
          />

          {/* New functional employee profile */}

          <Route
            path="profile"
            element={<MyProfile />}
          />

          <Route
            path="*"
            element={<Navigate to="/employee" replace />}
          />

        </Route>

      </Route>


      {/* TECHNICIAN PORTAL */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["technician"]} />
        }
      >

        <Route
          path="/technician"
          element={<TechnicianLayout />}
        >

          <Route
            index
            element={<TechnicianDashboard />}
          />

          <Route
            path="assigned"
            element={
              <TechnicianTickets
                key="assigned"
                status="Assigned"
              />
            }
          />

          <Route
            path="in-progress"
            element={
              <TechnicianTickets
                key="in-progress"
                status="In Progress"
              />
            }
          />

          <Route
            path="completed"
            element={
              <TechnicianTickets
                key="completed"
                status="Resolved"
              />
            }
          />

          <Route
            path="assistant"
            element={
              <Placeholder
                title="AI Assistant"
                description="Intelligent troubleshooting assistance for technicians."
              />
            }
          />

          <Route
            path="notifications"
            element={
              <Placeholder
                title="Notifications"
                description="View new assignments and support updates."
              />
            }
          />

          <Route
            path="profile"
            element={
              <Placeholder
                title="My Profile"
                description="Manage your technician account."
              />
            }
          />

          <Route
            path="*"
            element={
              <Navigate to="/technician" replace />
            }
          />

        </Route>

      </Route>


      {/* Global fallback */}

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />

    </Routes>
  );
};

export default App;