// Browse notes as a student; upload, edit or approve notes as staff.

import { useState } from "react";
import { Link } from "react-router";
import {
    Page,
    Panel,
    Field,
    Area,
    AcademicPicker,
    choices,
    useData,
    useAction,
    Feedback,
    useAuth,
    Button,
    request,
    query,
    readFile,
    openPdf,
    hasMember
} from "../module1Shared";
import { BOARD_OPTIONS } from "../../constants/academic";

const kinds = choices(["note", "summary", "cheat_sheet"]);

export default function StudyMaterials() {
    const { user } = useAuth();
    const staff = user.role !== "student";
    // Store the selected subject ID for filtering.
    const [subjectId, setSubject] = useState("");
    // Store the selected chapter ID.
    const [chapterId, setChapter] = useState("");
    const [boardCode, setBoard] = useState("");
    const [kind, setKind] = useState("");
    const [q, setQ] = useState("");
    const list = useData(query("/study-materials", {
        subjectId,
        chapterId,
        boardCode,
        materialType: kind,
        q,
        mine: staff ? 1 : ""
    }));
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);
    // Track the record being edited; null means a new record.
    const [editing, setEditing] = useState("");
    const action = useAction();

    // Send the current form values to the backend and refresh the displayed records.
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            const data = {
                chapterId,
                title,
                description,
                materialType: kind || "note",
                boardCodes: boardCode ? [boardCode] : []
            };
            if (file)
                data.fileUrl = await readFile(file, 2 * 1024 * 1024);
            await request(editing ? "patch" : "post", "/study-materials" + (editing ? "/" + editing : ""), data);
            setTitle("");
            setDescription("");
            setFile(null);
            setEditing("");
            e.target.reset();
            list.reload();
        }, "Submitted for approval");
    }
    return <Page title="Study notes & syllabus directory">
        <Panel>
            {!staff && <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">Find study materials</h2>
                <button type="button" disabled={!(subjectId || chapterId || boardCode || kind || q)}
                    className="text-sm font-bold text-brand-700 hover:underline disabled:text-slate-500 disabled:no-underline"
                    onClick={() => { setSubject(""); setChapter(""); setBoard(""); setKind(""); setQ(""); }}>Clear filters</button>
            </div>}
            <AcademicPicker
                subjectId={subjectId}
                chapterId={chapterId}
                onSubject={setSubject}
                onChapter={setChapter}
            />
            <div className="grid gap-3 sm:grid-cols-3">
                <Field
                    label="Board (optional)"
                    options={BOARD_OPTIONS}
                    value={boardCode}
                    onChange={setBoard}
                />
                <Field
                    label="Material type"
                    options={kinds}
                    value={kind}
                    onChange={setKind}
                />
                <Field
                    label="Search title"
                    value={q}
                    onChange={setQ}
                />
            </div>
        </Panel>
        <Feedback action={action} error={list.error} />
        {staff && <Panel>
            <h2 className="font-semibold">{editing ? "Edit material" : "Upload material"}</h2>
            <form onSubmit={save} className="space-y-3">
                <Field
                    label="Title"
                    value={title}
                    onChange={setTitle}
                    required
                />
                <Area
                    label="Description"
                    value={description}
                    onChange={setDescription}
                />
                <label className="block">PDF (maximum 2 MB)<input
                    className="form-input"
                    type="file"
                    accept="application/pdf"
                    onChange={e => setFile(e.target.files[0] || null)}
                    required={!editing}
                /></label>
                <Button
                    type="submit"
                    disabled={!chapterId}
                    loading={action.busy}
                >{editing ? "Save changes" : "Submit note"}</Button>
                {editing && <Button onClick={() => {
                    setEditing("");
                    setTitle("");
                    setDescription("");
                }}>Cancel edit</Button>}
            </form>
        </Panel>}
        {!list.data && !list.error && <p role="status" className="text-slate-600">Loading study materials…</p>}
        {(list.data || []).map(item => <Panel key={item._id}>
            <h2 className="text-xl font-semibold">{item.title}</h2>
            <p className="text-sm text-slate-500">{item.chapterId?.name} · {item.materialType} · {item.status} · {item.boardCodes.join(", ") || "All boards"}</p>
            <p className="whitespace-pre-wrap">{item.description}</p>
            <div className="flex flex-wrap gap-2">
                <Button disabled={action.busy} onClick={() => action.run(() => openPdf(`/study-materials/${item._id}/file`), "PDF opened")}>Preview</Button>
                <Button variant="secondary" disabled={action.busy} onClick={() => action.run(() => openPdf(`/study-materials/${item._id}/file`, true), "Download started")}>Download</Button>
                {!staff && hasMember(3) && <Button variant="secondary" disabled={action.busy} onClick={() => action.run(() => request("post", "/bookmarks", {
                    targetType: "studyMaterial",
                    targetId: item._id
                }), "Bookmarked")}>Bookmark</Button>}
                {!staff && hasMember(4) && <Link className="self-center p-2 text-sm font-semibold text-slate-600 hover:underline" to={`/report-content?targetType=studyMaterial&targetId=${item._id}&targetVersion=${item.version}`}>Report error</Link>}
                {staff && <Button onClick={() => {
                    setEditing(item._id);
                    setTitle(item.title);
                    setDescription(item.description);
                    setSubject(item.chapterId.subjectId);
                    setChapter(item.chapterId._id);
                    setKind(item.materialType);
                    setBoard(item.boardCodes[0] || "");
                }}>Edit</Button>}
                {user.role === "admin" && item.status === "pending" && ["published", "rejected"].map(status => <Button
                    key={status}
                    disabled={action.busy}
                    onClick={() => action.run(async () => {
                        await request("patch", `/study-materials/${item._id}`, { status });
                        list.reload();
                    })}
                >{status === "published" ? "Approve" : "Reject"}</Button>)}
            </div>
        </Panel>)}
        {list.data?.length === 0 && <p>No matching study materials.</p>}
    </Page>;
}
