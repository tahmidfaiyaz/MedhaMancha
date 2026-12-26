import { useState } from "react";
import { Link, useLocation } from "react-router";
import { module1Routes } from "../../features/module1Registry";
import useAuth from "../../hooks/useAuth";
import getApiError from "../../utils/getApiError";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import Alert from "../../components/Alert";

export default function Login() {
    const { login } = useAuth();
    const location = useLocation();
    const tool = module1Routes.find(item => item.path === location.state?.tool);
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
            <h1 className="text-3xl font-extrabold">Welcome back</h1>
            <p className="mt-2 text-slate-600">{tool ? "Log in to open " + tool.title + "." : "Log in to your MedhaMancha account."}</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <Alert success message={location.state?.registered ? "Registration successful. Please log in." : ""} />
                <Alert message={error} />
                <FormField label="Email address" type="email" autoComplete="email" value={email}
                    onChange={event => setEmail(event.target.value)} disabled={busy} required />
                <FormField label="Password" type="password" autoComplete="current-password" value={password}
                    onChange={event => setPassword(event.target.value)} disabled={busy} required />
                <Button type="submit" loading={busy} className="w-full">Log in</Button>
            </form>
            <p className="mt-6 text-center text-sm">New to MedhaMancha? <Link to="/register" state={{ tool: tool?.path }} className="font-semibold text-brand-700">Register</Link></p>
        </>
    );
}
