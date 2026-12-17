import {useState} from "react";
import {Page, Panel, Field, Button, Feedback, useData, useAction, request} from "../module1Shared";
const localTime = date => new Date(date.getTime() - date.getTimezoneOffset()*60000).toISOString().slice(0,16);
const blank = () => ({code:"", kind:"percent", value:"20", startsAt:localTime(new Date()), endsAt:localTime(new Date(Date.now()+7*86400000))});
export default function PromoCodes() {
    const [draft, setDraft] = useState(blank);
    const data = useData("/admin/promo-codes");
    const action = useAction();
    const change = (key,value) => setDraft(old => ({...old,[key]:value}));
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            await request("post", "/admin/promo-codes", {...draft, value: draft.kind === "flat" ? Math.round(Number(draft.value)*100) : Number(draft.value), startsAt:new Date(draft.startsAt).toISOString(), endsAt:new Date(draft.endsAt).toISOString()});
            setDraft(blank()); data.reload();
        }, "Promo code created");
    }
    function toggle(row) {
        action.run(async () => {await request("patch", `/admin/promo-codes/${row._id}`, {active:!row.active});data.reload();}, "Promo code updated");
    }
    return <Page title="Promo codes and vouchers">
        <Panel><h2 className="font-semibold">Create a discount</h2>
            <p className="text-sm text-slate-600">Discounts apply to the first BDT 250 monthly payment. Minimum payable: BDT 100.</p>
            <form className="space-y-3" onSubmit={save}>
                <Field label="Code" value={draft.code} onChange={v=>change("code",v)} required maxLength={32}/>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Discount type" options={[{label:"Percentage",value:"percent"},{label:"Flat amount (BDT)",value:"flat"}]} value={draft.kind} onChange={v=>{change("kind",v);change("value","20");}}/>
                    <Field label={draft.kind==="percent"?"Discount (%)":"Discount (BDT)"} type="number" min="1" max={draft.kind==="percent"?60:150} value={draft.value} onChange={v=>change("value",v)} required/>
                    <Field label="Starts (local time)" type="datetime-local" value={draft.startsAt} onChange={v=>change("startsAt",v)} required/>
                    <Field label="Ends (local time)" type="datetime-local" value={draft.endsAt} onChange={v=>change("endsAt",v)} required/>
                </div>
                <Button type="submit" loading={action.busy}>Create promo code</Button>
            </form>
        </Panel>
        <Feedback action={action} error={data.error}/>
        <Panel><h2 className="font-semibold">Existing codes</h2>
            {!data.data && !data.error && <p>Loading...</p>}
            {data.data?.length===0 && <p>No codes created.</p>}
            <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr className="border-b"><th className="p-2">Code</th><th className="p-2">Discount</th><th className="p-2">Validity</th><th className="p-2">Status</th><th className="p-2">Redemptions</th><th className="p-2">Action</th></tr></thead><tbody>
                {(data.data||[]).map(row=>{const now=Date.now();const status=!row.active?"Inactive":Date.parse(row.endsAt)<=now?"Expired":Date.parse(row.startsAt)>now?"Scheduled":"Active";return <tr key={row._id} className="border-b"><td className="p-2 font-semibold">{row.code}</td><td className="p-2">{row.kind==="percent"?`${row.value}%`:`BDT ${row.value/100}`}</td><td className="p-2">{new Date(row.startsAt).toLocaleString()} – {new Date(row.endsAt).toLocaleString()}</td><td className="p-2">{status}</td><td className="p-2">{row.redemptions}</td><td className="p-2"><Button disabled={action.busy} onClick={()=>toggle(row)}>{row.active?"Deactivate":"Activate"}</Button></td></tr>;})}
            </tbody></table></div>
        </Panel>
    </Page>;
}
