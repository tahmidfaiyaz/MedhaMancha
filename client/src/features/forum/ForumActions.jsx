// Small line icons; no emoji or icon-library dependency.
export function ForumIcon({ name }) {
    return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {name === "up" && <path d="M12 19V5M5 12l7-7 7 7"/>}
        {name === "reply" && <path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 0 1-1-5 9 9 0 0 1 18 0Z"/>}
        {name === "flag" && <path d="M5 21V4c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>}
        {name === "check" && <path d="m5 12 4 4L19 6"/>}
        {name === "back" && <path d="M20 12H4m7-7-7 7 7 7"/>}
    </svg>;
}

export function VoteButton({ count, voted, disabled, onClick }) {
    return <button type="button" aria-pressed={voted} aria-label={`${voted ? "Undo upvote" : "Upvote reply"}; ${count} upvotes`} title={voted ? "Undo upvote" : "Upvote reply"} disabled={disabled} onClick={onClick}
        className={`inline-flex min-w-16 items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors disabled:opacity-50 ${voted ? "border-blue-300 bg-blue-100 text-blue-800" : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-800"}`}>
        <ForumIcon name="up"/><span>{count}</span>
    </button>;
}

export function DiscussionStats({ votes, replies, verified }) {
    return <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-slate-700" title="Total upvotes on visible replies"><ForumIcon name="up"/><strong>{votes ?? 0}</strong> answer upvotes</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-slate-700"><ForumIcon name="reply"/><strong>{replies ?? 0}</strong> {replies === 1 ? "reply" : "replies"}</span>
        {verified && <span className="inline-flex items-center gap-1 text-green-700"><ForumIcon name="check"/> Verified answer</span>}
    </div>;
}
