
import { Routes, Route, Navigate } from "react-router-dom";

// Authentication
import Login from "./pages/auth/Login";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

// Layouts
import AdminLayout from "./layouts/AdminLayout";
import EmployeeLayout from "./layouts/EmployeeLayout";

// Dashboards
import AdminDashboard from "./pages/admin/AdminDashboard";
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import TechnicianDashboard from "./pages/technician/TechnicianDashboard";

// Temporary placeholder component
const Placeholder = ({ title }) => {

    return (

        <div className="rounded-xl border
            border-zinc-200 bg-white p-8">

            <h1 className="text-2xl font-semibold
                text-zinc-900">

                {title}

            </h1>

            <p className="mt-2 text-sm text-zinc-500">

                This module will be implemented later.

            </p>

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

            {/* ============================== */}
            {/* PUBLIC ROUTES                  */}
            {/* ============================== */}

            <Route element={<PublicRoute />}>

                <Route
                    path="/login"
                    element={<Login />}
                />

            </Route>

            {/* ============================== */}
            {/* ADMIN ROUTES                   */}
            {/* ============================== */}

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
                        element={
                            <Placeholder title="All Tickets" />
                        }
                    />

                    <Route
                        path="technicians"
                        element={
                            <Placeholder title="Technicians" />
                        }
                    />

                    <Route
                        path="employees"
                        element={
                            <Placeholder title="Employees" />
                        }
                    />

                    <Route
                        path="analytics"
                        element={
                            <Placeholder title="Analytics" />
                        }
                    />

                    <Route
                        path="settings"
                        element={
                            <Placeholder title="Settings" />
                        }
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/admin" replace />}
                    />

                </Route>

            </Route>

            {/* ============================== */}
            {/* EMPLOYEE ROUTES                */}
            {/* ============================== */}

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
                        element={
                            <Placeholder title="Raise Ticket" />
                        }
                    />

                    <Route
                        path="tickets"
                        element={
                            <Placeholder title="My Tickets" />
                        }
                    />

                    <Route
                        path="helpdesk"
                        element={
                            <Placeholder title="AI Helpdesk" />
                        }
                    />

                    <Route
                        path="notifications"
                        element={
                            <Placeholder title="Notifications" />
                        }
                    />

                    <Route
                        path="profile"
                        element={
                            <Placeholder title="My Profile" />
                        }
                    />

                    <Route
                        path="*"
                        element={
                            <Navigate to="/employee" replace />
                        }
                    />

                </Route>

            </Route>

            {/* ============================== */}
            {/* TECHNICIAN ROUTES              */}
            {/* ============================== */}

            <Route
                element={
                    <ProtectedRoute allowedRoles={["technician"]} />
                }
            >

                <Route
                    path="/technician"
                    element={<TechnicianDashboard />}
                />

            </Route>

            {/* ============================== */}
            {/* INVALID ROUTES                 */}
            {/* ============================== */}

            <Route
                path="*"
                element={<Navigate to="/login" replace />}
            />

        </Routes>

    );

};

export default App;
