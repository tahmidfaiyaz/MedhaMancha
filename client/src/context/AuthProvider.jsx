import { useEffect, useState } from "react";
import AuthContext from "./AuthContext";
import { loginUser, registerUser, getCurrentUser, logoutUser, updateMyProfile } from "../api/authApi";
import getApiError from "../utils/getApiError";

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionError, setSessionError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        getCurrentUser(controller.signal)
            .then(current => { if (!controller.signal.aborted) setUser(current); })
            .catch(error => {
                if (!controller.signal.aborted && ![401, 403].includes(error.response?.status)) {
                    setSessionError(getApiError(error));
                }
            })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, []);

    async function login(credentials) {
        const current = await loginUser(credentials);
        setSessionError("");
        setUser(current);
        return current;
    }

    async function logout() {
        await logoutUser();
        setUser(null);
    }

    async function updateProfile(data) {
        const current = await updateMyProfile(data);
        setUser(current);
        return current;
    }

    return (
        <AuthContext.Provider value={{
            user, loading, sessionError, login, logout,
            register: registerUser, updateProfile, isAuthenticated: Boolean(user)
        }}>
            {children}
        </AuthContext.Provider>
    );
}
