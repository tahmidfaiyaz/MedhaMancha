// Shared React UI components, API requests and data/action hooks.

import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ChevronRight } from "lucide-react";
import toolInfo from "./toolInfo";
import dashboardPath from "../utils/dashboardPath";
import api from "../api/axios";
import useAuth from "../hooks/useAuth";
import getApiError from "../utils/getApiError";
import Button from "../components/Button";
import Alert from "../components/Alert";
import FormField from "../components/FormField";

// Send an API request through the existing Axios client and return its data.
export async function request(method, url, data) {
    return (await api({
        method,
        url: "/api/v1" + url,
        data
    })).data.data;
}

// Shortcut for an HTTP GET request.
export const get = url => request("get", url);

// Build query parameters without sending empty filters.
export function query(url, fields) {
    const params = new URLSearchParams(Object.entries(fields).filter(([, value]) => value !== "" && value != null));
    return url + (params.size ? "?" + params : "");
}

// Fetch data when the URL changes, and expose a reload function.
export function useData(url) {
    const [state, setState] = useState({
        url: null,
        data: null,
        error: ""
    });
    const [revision, setRevision] = useState(0);
    useEffect(() => {
        let active = true;
        if (!url)
            return () => {
                active = false;
            };
        get(url).then(data => {
            if (active)
                setState({
                    url,
                    data,
                    error: ""
                });
        }).catch(error => {
            if (active)
                setState({
                    url,
                    data: null,
                    error: getApiError(error)
                });
        });
        return () => {
            active = false;
        };
    }, [url, revision]);
    const current = state.url === url ? state : {
        data: null,
        error: ""
    };
    return {
        data: current.data,
        error: current.error,
        reload: () => setRevision(v => v + 1)
    };
}

// Run an asynchronous action with loading, success and error feedback.
export function useAction() {
    const locked = useRef(false);
    // Track whether a request is in progress.
    const [busy, setBusy] = useState(false);
    // Store the latest error message.
    const [error, setError] = useState("");
    // Store the success message.
    const [message, setMessage] = useState("");

    // Prevent duplicate submissions and clear loading state even on failure.
    async function run(fn, success = "Saved successfully") {
        if (locked.current)
            return;
        locked.current = true;
        setBusy(true);
        setError("");
        setMessage("");
        try {
            await fn();
            setMessage(success);
        }
        catch (error) {
            setError(error.response || error.request ? getApiError(error) : error.message || "Something went wrong");
        }
        finally {
            locked.current = false;
            setBusy(false);
        }
    }
    return {
        busy,
        run,
        error,
        message
    };
}

// Display API errors and successful actions.
export function Feedback({ action, error }) {
    return <>
        <Alert message={error || action?.error} />
        <Alert success message={action?.message} />
    </>;
}

// Render a consistent page wrapper and heading.
export function Page({ title, children }) {
    const { user } = useAuth();
    const { pathname } = useLocation();
    const { Icon, group } = toolInfo(pathname);
    return <main className="feature-page mx-auto max-w-6xl space-y-5 px-4 pt-7 pb-16 sm:px-6">
        <Link className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
            to={dashboardPath(user)}>Dashboard <ChevronRight size={16}/></Link>
        <div className="mb-7 flex items-center gap-4">
            <span className="tool-icon" data-group={group}><Icon size={25}/></span>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        </div>
        {children}
    </main>;
}

// Render a reusable content section.
export function Panel({ children }) {
    return <section className="min-w-0 space-y-4 rounded-2xl border bg-white p-4 shadow-xs sm:p-6">{children}</section>;
}

// Connect a shared form field to a simple value-change handler.
export function Field({ label, value, onChange, options, ...props }) {
    return <FormField
        label={label}
        value={value}
        onChange={e => onChange(e.target.value)}
        options={options}
        {...props}
    />;
}

// Render a controlled multiline text field.
export function Area({ label, value, onChange, required = false }) {
    return <label className="block text-sm font-medium">
        {label}
        <textarea
            className="form-input mt-2"
            rows={4}
            value={value}
            onChange={e => onChange(e.target.value)}
            required={required}
        />
    </label>;
}

// Convert database records into dropdown options.
export const options = rows => (rows || []).map(row => ({
    value: row._id,
    label: row.name || row.title || row.stem
}));

// Convert fixed values into readable dropdown options.
export const choices = values => values.map(value => ({
    value,
    label: value.replaceAll("_", " ")
}));

// Load subjects and chapters, filtering by the current role and profile.
export function AcademicPicker({
    subjectId,
    chapterId,
    onSubject,
    onChapter,
    chapterRequired = false,
    showChapter = true
}) {
    const { user } = useAuth();
    const subjects = useData(user.role === "student" ? query("/subjects", {
        level: user.academicProfile?.level,
        group: user.academicProfile?.group
    }) : "/subjects");
    const chapters = useData(subjectId ? query("/chapters", { subjectId }) : null);
    const rows = (subjects.data || []).filter(row => user.role !== "educator" || user.educatorProfile?.subjectIds?.includes(row._id));
    return <div className={showChapter ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
        <Field
            label="Subject"
            value={subjectId}
            options={options(rows)}
            onChange={value => {
                onSubject(value);
                onChapter?.("");
            }}
            required
        />
        {showChapter && <Field
            label="Chapter"
            value={chapterId || ""}
            options={options((chapters.data || []).filter(row => row.subjectId === subjectId))}
            onChange={onChapter}
            required={chapterRequired}
        />}
        <Alert message={subjects.error || chapters.error} />
    </div>;
}

// Convert a small selected file into a data URL for local upload.
export function readFile(file, maxBytes) {
    return new Promise((resolve, reject) => {
        if (!file || file.size > maxBytes) {
            reject(new Error("File missing or too large"));
            return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Unable to read file"));
        reader.readAsDataURL(file);
    });
}

// Open a PDF in a new tab or download the returned bytes.
export async function openPdf(url, download = false) {
    if (!download) {
        window.open("/api/v1" + url, "_blank", "noopener,noreferrer");
        return;
    }
    const response = await api.get("/api/v1" + url, { responseType: "blob" });
    const objectUrl = URL.createObjectURL(response.data);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = "document.pdf";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
}

const memberManifests = import.meta.glob("./member[1-4]Routes.jsx");

// Check whether the related member’s feature manifest is installed.
export const hasMember = number => Object.hasOwn(memberManifests, `./member${number}Routes.jsx`);

export { Button, Alert, useAuth };
