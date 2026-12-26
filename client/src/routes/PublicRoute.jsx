import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PublicRoute = () => {

    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex min-h-screen
                items-center justify-center">

                <div className="h-8 w-8 animate-spin
                    rounded-full border-4 border-slate-200
                    border-t-blue-600" />

            </div>
        );
    }

    if (user) {
        return <Navigate to={`/${user.role}`} replace />;
    }

    return <Outlet />;
};

export default PublicRoute;