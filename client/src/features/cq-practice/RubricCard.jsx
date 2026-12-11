// Marks-distribution criteria for one CQ part, with an optional self-score picker.

export default function RubricCard({ part, value, onChange, disabled = false }) {
    const selectable = typeof onChange === "function";
    return (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
            <p className="text-sm font-semibold text-brand-700">
                Marks distribution · {part.label} ({part.marks} {part.marks === 1 ? "mark" : "marks"})
            </p>
            <ul className="space-y-2">
                {part.rubric.map(step => {
                    const chosen = value === step.score;
                    return (
                        <li key={step.score}>
                            <label
                                className={
                                    "flex gap-3 rounded-lg border p-3 text-sm " +
                                    (chosen ? "border-brand-600 bg-white" : "border-transparent") +
                                    (selectable && !disabled ? " cursor-pointer hover:border-slate-300" : "")
                                }
                            >
                                {selectable && (
                                    <input
                                        type="radio"
                                        name={`score-${part.key}`}
                                        checked={chosen}
                                        disabled={disabled}
                                        onChange={() => onChange(step.score)}
                                    />
                                )}
                                <span>
                                    <span className="font-semibold">
                                        {step.score} {step.score === 1 ? "mark" : "marks"}: {step.title}
                                    </span>
                                    <span className="block text-slate-600">
                                        {step.score === 0
                                            ? step.guideline
                                            : `Award this if your answer reaches this level: ${step.guideline}`}
                                    </span>
                                </span>
                            </label>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
