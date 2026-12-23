// MedhaBot page: ask study questions and reopen saved chats.

import { useEffect, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api from "../../api/axios";
import {
    AcademicPicker,
    Button,
    Feedback,
    Page,
    Panel,
    get,
    request,
    useAction,
    useData,
} from "../module1Shared";
import ChatMessage from "./ChatMessage";
import { Link } from "react-router";

const MODES = [
    { value: "solution", label: "Step-by-step solution" },
    { value: "summary", label: "Concept summary" },
];

export default function MedhaBot() {
    // Saved chats shown in the side list
    const chats = useData("/medhabot/chats");
    // The open chat (null means a new chat)
    const [chat, setChat] = useState(null);
    // Form values
    const [subjectId, setSubjectId] = useState("");
    const [mode, setMode] = useState("solution");
    const [question, setQuestion] = useState("");
    // One action for asking, another for opening and deleting chats
    const asking = useAction();
    const managing = useAction();
    const busy = asking.busy || managing.busy;
    // These point to elements on the page so we can scroll to them
    const panelRef = useRef(null); // the whole chat panel
    const messagesRef = useRef(null); // the scrollable conversation box
    const lastQuestionRef = useRef(null); // the newest question in the box

    // Scroll when a chat opens, a question is sent or an answer arrives
    useEffect(() => {
        if (!chat && !asking.busy) return;

        const box = messagesRef.current;
        if (asking.busy) {
            box.scrollTop = box.scrollHeight; // show the "thinking" text
        } else {
            box.scrollTop = lastQuestionRef.current.offsetTop; // show the newest question, with its answer below
        }

        // Move the page only if part of the chat panel is off the screen
        panelRef.current.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
        });
    }, [chat, asking.busy]);

    function askQuestion(event) {
        event.preventDefault(); // stop the browser from reloading the page

        asking.run(async () => {
            // AI answers are slow, so wait up to 60 seconds instead of the usual 10
            const response = await api.post(
                "/api/v1/medhabot/ask",
                { chatId: chat?._id, subjectId, mode, question },
                { timeout: 60000 },
            );
            setChat(response.data.data);
            setQuestion("");
            chats.reload();
        }, "");
    }

    function openChat(chatId) {
        managing.run(
            async () => setChat(await get(`/medhabot/chats/${chatId}`)),
            "",
        );
    }

    function deleteChat(chatId) {
        if (!window.confirm("Delete this chat?")) return;

        managing.run(async () => {
            await request("delete", `/medhabot/chats/${chatId}`);
            if (chat?._id === chatId) setChat(null);
            chats.reload();
        }, "Chat deleted");
    }

    // Not premium, or the list could not be loaded
    if (chats.error) {
        return (
            <Page title="MedhaBot">
                <Panel>
                    <Feedback error={chats.error} />
                    <Link to="/student/subscription" className="primary-link">
                        View subscription
                    </Link>
                </Panel>
            </Page>
        );
    }

    return (
        <Page title="MedhaBot">
            <p className="text-slate-600">
                Your AI study assistant. Paste a difficult question and get a
                simple explanation.
            </p>

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
                <Panel>
                    <Button
                        className="w-full"
                        disabled={busy}
                        onClick={() => setChat(null)}
                    >
                        <Plus size={18} /> New chat
                    </Button>
                    <Feedback action={managing} />
                    {chats.data && (
                        <ChatList
                            chats={chats.data}
                            openId={chat?._id}
                            disabled={busy}
                            onOpen={openChat}
                            onDelete={deleteChat}
                        />
                    )}
                </Panel>

                <div ref={panelRef} className="min-w-0 scroll-my-3">
                    <Panel>
                        {chat ? (
                            <h2 className="border-b pb-4 font-semibold">
                                {chat.subjectId.name}
                            </h2>
                        ) : (
                            <AcademicPicker
                                subjectId={subjectId}
                                onSubject={setSubjectId}
                                showChapter={false}
                            />
                        )}

                        <div
                            ref={messagesRef}
                            tabIndex={0}
                            role="region"
                            aria-label="Conversation"
                            className="relative max-h-[max(16rem,calc(100dvh-25rem))] space-y-4 overflow-y-auto empty:hidden"
                        >
                            {chat?.messages.map((message, index) => (
                                <div
                                    key={index}
                                    ref={
                                        index === chat.messages.length - 2
                                            ? lastQuestionRef
                                            : null
                                    }
                                >
                                    <ChatMessage
                                        role={message.role}
                                        content={message.content}
                                    />
                                </div>
                            ))}
                            {asking.busy && (
                                <>
                                    <ChatMessage role="user" content={question} />
                                    <p className="text-sm text-slate-600">
                                        MedhaBot is thinking...
                                    </p>
                                </>
                            )}
                        </div>

                        <form className="space-y-4" onSubmit={askQuestion}>
                            <div className="flex flex-wrap gap-2">
                                {MODES.map((item) => (
                                    <label
                                        key={item.value}
                                        className="flex cursor-pointer items-center gap-1 rounded-full border px-4 py-2 text-sm transition-colors hover:border-brand-600 has-checked:border-brand-700 has-checked:bg-emerald-50 has-checked:font-semibold"
                                    >
                                        <input
                                            type="radio"
                                            name="mode"
                                            checked={mode === item.value}
                                            onChange={() => setMode(item.value)}
                                        />
                                        {item.label}
                                    </label>
                                ))}
                            </div>
                            <textarea
                                className="form-input"
                                rows={3}
                                maxLength={2000}
                                aria-label="Your question"
                                placeholder={
                                    chat
                                        ? "Ask a follow-up question..."
                                        : "Paste your question here..."
                                }
                                value={question}
                                onChange={(event) =>
                                    setQuestion(event.target.value)
                                }
                                disabled={asking.busy}
                            />
                            <Feedback action={asking} />
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                                <Button
                                    type="submit"
                                    loading={asking.busy}
                                    disabled={
                                        busy ||
                                        !question.trim() ||
                                        (!chat && !subjectId)
                                    }
                                >
                                    Ask MedhaBot
                                </Button>
                                <p className="min-w-0 flex-1 basis-60 text-xs text-slate-600">
                                    MedhaBot can make mistakes. Check important
                                    answers with your textbook or teacher.
                                </p>
                            </div>
                        </form>
                    </Panel>
                </div>
            </div>
        </Page>
    );
}

// The list of saved chats, each with an open and a delete button
function ChatList({ chats, openId, disabled, onOpen, onDelete }) {
    if (chats.length === 0) {
        return <p className="text-sm text-slate-600">No saved chats yet.</p>;
    }

    return (
        <ul className="max-h-60 space-y-2 overflow-y-auto lg:max-h-112">
            {chats.map((item) => (
                <li
                    key={item._id}
                    className={
                        "flex items-center gap-1 rounded-xl border pr-1 pl-3 text-sm " +
                        (item._id === openId
                            ? "border-brand-700 bg-emerald-50"
                            : "hover:border-brand-600")
                    }
                >
                    <button
                        type="button"
                        className="min-w-0 flex-1 py-2 text-left"
                        disabled={disabled}
                        onClick={() => onOpen(item._id)}
                    >
                        <span className="block truncate font-semibold">
                            {item.title}
                        </span>
                        <span className="text-xs text-slate-600">
                            {item.subjectId.name}
                        </span>
                    </button>
                    <button
                        type="button"
                        className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"
                        aria-label={`Delete chat: ${item.title}`}
                        disabled={disabled}
                        onClick={() => onDelete(item._id)}
                    >
                        <Trash2 size={16} />
                    </button>
                </li>
            ))}
        </ul>
    );
}
