import { useId } from "react";

export default function FormField({ label, options, ...props }) {
    const id = useId();
    return (
        <div className="space-y-2">
            <label htmlFor={id} className="block text-sm font-medium">{label}</label>
            {options ? (
                <select {...props} id={id} className="form-input">
                    <option value="">Select {label.toLowerCase()}</option>
                    {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
            ) : <input {...props} id={id} className="form-input" />}
        </div>
    );
}
