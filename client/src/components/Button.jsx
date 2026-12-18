export default function Button({ children, loading = false, disabled = false, type = "button", variant = "primary", className = "", ...props }) {
    return (
        <button {...props} type={type} aria-busy={loading} disabled={disabled || loading}
            className={(variant === "secondary" ? "secondary-link " : "primary-link ") + className}>
            {loading ? "Please wait…" : children}
        </button>
    );
}
