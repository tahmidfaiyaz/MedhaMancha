import { useState } from "react";
import { Link, useNavigate } from "react-router";
import useAuth from "../../hooks/useAuth";
import getApiError from "../../utils/getApiError";
import { LEVEL_OPTIONS, GROUP_OPTIONS, BOARD_OPTIONS } from "../../constants/academic";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import Alert from "../../components/Alert";

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: "", email: "", password: "", confirmPassword: "",
        boardCode: "", level: "", group: ""
    });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    function field(name) {
        return { name, value: form[name], onChange: event => setForm(previous => ({ ...previous, [name]: event.target.value })), disabled: busy, required: true };
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        if (form.password.length < 10 || new TextEncoder().encode(form.password).length > 72) {
            setError("Password must have at least 10 characters and at most 72 UTF-8 bytes.");
            return;
        }
        setBusy(true);
        try {
            const { name, email, password, confirmPassword, boardCode, level, group } = form;
            await register({ name, email, password, confirmPassword, academicProfile: { boardCode, level, group } });
            navigate("/login", { replace: true, state: { registered: true } });
        } catch (error) {
            setError(getApiError(error));
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <h1 className="text-3xl font-bold text-brand-700">Create account</h1>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <Alert message={error} />
                <FormField label="Full name" autoComplete="name" maxLength={100} {...field("name")} />
                <FormField label="Email address" type="email" autoComplete="email" {...field("email")} />
                <FormField label="Password" type="password" minLength={10} autoComplete="new-password" {...field("password")} />
                <FormField label="Confirm password" type="password" autoComplete="new-password" {...field("confirmPassword")} />
                <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Academic level" options={LEVEL_OPTIONS} {...field("level")} />
                    <FormField label="Group" options={GROUP_OPTIONS} {...field("group")} />
                </div>
                <FormField label="Education board" options={BOARD_OPTIONS} {...field("boardCode")} />
                <Button type="submit" loading={busy} className="w-full">Register</Button>
            </form>
            <p className="mt-6 text-center text-sm">Already registered? <Link to="/login" className="font-semibold text-brand-700">Login</Link></p>
        </>
    );
}
