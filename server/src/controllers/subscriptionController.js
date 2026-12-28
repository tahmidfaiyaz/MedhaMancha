const Purchase = require("../models/SubscriptionPurchase");
const Receipt = require("../models/PaymentReceipt");
const Attempt = require("../models/ExamAttempt");
const billing = require("../services/stripeService");
const {BASE_AMOUNT,CURRENCY,hasPremium} = require("../services/billingRules");
const {check,id,route,ok} = require("../utils/module1");
async function overview(userId) {
    const current = await Purchase.findOne({userId,open:true}).lean();
    const receipts = await Receipt.find({userId}).select("number invoiceId amountPaid currency paidAt hostedInvoiceUrl invoicePdf emailState").sort({paidAt:-1}).limit(50).lean();
    const premium = hasPremium(current);
    return {plan:premium?"premium":"free",premium,baseAmount:BASE_AMOUNT,currency:CURRENCY,
        mockLimit:process.env.MODULE3_ENFORCE_PREMIUM==="true"?3:null,
        subscription:current?{status:current.status,hasSession:!!current.stripeSessionId,hasSubscription:!!current.stripeSubscriptionId,discountAmount:current.discountAmount,promoCode:current.promoCode,currentPeriodEnd:current.currentPeriodEnd,paidThrough:current.paidThrough,cancelAtPeriodEnd:current.cancelAtPeriodEnd}:null,receipts};
}
const me=route(async(req,res)=>ok(res,await overview(req.user._id)));
const preview=route(async(req,res)=>ok(res,await billing.quote(req.body.code)));
const checkout=route(async(req,res)=>{
    try {
        return ok(res,await billing.checkout(req.user,req.body.code));
    } catch(error) {
        const failure=error.checkoutFailure;
        if (failure) return res.status(failure.status).json({success:false,message:failure.message,code:failure.code});
        throw error;
    }
});
const confirm=route(async(req,res)=>{await billing.confirm(req.user._id,req.body.sessionId);ok(res,await overview(req.user._id));});
const refresh=route(async(req,res)=>{await billing.refresh(req.user._id);ok(res,await overview(req.user._id));});
const cancelPending=route(async(req,res)=>{await billing.cancelPending(req.user._id);ok(res,await overview(req.user._id));});
const setCancel=route(async(req,res)=>{check(typeof req.body.cancel==="boolean",400,"Choose cancel or resume renewal");await billing.setCancel(req.user._id,req.body.cancel);ok(res,await overview(req.user._id));});
const answerKeys=route(async(req,res)=>ok(res,await Attempt.find({userId:req.user._id,status:{$in:["submitted","expired"]}}).select("title submittedAt").sort({submittedAt:-1}).limit(50).lean()));
const downloadKey=route(async(req,res)=>{
    const attempt=await Attempt.findOne({_id:id(req.params.id),userId:req.user._id,status:{$in:["submitted","expired"]}}).lean();
    check(attempt,404,"Completed attempt not found");
    const lines=[attempt.title,"MedhaMancha — Premium answer key","",...(attempt.questionSnapshots||[]).flatMap((q,i)=>[`${i+1}. ${q.stem}`, ...(q.options||[]).map(o=>`${o.key}. ${o.text}`),`Answer: ${q.correctOptionKey}`,`Explanation: ${q.explanation||""}`,""])];
    ok(res,{filename:`answer-key-${attempt._id}.txt`,text:lines.join("\n")});
});
module.exports={me,preview,checkout,confirm,refresh,cancelPending,setCancel,answerKeys,downloadKey};
