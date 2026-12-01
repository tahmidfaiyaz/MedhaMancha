import { useState } from "react";
import { checkHealth } from "../api/healthApi";

function ServerStatus() {
    const [status, setStatus] = useState("idle");
    const [message, setMessage] = useState(
        "Click the button to test the backend."
    );

    const handleCheck = async () => {
        setStatus("loading");
        setMessage("Connecting to backend...");

        try {
            const data = await checkHealth();

            if (!data.success) {
                throw new Error("Unexpected server response");
            }

            setStatus("success");
            setMessage(data.message);
        } catch (error) {
            setStatus("error");
            setMessage("Could not connect to the backend.");

            console.error(error);
        }
    };

    return (
        <section className="status-card">
            <h2>Backend Connection</h2>

            <p className={`status-message ${status}`}>
                {message}
            </p>

            <button
                onClick={handleCheck}
                disabled={status === "loading"}
            >
                {status === "loading"
                    ? "Connecting..."
                    : "Check Backend Connection"}
            </button>
        </section>
    );
}

export default ServerStatus;