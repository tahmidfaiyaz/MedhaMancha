import { useState } from "react";
import { Link, useParams } from "react-router";
import { Page, Panel, Area, Button, useData, useAction, Feedback, useAuth, request } from "../module1Shared";
import { ForumIcon, VoteButton, DiscussionStats } from "./ForumActions";

export default function DiscussionDetails() {
    const { id } = useParams();
    const { user } = useAuth();
    const data = useData(`/forum/discussions/${id}`);
    const action = useAction();
    const [body, setBody] = useState("");
    const [report, setReport] = useState(null);
    const [reason, setReason] = useState("");
    const verified = user.role === "educator" && user.educatorProfile?.verificationStatus === "verified";
    const post = data.data?.post;
    const replies = data.data?.replies || [];
    const votes = data.data?.upvoteCount ?? replies.reduce((total, r) => total + r.upvotes.length, 0);
    const replyCount = data.data?.replyCount ?? replies.length;

    // Keep existing API routes. Refresh after a successful mutation.
    function change(method, path, payload, message) {
        action.run(async () => {
            await request(method, path, payload);
            data.reload();
        }, message);
    }
    function reply(e) {
        e.preventDefault();
        action.run(async () => {
            await request("post", `/forum/discussions/${id}/replies`, { body });
            setBody("");
            data.reload();
        }, "Reply posted");
    }
    function submitReport(e) {
        e.preventDefault();
        action.run(async () => {
            await request("post", "/forum/reports", { ...report, reason });
            setReport(null);
            setReason("");
        }, "Report submitted");
    }
    function reportControl(targetType, targetId) {
        const open = report?.targetType === targetType && report?.targetId === targetId;
        return <>
            <button type="button" aria-expanded={open} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800" onClick={() => { setReport(open ? null : { targetType, targetId }); setReason(""); }}><ForumIcon name="flag"/> Report {targetType === "discussion" ? "post" : "reply"}</button>
        </>;
    }
    function reportForm(targetType, targetId) {
        if (report?.targetType !== targetType || report?.targetId !== targetId) return null;
        return <form onSubmit={submitReport} className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <Area label={`Why are you reporting this ${targetType}?`} value={reason} onChange={setReason} required/>
            <div className="flex items-center gap-3"><Button type="submit" loading={action.busy}>Submit report</Button><button type="button" className="text-sm underline" onClick={() => setReport(null)}>Cancel</button></div>
        </form>;
    }
    return <Page title="Discussion">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline" to="/discussion-forum"><ForumIcon name="back"/> Back to forum</Link>
        <Feedback action={action} error={data.error}/>
        {post && <>
            <Panel>
                <p className="text-xs text-slate-500">{post.authorId?.name || "Former user"} · {[post.curriculum, post.subject].filter(Boolean).join(" · ") || "General"} · {new Date(post.createdAt).toLocaleDateString()}</p>
                <h2 className="text-xl font-bold">{post.title}</h2>
                <p className="whitespace-pre-wrap break-words">{post.body}</p>
                {post.screenshot && <img className="max-h-80 max-w-full rounded border" src={post.screenshot} alt="Attached question screenshot"/>}
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <DiscussionStats votes={votes} replies={replyCount} verified={data.data?.verified ?? replies.some(r => r.verifiedBy)}/>
                    {reportControl("discussion", post._id)}
                </div>
                {reportForm("discussion", post._id)}
            </Panel>
            <Panel>
                <form onSubmit={reply} className="space-y-3">
                    <Area label="Your answer" value={body} onChange={setBody} required/>
                    <Button type="submit" loading={action.busy}>Post reply</Button>
                </form>
            </Panel>
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <h2 className="border-b border-slate-200 px-5 py-3 font-semibold">{replyCount} {replyCount === 1 ? "reply" : "replies"}</h2>
                {replyCount > replies.length && <p className="px-5 pt-3 text-xs text-slate-500">Showing the first {replies.length} replies.</p>}
                {replies.length === 0 && <p className="p-5 text-sm text-slate-500">No replies yet. Be the first to help.</p>}
                {replies.map(r => {
                    const voted = r.upvotes.includes(user._id);
                    return <article key={r._id} className="border-b border-slate-100 px-5 py-4 last:border-b-0">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                            <strong>{r.authorId?.name || "Former user"}</strong>
                            <span className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</span>
                            {r.verifiedBy && <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-800"><ForumIcon name="check"/> Verified Correct · {r.verifiedBy.name}</span>}
                        </div>
                        <p className="my-3 whitespace-pre-wrap break-words">{r.body}</p>
                        <div className="flex flex-wrap items-center gap-2">
                            <VoteButton count={r.upvotes.length} voted={voted} disabled={action.busy} onClick={() => change("patch", `/forum/replies/${r._id}/vote`, { upvote: !voted }, "")}/>
                            {verified && <button type="button" disabled={action.busy} className="rounded-full border border-green-200 px-3 py-1.5 text-xs font-semibold text-green-800 hover:bg-green-50 disabled:opacity-50" onClick={() => change("patch", `/forum/replies/${r._id}/verify`, { correct: !r.verifiedBy }, "Verification saved")}>{r.verifiedBy ? "Remove verification" : "Mark Verified Correct"}</button>}
                            {reportControl("reply", r._id)}
                        </div>
                        {reportForm("reply", r._id)}
                    </article>;
                })}
            </section>
        </>}
    </Page>;
}
