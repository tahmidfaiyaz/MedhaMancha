// MedhaBot page: ask study questions and reopen saved chats.

import { useEffect, useRef, useState } from "react";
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
    // Points to the "thinking" text so the page can scroll to it
    const thinkingRef = useRef(null);

    // When a question is sent, scroll down to the "thinking" text
    useEffect(() => {
        if (asking.busy) {
            thinkingRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
            });
        }
    }, [asking.busy]);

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
                <Feedback error={chats.error} />
                <Link to="/student/subscription" className="primary-link">
                    View subscription
                </Link>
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
                        + New chat
                    </Button>
                    <Feedback action={managing} />
                    <ChatList
                        chats={chats.data || []}
                        openId={chat?._id}
                        disabled={busy}
                        onOpen={openChat}
                        onDelete={deleteChat}
                    />
                </Panel>

                <Panel>
                    {chat ? (
                        <h2 className="font-semibold">{chat.subjectId.name}</h2>
                    ) : (
                        <AcademicPicker
                            subjectId={subjectId}
                            onSubject={setSubjectId}
                            showChapter={false}
                        />
                    )}

                    <div className="space-y-4">
                        {chat?.messages.map((message, index) => (
                            <ChatMessage
                                key={index}
                                role={message.role}
                                content={message.content}
                            />
                        ))}
                        {asking.busy && (
                            <>
                                <ChatMessage role="user" content={question} />
                                <p
                                    ref={thinkingRef}
                                    className="text-sm text-slate-500"
                                >
                                    MedhaBot is thinking...
                                </p>
                            </>
                        )}
                    </div>

                    <form className="space-y-4" onSubmit={askQuestion}>
                        <div className="flex flex-wrap gap-4">
                            {MODES.map((item) => (
                                <label
                                    key={item.value}
                                    className="flex items-center gap-2 text-sm"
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
                            rows={4}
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
                        <p className="text-xs text-slate-500">
                            MedhaBot can make mistakes. Check important answers
                            with your textbook or teacher.
                        </p>
                    </form>
                </Panel>
            </div>
        </Page>
    );
}

// The list of saved chats, each with an open and a delete button
function ChatList({ chats, openId, disabled, onOpen, onDelete }) {
    if (chats.length === 0) {
        return <p className="text-sm text-slate-500">No saved chats yet.</p>;
    }

    return (
        <ul className="space-y-2">
            {chats.map((item) => (
                <li
                    key={item._id}
                    className={
                        "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm " +
                        (item._id === openId
                            ? "border-brand-600 bg-slate-100"
                            : "border-slate-200")
                    }
                >
                    <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        disabled={disabled}
                        onClick={() => onOpen(item._id)}
                    >
                        <span className="block truncate font-medium">
                            {item.title}
                        </span>
                        <span className="text-xs text-slate-500">
                            {item.subjectId.name}
                        </span>
                    </button>
                    <button
                        type="button"
                        className="text-red-700"
                        aria-label={`Delete chat: ${item.title}`}
                        disabled={disabled}
                        onClick={() => onDelete(item._id)}
                    >
                        ✕
                    </button>
                </li>
            ))}
        </ul>
    );
}
