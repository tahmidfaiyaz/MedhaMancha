import { useState } from "react";
import useAuth from "../hooks/useAuth";
import { LEVEL_OPTIONS, GROUP_OPTIONS, BOARD_OPTIONS } from "../constants/academic";
import getApiError from "../utils/getApiError";
import FormField from "../components/FormField";
import Button from "../components/Button";
import Alert from "../components/Alert";

export default function Profile() {
    const { user, updateProfile } = useAuth();
    const [name, setName] = useState(user.name);
    const [academicProfile, setAcademicProfile] = useState({
        boardCode: user.academicProfile?.boardCode || "",
        level: user.academicProfile?.level || "",
        group: user.academicProfile?.group || ""
    });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setBusy(true);
        setError("");
        setMessage("");
        try {
            await updateProfile(user.role === "student" ? { name, academicProfile } : { name });
            setMessage("Profile updated successfully");
        } catch (error) {
            setError(getApiError(error));
        } finally {
            setBusy(false);
        }
    }

    function academicField(key) {
        return { value: academicProfile[key], disabled: busy, required: true,
            onChange: event => setAcademicProfile(previous => ({ ...previous, [key]: event.target.value })) };
    }

    return (
        <main className="mx-auto max-w-lg px-4 py-10">
            <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-9">
                <h1 className="text-3xl font-extrabold">My profile</h1>
                <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
                    <Alert message={error} />
                    <Alert message={message} success />
                    <FormField label="Name" value={name} onChange={event => setName(event.target.value)} required maxLength={100} disabled={busy} />
                    <FormField label="Email" value={user.email} disabled />
                    <FormField label="Role" value={user.role} disabled />
                    {user.role === "student" && <>
                        <FormField label="Academic level" options={LEVEL_OPTIONS} {...academicField("level")} />
                        <FormField label="Group" options={GROUP_OPTIONS} {...academicField("group")} />
                        <FormField label="Education board" options={BOARD_OPTIONS} {...academicField("boardCode")} />
                    </>}
                    <Button type="submit" className="w-full" loading={busy}>Save changes</Button>
                </form>
            </section>
        </main>
    );
}
