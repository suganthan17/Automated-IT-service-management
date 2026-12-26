import { useAuth } from "../../context/AuthContext";

const TechnicianDashboard = () => {

    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50 p-10">

            <h1 className="text-3xl font-bold text-slate-900">
                Technician Dashboard
            </h1>

            <p className="mt-3 text-slate-600">
                Welcome, {user?.name}
            </p>

            <button
                onClick={logout}
                className="mt-6 rounded-lg bg-blue-600
                    px-5 py-2.5 text-white"
            >
                Logout
            </button>

        </div>
    );
};

export default TechnicianDashboard;