import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Page, Panel, Field, Area, Button, useData, useAction, Feedback, useAuth, request, query, readFile } from "../module1Shared";
import { DiscussionStats } from "./ForumActions";
export default function DiscussionForum() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [q,setQ] = useState("");
    const [filter,setFilter] = useState("");
    const [show,setShow] = useState(false);
    const [title,setTitle] = useState("");
    const [body,setBody] = useState("");
    const [course,setCourse] = useState("");
    const [subject,setSubject] = useState("");
    const [file,setFile] = useState(null);
    const action = useAction();
    const posts = useData(query("/forum/discussions", { q, curriculum: filter }));
    const access = useData("/forum/access");
    const warnings = useData("/forum/warnings");
    const plan = useData(user.role === "student" ? "/study-plans/me" : null);
    const tracks = (plan.data?.tracks || []).filter(t => !t.privateCurriculum);
    const curriculum = tracks.find(t => t._id === course);
    const subjects = curriculum?.courses || [];
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            const screenshot = file ? await readFile(file, 1024*1024) : "";
            const post = await request("post", "/forum/discussions", { title, body, curriculum: curriculum?.curriculum || user.academicProfile?.level || "", subject, screenshot });
            navigate(`/discussion-forum/${post._id}`);
        });
    }
    return <Page title="Student discussion forum">
        <Feedback action={action} error={posts.error || access.error || warnings.error}/>
        {warnings.data?.map(w => <Panel key={w._id}><strong>Forum warning</strong><p>{w.reviewNote}</p></Panel>)}
        <Panel>
            <div className="flex flex-wrap justify-between gap-2"><h2 className="font-semibold">Academic doubts</h2><div className="flex gap-2">{user.role === "student" && <Button onClick={() => setShow(!show)}>{show ? "Cancel" : "Ask a question"}</Button>}{access.data?.canModerate && <Link className="primary-link" to="/forum-moderation">Moderation</Link>}</div></div>
            <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Search discussions" placeholder="Search academic doubts..." value={q} onChange={setQ}/>
            <Field label="Filter curriculum" value={filter} onChange={setFilter} options={["SSC","HSC","IAL","IGCSE","SAT","IELTS","TOEFL","GRE","PTE"].map(v => ({value:v,label:v}))}/>
            </div>
        </Panel>
        {show && <Panel><form onSubmit={save} className="space-y-3">
            <Field label="Question title" value={title} onChange={setTitle} required/>
            <Area label="Explain your doubt (optional)" value={body} onChange={setBody}/>
            {tracks.length > 0 && <Field label="Use a saved study curriculum (optional)" value={course} options={tracks.map(t => ({value:t._id,label:t.curriculum}))} onChange={v => {setCourse(v);setSubject("");}}/>}
            {subjects.length > 0 && <Field label="Choose a saved subject" options={subjects.map(s => ({value:s.name,label:s.name}))} value={subject} onChange={setSubject}/>}
            <Field label="Subject name (optional, public)" value={subject} onChange={setSubject}/>
            <label className="block">Screenshot (PNG/JPEG, max 1 MB)<input className="form-input" type="file" accept="image/png,image/jpeg" onChange={e => setFile(e.target.files[0] || null)}/></label>
            <p className="text-xs text-slate-500">Posts and attached screenshots are visible to forum users. Do not include private information.</p>
            <Button type="submit" loading={action.busy}>Post question</Button>
        </form></Panel>}
        <div className="space-y-3">
            {(posts.data || []).map(post => <Link key={post._id} to={`/discussion-forum/${post._id}`} className="block rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600">
                <p className="text-xs text-slate-500">{post.authorId?.name || "Former user"} · {[post.curriculum, post.subject].filter(Boolean).join(" · ") || "General"} · {new Date(post.createdAt).toLocaleDateString()}</p>
                <h2 className="mt-2 text-lg font-semibold text-brand-700">{post.title}</h2>
                {post.body && <p className="mt-1 line-clamp-3 whitespace-pre-wrap break-words text-sm text-slate-700">{post.body}</p>}
                {post.hasScreenshot && <p className="mt-2 text-xs text-slate-500">Screenshot attached</p>}
                <div className="mt-3"><DiscussionStats votes={post.upvoteCount} replies={post.replyCount} verified={post.verified}/></div>
            </Link>)}
        </div>
        {posts.data?.length === 0 && <p>No discussions yet.</p>}
    </Page>;
}
