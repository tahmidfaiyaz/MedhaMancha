export default function Alert({ message, success = false }) {
    if (!message) return null;
    return <p role={success ? "status" : "alert"} className={"rounded-lg border p-3 text-sm " +
        (success ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800")}>{message}</p>;
}
