// One chat bubble: the student's question on the right, MedhaBot's answer on the left.

import Markdown from "react-markdown";

export default function ChatMessage({ role, content }) {
    if (role === "user") {
        return (
            <div className="ml-auto max-w-[85%] whitespace-pre-wrap wrap-break-word rounded-xl bg-brand-700 px-4 py-3 text-white">
                {content}
            </div>
        );
    }

    return (
        <div className="bot-answer max-w-[95%] wrap-break-word rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Markdown>{content}</Markdown>
        </div>
    );
}
