import { useState, useRef, useEffect } from "react";
import { Panel, Button, useAction, Feedback, request, useData } from "../module1Shared";

// Finite set of cards, not an endless feed. Reading and mastery are separate.
export default function RevisionReader({ formulas, onClose }) {
    const [index, setIndex] = useState(0);
    const [local, setLocal] = useState({});
    const scrollBox = useRef(null);
    const lock = useRef(false);
    const progress = useData("/chapter-progress");
    const action = useAction();
    const item = formulas[index];
    const read = f => local[f._id] ?? Boolean(progress.data?.some(p => p.reviewedFormulaIds?.includes(f._id)));
    useEffect(() => { if (scrollBox.current) scrollBox.current.scrollTop = 0; }, [index]);
    function mark(done, next = false) {
        if (!item || lock.current || !progress.data) return;
        lock.current = true;
        action.run(async () => {
            try {
                if (read(item) !== done) await request("patch", `/chapter-progress/${item.chapterId._id}`, { formulaRead: { id: item._id, done } });
                setLocal(old => ({ ...old, [item._id]: done }));
                progress.reload();
                if (next) { if (index === formulas.length - 1) onClose(); else setIndex(i => i + 1); }
            } finally { lock.current = false; }
        }, done ? "Reading progress saved" : "Reading completion undone");
    }
    if (!item) return <Panel><p>No formulas available.</p><Button onClick={onClose}>Close</Button></Panel>;
    return <Panel>
        <div className="flex items-center justify-between"><h2 className="font-semibold">Quick revision</h2><Button onClick={onClose}>Close</Button></div>
        <p>{index+1} / {formulas.length} · {formulas.filter(read).length} read</p>
        <progress className="w-full" value={formulas.filter(read).length} max={formulas.length}/>
        <Feedback action={action} error={progress.error}/>
        <div key={item._id} ref={scrollBox} className="max-h-60 overflow-y-auto rounded border p-4 space-y-3" onScroll={e => {
            const el = e.currentTarget;
            if (el.scrollHeight > el.clientHeight + 10 && el.scrollTop + el.clientHeight >= el.scrollHeight - 10 && !read(item)) mark(true);
        }}>
            <h3 className="text-xl font-semibold">{item.title}</h3>
            <pre className="whitespace-pre-wrap break-words rounded bg-slate-100 p-4 text-xl">{item.expression}</pre>
            <p className="whitespace-pre-wrap">{item.description || "No explanation supplied."}</p>
            <p className="text-xs text-slate-500">End of formula · reading does not indicate mastery.</p>
        </div>
        <div className="flex flex-wrap gap-2">
            <Button disabled={index === 0 || action.busy} onClick={() => setIndex(i => i-1)}>Previous</Button>
            <Button disabled={!progress.data || action.busy} onClick={() => mark(!read(item))}>{read(item) ? "Undo read" : "Mark read"}</Button>
            <Button disabled={!progress.data || action.busy} onClick={() => mark(true,true)}>{index === formulas.length-1 ? "Finish revision" : "Next formula"}</Button>
            <Button disabled={action.busy} onClick={() => action.run(() => request("post", "/bookmarks", { targetType: "formula", targetId: item._id }), "Bookmarked")}>Bookmark</Button>
        </div>
    </Panel>;
}
