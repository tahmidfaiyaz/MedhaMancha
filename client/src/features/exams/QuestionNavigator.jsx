import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Panel } from "../module1Shared";

export default function QuestionNavigator({ questions, answers, currentIndex, onSelect }) {
    const [navigatorOpen, setNavigatorOpen] = useState(false);
    const answeredIds = new Set(answers.filter(a => a.selectedOptionKey).map(a => a.questionId));
    const answeredCount = questions.filter(q => answeredIds.has(q.questionId)).length;
    const progress = questions.length ? (answeredCount / questions.length) * 100 : 0;

    return (
        <Panel>
            <h2 className="hidden font-semibold lg:block">Question navigator</h2>
            <button type="button" aria-expanded={navigatorOpen} aria-controls="question-list"
                className="flex w-full items-center justify-between font-bold lg:hidden"
                onClick={() => setNavigatorOpen(!navigatorOpen)}>
                Jump to question
                <ChevronDown size={19} className={navigatorOpen ? "rotate-180" : ""} />
            </button>
            <div id="question-list" className={`${navigatorOpen ? "grid" : "hidden"} grid-cols-5 gap-2 lg:grid lg:grid-cols-4`}>
                {questions.map((item, index) => {
                    const answered = answeredIds.has(item.questionId);
                    const isCurrent = index === currentIndex;
                    const className = isCurrent
                        ? "border-brand-700 bg-brand-700 text-white"
                        : answered
                          ? "border-green-300 bg-green-100 text-green-800"
                          : "bg-white text-slate-700 hover:border-brand-600";
                    return (
                        <button
                            key={item.questionId}
                            type="button"
                            aria-current={isCurrent ? "step" : undefined}
                            onClick={() => {
                                onSelect(index);
                                setNavigatorOpen(false);
                            }}
                            className={`rounded-lg border px-2 py-2 text-sm font-semibold ${className}`}
                            aria-label={`Go to question ${index + 1}${answered ? ", answered" : ""}`}
                        >
                            {index + 1}
                        </button>
                    );
                })}
            </div>
            <div>
                <div className="mb-2 flex justify-between text-sm">
                    <span>Answered</span>
                    <strong>
                        {answeredCount} /{" "}
                        {questions.length}
                    </strong>
                </div>
                <div
                    className="h-2 overflow-hidden rounded-full bg-slate-200"
                    role="progressbar"
                    aria-label="Questions answered"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={Math.round(progress)}
                >
                    <div
                        className="h-full rounded-full bg-brand-600 transition-all"
                        style={{
                            width: `${progress}%`,
                        }}
                    />
                </div>
            </div>
            <div className={`${navigatorOpen ? "flex flex-wrap gap-3" : "hidden"} text-xs text-slate-600 lg:block lg:space-y-1`}>
                <p>
                    <span className="mr-2 inline-block h-3 w-3 rounded bg-brand-700" />
                    Current
                </p>
                <p>
                    <span className="mr-2 inline-block h-3 w-3 rounded bg-green-200" />
                    Answered
                </p>
                <p>
                    <span className="mr-2 inline-block h-3 w-3 rounded border border-slate-300 bg-white" />
                    Unanswered
                </p>
            </div>
        </Panel>
    );
}
