import { useState } from "react";
import { Link, useLocation } from "react-router";
import useAuth from "../../hooks/useAuth";
import getApiError from "../../utils/getApiError";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import Alert from "../../components/Alert";

export default function Login() {
    const { login } = useAuth();
    const location = useLocation();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setBusy(true);
        setError("");
        try {
            await login({ email, password });
        } catch (error) {
            setError(getApiError(error));
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <h1 className="text-3xl font-bold text-brand-700">Welcome</h1>
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <Alert success message={location.state?.registered ? "Registration successful. Please log in." : ""} />
                <Alert message={error} />
                <FormField label="Email address" type="email" autoComplete="email" value={email}
                    onChange={event => setEmail(event.target.value)} disabled={busy} required />
                <FormField label="Password" type="password" autoComplete="current-password" value={password}
                    onChange={event => setPassword(event.target.value)} disabled={busy} required />
                <Button type="submit" loading={busy} className="w-full">Login</Button>
            </form>
            <p className="mt-6 text-center text-sm">New to MedhaMancha? <Link to="/register" className="font-semibold text-brand-700">Register</Link></p>
        </>
    );
}
