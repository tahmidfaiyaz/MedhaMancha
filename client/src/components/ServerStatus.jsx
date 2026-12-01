import { useState } from "react";
import { checkHealth } from "../api/healthApi";

function ServerStatus() {
    const [status, setStatus] = useState("idle");

    const [message, setMessage] = useState(
        "Click the button to test the backend."
    );

    const [database, setDatabase] = useState("unknown");

    const handleCheck = async () => {
        setStatus("loading");
        setMessage("Checking server and database...");
        setDatabase("unknown");

        try {
            const data = await checkHealth();

            if (!data.success) {
                throw new Error("Unexpected server response");
            }

            setStatus("success");
            setMessage(data.message);
            setDatabase(data.database || "unknown");

        } catch (error) {
            setStatus("error");

            setMessage(
                error.response?.data?.message ||
                "Could not connect to the backend."
            );

            setDatabase(
                error.response?.data?.database || "unknown"
            );

            console.error(error);
        }
    };

    return (
        <section className="status-card">
            <h2>System Health</h2>

            <p className={`status-message ${status}`}>
                {message}
            </p>

            <p>
                <strong>Database: </strong>

                <span
                    className={
                        database === "connected"
                            ? "status-message success"
                            : "status-message"
                    }
                >
                    {database}
                </span>
            </p>

            <button
                onClick={handleCheck}
                disabled={status === "loading"}
            >
                {status === "loading"
                    ? "Checking..."
                    : "Check Backend Connection"}
            </button>
        </section>
    );
}

export default ServerStatus;