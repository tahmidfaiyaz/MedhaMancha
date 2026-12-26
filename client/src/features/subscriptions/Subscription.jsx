import {useEffect,useState} from "react";
import {useSearchParams} from "react-router";
import {Page,Panel,Field,Button,Feedback,useData,useAction,request} from "../module1Shared";
const money = n => new Intl.NumberFormat("en-BD",{style:"currency",currency:"BDT"}).format((n||0)/100);
const day = value => value?new Date(value).toLocaleDateString("en-BD",{timeZone:"Asia/Dhaka"}):"—";
export default function Subscription() {
    const data=useData("/billing/me");
    const action=useAction();
    const [code,setCode]=useState("");
    const [quote,setQuote]=useState(null);
    const [confirming,setConfirming]=useState(false);
    const [confirmation,setConfirmation]=useState("");
    const [params,setParams]=useSearchParams();
    const sessionId=params.get("session_id");
    const cancelled=params.get("checkout")==="cancelled";
    const state=data.data;
    const sub=state?.subscription;
    const keys=useData(state?.premium?"/billing/answer-keys":null);
    useEffect(()=>{
        if(!sessionId)return;
        let active=true;
        setConfirming(true);
        request("post","/billing/confirm",{sessionId}).then(result=>{
            if(!active)return;
            setConfirmation(result.premium?"Payment confirmed. Premium is active.":"Stripe has not confirmed a paid subscription yet. Refresh status.");
            data.reload();
            setParams(previous=>{const next=new URLSearchParams(previous);next.delete("session_id");return next;},{replace:true});
        }).catch(error=>{if(active)setConfirmation(error.response?.data?.message||"Could not verify the payment. Use Refresh status or reopen this page.");}).finally(()=>{if(active)setConfirming(false);});
        return ()=>{active=false;};
    },[sessionId]);
    function preview(){setQuote(null);action.run(async()=>setQuote(await request("post","/billing/preview",{code})),"Price checked");}
    function start(){action.run(async()=>{const result=await request("post","/billing/checkout",{code});window.location.assign(result.url);},"");}
    function change(method,path,body,message){action.run(async()=>{await request(method,path,body);data.reload();},message);}
    function download(id){action.run(async()=>{const result=await request("get",`/billing/answer-keys/${id}`);const url=URL.createObjectURL(new Blob([result.text],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=result.filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},"Answer key downloaded");}
    return <Page title="Subscription and payments">
        <Panel><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-semibold">Your plan: {state?.premium?"Premium":"Free"}</h2><p className="text-sm text-slate-600">Stripe test mode. No real money will be charged.</p></div><Button disabled={action.busy||confirming} onClick={()=>change("post","/billing/refresh",{},"Status refreshed")}>Refresh status</Button></div>
            {confirming&&<p>Verifying payment with Stripe...</p>}{confirmation&&<p role="status">{confirmation}</p>}{cancelled&&<p>Checkout was cancelled in the browser. Resume or close the pending checkout below.</p>}
            {sub&&<div className="border-t pt-3 space-y-1"><p>Status: {sub.status}</p><p>Current period ends: {day(sub.currentPeriodEnd)}</p><p>Paid access until: {day(sub.paidThrough)}</p>{sub.cancelAtPeriodEnd&&<p>Automatic renewal is cancelled. Paid access continues until its end date.</p>}
                {sub.hasSubscription&&<Button disabled={action.busy} onClick={()=>{if(sub.cancelAtPeriodEnd||window.confirm("Stop automatic renewal at the end of this billing period?"))change("patch","/billing/renewal",{cancel:!sub.cancelAtPeriodEnd},"Renewal updated");}}>{sub.cancelAtPeriodEnd?"Resume renewal":"Cancel renewal"}</Button>}
                {sub.status==="pending"&&<div className="flex gap-2"><Button disabled={action.busy} onClick={start}>Resume checkout</Button>{sub.hasSession&&<Button disabled={action.busy} onClick={()=>change("post","/billing/cancel-checkout",{},"Pending checkout closed")}>Close checkout</Button>}</div>}
            </div>}
        </Panel>
        <Feedback action={action} error={data.error||keys.error}/>
        <div className="grid gap-4 md:grid-cols-2">
            <Panel><h2 className="font-semibold">Free</h2><p className="text-2xl">BDT 0</p><p>Past board papers</p><p>Standard chapter notes</p><p>{state?.mockLimit?`${state.mockLimit} mock exams per day`:"Standard mock exam access"}</p></Panel>
            <Panel><h2 className="font-semibold">Premium</h2><p className="text-2xl">{money(state?.baseAmount||25000)} / month</p><p>Unlimited mock exams</p><p>MedhaBot and full-length model tests (when integrated by their members)</p><p>Downloadable answer keys</p><p className="text-sm text-slate-600">A voucher discounts the first month only. Later months renew at BDT 250.</p>
                {!sub&&state&&<><Field label="Promo code (optional)" value={code} onChange={v=>{setCode(v);setQuote(null);}}/><Button disabled={action.busy||confirming} onClick={preview}>Check discount</Button>{quote&&<div className="border-y py-2"><p>Original: {money(quote.baseAmount)}</p><p>Discount: {money(quote.discountAmount)}</p><p className="font-semibold">First payment: {money(quote.payableAmount)}</p></div>}<Button disabled={action.busy||confirming} onClick={start}>Subscribe with Stripe</Button></>}
            </Panel>
        </div>
        <Panel><h2 className="font-semibold">Payment receipts</h2>{!state?.receipts?.length&&<p>No paid invoices yet.</p>}{state?.receipts?.map(r=><div key={r.invoiceId} className="flex flex-wrap justify-between gap-2 border-t py-3"><span>{day(r.paidAt)} · {money(r.amountPaid)} · {r.number||"Paid invoice"}</span><div className="flex gap-3">{r.hostedInvoiceUrl&&<a className="underline" href={r.hostedInvoiceUrl} target="_blank" rel="noreferrer">View invoice</a>}{r.invoicePdf&&<a className="underline" href={r.invoicePdf} target="_blank" rel="noreferrer">Invoice PDF</a>}</div></div>)}</Panel>
        {state?.premium&&<Panel><h2 className="font-semibold">Downloadable answer keys</h2>{keys.data?.length===0&&<p>Complete a mock exam to download its answer key.</p>}{(keys.data||[]).map(a=><div className="flex justify-between gap-2 border-t pt-2" key={a._id}><span>{a.title}</span><Button disabled={action.busy} onClick={()=>download(a._id)}>Download</Button></div>)}</Panel>}
    </Page>;
}
