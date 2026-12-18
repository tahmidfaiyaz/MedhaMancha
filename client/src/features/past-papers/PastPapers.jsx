// Browse board papers and solutions; manage papers as staff.

import { useState } from "react";
import { Link } from "react-router";
import {
    Page,
    Panel,
    Field,
    Area,
    AcademicPicker,
    useData,
    useAction,
    Feedback,
    useAuth,
    Button,
    request,
    get,
    query,
    readFile,
    openPdf,
    hasMember
} from "../module1Shared";
import { BOARD_OPTIONS } from "../../constants/academic";

export default function PastPapers() {
    const { user } = useAuth();
    const staff = user.role !== "student";
    // Store the selected subject ID for filtering.
    const [subjectId, setSubject] = useState("");
    const [boardCode, setBoard] = useState("");
    const [year, setYear] = useState("");
    const [q, setQ] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [selected, setSelected] = useState([]);
    const [file, setFile] = useState(null);
    // Track the record being edited; null means a new record.
    const [editing, setEditing] = useState("");
    const [detail, setDetail] = useState(null);
    const list = useData(query("/past-papers", {
        subjectId,
        boardCode,
        year,
        q,
        mine: staff ? 1 : ""
    }));
    const pool = useData(staff && subjectId ? query("/past-papers/question-pool", { subjectId }) : null);
    const action = useAction();

    // Send the current form values to the backend and refresh the displayed records.
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            const data = {
                subjectId,
                boardCode,
                year: Number(year),
                title,
                description,
                questions: selected.map(questionId => ({ questionId }))
            };
            if (file)
                data.fileUrl = await readFile(file, 2 * 1024 * 1024);
            await request(editing ? "patch" : "post", "/past-papers" + (editing ? "/" + editing : ""), data);
            setTitle("");
            setDescription("");
            setSelected([]);
            setFile(null);
            setEditing("");
            list.reload();
            e.target.reset();
        }, "Submitted for approval");
    }
    return <Page title="Past board question bank">
        <Panel>
            {!staff && <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">Find past papers</h2>
                <button type="button" disabled={!(subjectId || boardCode || year || q)}
                    className="text-sm font-bold text-brand-700 hover:underline disabled:text-slate-500 disabled:no-underline"
                    onClick={() => { setSubject(""); setBoard(""); setYear(""); setQ(""); }}>Clear filters</button>
            </div>}
            <AcademicPicker
                subjectId={subjectId}
                onSubject={value => {
                    setSubject(value);
                    setSelected([]);
                }}
                showChapter={false}
            />
            <div className="grid gap-3 sm:grid-cols-3">
                <Field
                    label="Board"
                    options={BOARD_OPTIONS}
                    value={boardCode}
                    onChange={setBoard}
                />
                <Field
                    label="Year"
                    type="number"
                    value={year}
                    onChange={setYear}
                />
                <Field
                    label="Search topic or title"
                    value={q}
                    onChange={setQ}
                />
            </div>
        </Panel>
        <Feedback action={action} error={list.error || pool.error} />
        {staff && <Panel>
            <h2 className="font-semibold">{editing ? "Edit paper" : "Add paper"}</h2>
            <form onSubmit={save} className="space-y-3">
                <Field
                    label="Paper title"
                    value={title}
                    onChange={setTitle}
                    required
                />
                <Area
                    label="Description / topics"
                    value={description}
                    onChange={setDescription}
                />
                <label className="block">PDF (optional, max 2 MB)<input
                    className="form-input"
                    type="file"
                    accept="application/pdf"
                    onChange={e => setFile(e.target.files[0] || null)}
                /></label>
                <p className="font-medium">Link published questions for solutions</p>
                {(pool.data || []).map(question => <label key={question._id} className="block">
                    <input
                        type="checkbox"
                        checked={selected.includes(question._id)}
                        onChange={e => setSelected(old => e.target.checked ? [...old, question._id] : old.filter(x => x !== question._id))}
                    /> {question.stem}
                </label>)}
                <Button
                    type="submit"
                    loading={action.busy}
                    disabled={!subjectId || !boardCode || !year}
                >Submit paper</Button>
            </form>
        </Panel>}
        {!list.data && !list.error && <p role="status" className="text-slate-600">Loading past papers…</p>}
        {(list.data || []).map(item => <Panel key={item._id}>
            <h2 className="text-xl font-semibold">{item.title}</h2>
            <p>{item.subjectId?.name} · {item.boardCode} · {item.year} · {item.status}</p>
            <p>{item.description}</p>
            <div className="flex flex-wrap gap-2">
                <Button disabled={action.busy} onClick={() => action.run(async () => setDetail(await get(`/past-papers/${item._id}`)), "Paper loaded")}>View paper & solutions</Button>
                {staff && <Button disabled={action.busy} onClick={() => action.run(async () => {
                    const d = await get(`/past-papers/${item._id}`);
                    setEditing(item._id);
                    setSubject(item.subjectId._id);
                    setBoard(item.boardCode);
                    setYear(String(item.year));
                    setTitle(item.title);
                    setDescription(item.description);
                    setSelected(d.questions.map(x => x.questionId));
                }, "Ready to edit")}>Edit</Button>}
                {user.role === "admin" && item.status === "pending" && ["published", "rejected"].map(status => <Button
                    key={status}
                    disabled={action.busy}
                    onClick={() => action.run(async () => {
                        await request("patch", `/past-papers/${item._id}`, { status });
                        list.reload();
                    })}
                >{status === "published" ? "Approve" : "Reject"}</Button>)}
            </div>
        </Panel>)}
        {list.data?.length === 0 && <p>No matching papers.</p>}
        {detail && <Panel>
            <h2 className="text-xl font-bold">{detail.title}</h2>
            {detail.hasFile && <div className="flex gap-2">
                <Button onClick={() => action.run(() => openPdf(`/past-papers/${detail._id}/file`))}>Preview PDF</Button>
                <Button onClick={() => action.run(() => openPdf(`/past-papers/${detail._id}/file`, true))}>Download</Button>
            </div>}
            {detail.solutions.map(({ number, question }) => <article key={number} className="border-t pt-3">
                <p className="font-medium">{number}. {question.stem}</p>
                {question.options.map(o => <p key={o.key}>{o.key}. {o.text}</p>)}
                {question.type === "mcq" ? <p className="font-medium text-green-700">Correct: {question.correctOptionKey}</p> : question.cqParts.map(part => <p key={part.key}>{part.prompt}: {part.modelAnswer}</p>)}
                <p className="whitespace-pre-wrap">{question.explanation}</p>
                {!staff && hasMember(3) && <Button variant="secondary" disabled={action.busy} onClick={() => action.run(() => request("post", "/bookmarks", {
                    targetType: "question",
                    targetId: question._id
                }), "Bookmarked")}>Bookmark question</Button>}
                {!staff && hasMember(4) && <Link className="ml-3 text-brand-700 underline" to={`/report-content?targetType=question&targetId=${question._id}&targetVersion=${question.version}`}>Report error</Link>}
            </article>)}
            <Button onClick={() => setDetail(null)}>Close</Button>
        </Panel>}
    </Page>;
}
