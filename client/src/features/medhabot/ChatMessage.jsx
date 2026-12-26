// One chat bubble: the student's question on the right, MedhaBot's answer on the left.

import Markdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import "katex/contrib/mhchem"; // adds support for chemial equations

function convertMaths(text) {
    return text
        .replace(/\\\[([\s\S]*?)\\\]/g, (match, formula) => {
            const oneLine = formula.replace(/\s+/g, " ").trim();
            return `$\\displaystyle ${oneLine}$`;
        })
        .replace(
            /\\\(([\s\S]*?)\\\)/g,
            (match, formula) => `$${formula.trim()}$`,
        );
}

export default function ChatMessage({ role, content }) {
    if (role === "user") {
        return (
            <div className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap wrap-break-word rounded-2xl rounded-br-md bg-brand-700 px-4 py-3 text-white">
                {content}
            </div>
        );
    }

    return (
        <div className="bot-answer max-w-[95%] overflow-x-auto wrap-break-word rounded-2xl rounded-bl-md border bg-slate-50 px-4 py-3">
            <Markdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
            >
                {convertMaths(content)}
            </Markdown>
        </div>
    );
}
