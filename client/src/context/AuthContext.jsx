
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../api/axios";
import notify from "../utils/notify";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore existing session

    useEffect(() => {

        let cancelled = false;

        const restoreSession = async () => {

            const token = localStorage.getItem("itsm_token");

            if (!token) {

                setLoading(false);
                return;

            }

            try {

                const response = await api.get("/auth/me");

                if (!cancelled) {

                    setUser(response.data.user);

                }

            } catch {

                if (!cancelled) {

                    localStorage.removeItem("itsm_token");
                    setUser(null);

                }

            } finally {

                if (!cancelled) {

                    setLoading(false);

                }

            }

        };

        restoreSession();

        return () => {

            cancelled = true;

        };

    }, []);

    // Save authentication session

    const saveSession = (data) => {

        localStorage.setItem("itsm_token", data.token);

        setUser(data.user);

        return data.user;

    };

    // Email and password login

    const login = async (credentials) => {

        const response = await api.post(
            "/auth/login",
            credentials
        );

        return saveSession(response.data);

    };

    // Google login

    const googleLogin = async (credential) => {

        const response = await api.post(
            "/auth/google",
            { credential }
        );

        return saveSession(response.data);

    };

    // Logout

    const logout = () => {

        localStorage.removeItem("itsm_token");

        setUser(null);

        notify.success(
            "Logout successful",
            "You have been signed out successfully."
        );

    };

    return (

        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                googleLogin,
                logout
            }}
        >

            {children}

        </AuthContext.Provider>

    );

};

export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {

        throw new Error(
            "useAuth must be used within AuthProvider"
        );

    }

    return context;

};

export default AuthContext;
