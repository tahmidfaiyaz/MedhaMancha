export default function Button({ children, loading = false, disabled = false, type = "button", className = "", ...props }) {
    return (
        <button {...props} type={type} disabled={disabled || loading}
            className={"rounded-lg bg-brand-700 px-5 py-3 font-semibold text-white hover:bg-brand-800 disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-brand-600 " + className}>
            {loading ? "Please wait…" : children}
        </button>
    );
}
