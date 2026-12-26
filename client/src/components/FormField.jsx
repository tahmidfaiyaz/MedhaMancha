import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function FormField({ label, options, ...props }) {
    const id = useId();
    const [visible, setVisible] = useState(false);
    const password = props.type === "password";
    return (
        <div className="min-w-0 space-y-2">
            <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
            {options ? (
                <select {...props} id={id} className="form-input">
                    <option value="">Select…</option>
                    {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
            ) : password ? (
                <div className="relative">
                    <input {...props} type={visible ? "text" : "password"} id={id} className="form-input pr-12" />
                    <button type="button" disabled={props.disabled} aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
                        className="absolute inset-y-0 right-0 px-3 text-slate-500 hover:text-brand-700"
                        onClick={() => setVisible(!visible)}>
                        {visible ? <EyeOff size={20}/> : <Eye size={20}/>}
                    </button>
                </div>
            ) : <input {...props} id={id} className="form-input" />}
        </div>
    );
}
