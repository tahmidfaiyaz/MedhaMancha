import { useState } from "react";
import { Link } from "react-router";
import { Page, Panel, Area, Button, Feedback, useData, useAction, useAuth, request } from "../module1Shared";
export default function ForumModeration() {
    const { user } = useAuth();
    const admin = user.role === "admin";
    const access = useData("/forum/access");
    const reports = useData(access.data?.canModerate ? "/forum/reports" : null);
    const educators = useData(admin ? "/forum/educators" : null);
    const action = useAction();
    const [notes,setNotes] = useState({});
    function update(path,payload) { action.run(async () => { await request("patch",path,payload); reports.reload(); educators.reload(); }); }
    return <Page title="Forum moderation">
        <Link className="primary-link" to="/discussion-forum">Back to forum</Link>
        <Feedback action={action} error={access.error || reports.error || educators.error}/>
        {access.data && !access.data.canModerate && <Panel><p>Designated moderators and administrators only.</p></Panel>}
        {access.data?.canModerate && <>
            {admin && <Panel><h2 className="font-semibold">Moderator permissions</h2>{(educators.data||[]).map(e => <div key={e._id} className="flex items-center justify-between gap-2"><span>{e.name}</span><Button disabled={action.busy} onClick={() => update(`/forum/moderators/${e._id}`, {enabled:!e.moderator})}>{e.moderator?"Revoke moderator":"Assign moderator"}</Button></div>)}</Panel>}
            <Panel><h2 className="font-semibold">Reported content</h2>{reports.data?.length === 0 && <p>No reports yet.</p>}</Panel>
            {(reports.data||[]).map(r => <Panel key={r._id}><strong>{r.targetType} · {r.status}</strong><p>Reporter: {r.reporterId?.name}</p><p>Reason: {r.reason}</p><p>Author: {r.target?.authorId?.name}</p><p className="whitespace-pre-wrap">{r.target?.title} {r.target?.body}</p>
                {r.status === "pending" && <><Area label="Moderation reason (required for warning/removal)" value={notes[r._id]||""} onChange={v=>setNotes(old=>({...old,[r._id]:v}))}/><div className="flex flex-wrap gap-2">{[["dismissed","Dismiss"],["removed","Remove content"],["warned","Issue warning"]].map(([status,label])=><Button key={status} disabled={action.busy || (status!=="dismissed" && !notes[r._id]?.trim())} onClick={()=>update(`/forum/reports/${r._id}`,{status,reviewNote:notes[r._id]||""})}>{label}</Button>)}</div></>}
                {r.reviewNote && <p>Decision: {r.reviewNote}</p>}
                {admin && r.warnedUserId && r.target?.authorId?.accountStatus === "active" && <Button disabled={action.busy} onClick={()=>{if(window.confirm("Suspend this user? At least two warnings are required.")) update(`/forum/suspend/${r.warnedUserId}`,{});}}>Suspend repeated offender</Button>}
            </Panel>)}
        </>}
    </Page>;
}
