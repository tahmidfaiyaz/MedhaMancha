const fs = require("node:fs");
const path = require("node:path");
const mongoose = require("mongoose");
const Purchase = require("../models/SubscriptionPurchase");
const Receipt = require("../models/PaymentReceipt");
const User = require("../models/User");
const {check} = require("../utils/module1");
const {BASE_AMOUNT,CURRENCY,stripeId,subscriptionOfInvoice,periodEnd,isTerminal} = require("./billingRules");

function stripeClient() {
    const key = process.env.STRIPE_SECRET_KEY || "";
    check(process.env.NODE_ENV === "development" && /^(sk|rk)_test_/.test(key), 503, "Set a Stripe test-mode secret key in server/.env");
    return require("stripe")(key, {maxNetworkRetries:2, timeout:20000});
}
function origin() {
    const value = new URL(process.env.APP_ORIGIN || "http://localhost:5173");
    check(["localhost","127.0.0.1"].includes(value.hostname) && ["http:","https:"].includes(value.protocol),503,"This demo requires a local APP_ORIGIN");
    return value.origin;
}
function promoService() {
    const file = path.join(__dirname,"promoService.js");
    return fs.existsSync(file) ? require(file) : null;
}
async function quote(code) {
    if (!code || (typeof code === "string" && !code.trim())) return {baseAmount:BASE_AMOUNT,discountAmount:0,payableAmount:BASE_AMOUNT,currency:CURRENCY};
    const promos = promoService();
    check(promos,503,"Member 4's promo feature is not installed yet");
    return promos.quote(code);
}

// Reserve a single purchase before contacting Stripe. Retry the same purchase with
// stable Stripe idempotency keys rather than opening a second subscription.
async function checkout(user, code) {
    const stripe = stripeClient();
    await Purchase.init();
    let purchase = await Purchase.findOne({userId:user._id,open:true});
    if (!purchase) {
        const amounts = await quote(code);
        try {
            purchase = await Purchase.create({userId:user._id,customerEmail:user.email,returnOrigin:origin(),baseAmount:BASE_AMOUNT,discountAmount:amounts.discountAmount,promoId:amounts.promoId,promoCode:amounts.code,currency:CURRENCY});
        } catch (error) {
            if (error.code !== 11000) throw error;
            purchase = await Purchase.findOne({userId:user._id,open:true});
            check(purchase,409,"Checkout changed. Reload and try again.");
        }
    }
    check(!purchase.stripeSubscriptionId && purchase.status === "pending",409,"You already have a subscription. Manage it or refresh your status.");
    if (purchase.stripeSessionId) {
        const session = await stripe.checkout.sessions.retrieve(purchase.stripeSessionId);
        if (session.status === "open") return {url:session.url};
        await syncSession(stripe,session);
        check(false,409,"Previous checkout is no longer open. Refresh your subscription and try again if needed.");
    }
    // The Stripe idempotency retention window is at least 24 hours. Do not blindly
    // recreate a session after a long network outage; resolve it in Stripe first.
    check(Date.now()-purchase.createdAt.getTime()<23*3600000,409,"Checkout is unresolved. Ask your team to verify it in the Stripe test dashboard before resetting it.");
    const metadata = {purchaseId:String(purchase._id),userId:String(purchase.userId),app:"medhamancha-module3"};
    let coupon;
    if (purchase.discountAmount) {
        coupon = await stripe.coupons.create({duration:"once",amount_off:purchase.discountAmount,currency:CURRENCY,name:purchase.promoCode,metadata},{idempotencyKey:`medha-coupon-${purchase._id}`});
    }
    const session = await stripe.checkout.sessions.create({
        mode:"subscription",allowed_payment_method_types: ["card"],customer_email:purchase.customerEmail,
        client_reference_id:String(purchase.userId),metadata,subscription_data:{metadata},
        line_items:[{quantity:1,price_data:{currency:CURRENCY,unit_amount:BASE_AMOUNT,recurring:{interval:"month"},product_data:{name:"MedhaMancha Premium"}}}],
        ...(coupon?{discounts:[{coupon:coupon.id}]}:{}),
        success_url:`${purchase.returnOrigin}/student/subscription?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url:`${purchase.returnOrigin}/student/subscription?checkout=cancelled`
    },{idempotencyKey:`medha-checkout-v2-${purchase._id}`});
    await Purchase.updateOne({_id:purchase._id},{$set:{stripeSessionId:session.id}});
    return {url:session.url};
}

// Stripe, not browser input, is the source of truth for paid invoices.
async function recordInvoice(purchase, invoice) {
    if (!invoice || invoice.status !== "paid" || invoice.livemode !== false || invoice.currency !== CURRENCY) return;
    if (subscriptionOfInvoice(invoice) !== purchase.stripeSubscriptionId) return;
    const paidAt = new Date((invoice.status_transitions?.paid_at || invoice.created)*1000);
    await Receipt.init();
    try {
        await Receipt.updateOne({invoiceId:invoice.id},{$setOnInsert:{invoiceId:invoice.id,userId:purchase.userId,purchaseId:purchase._id,number:invoice.number,amountPaid:invoice.amount_paid,currency:invoice.currency,paidAt,hostedInvoiceUrl:invoice.hosted_invoice_url,invoicePdf:invoice.invoice_pdf}},{upsert:true,runValidators:true});
    } catch (error) {if(error.code!==11000)throw error;}
    if (invoice.billing_reason === "subscription_create" && purchase.promoId) {
        const promos = promoService();
        if (promos) await promos.recordRedemption(purchase,invoice.id);
    }
    // Optional instant receipt email. Invoice remains available even on email failure.
    if (process.env.STRIPE_RECEIPT_EMAIL === "mailtrap") {
        const receipt = await Receipt.findOneAndUpdate({invoiceId:invoice.id,emailState:"pending"},{$set:{emailState:"sending"}},{new:true});
        if (receipt) {
            try {
                const user = await User.findOne({_id:purchase.userId,role:"student",accountStatus:"active"}).select("email");
                if (!user) throw new Error("Student unavailable");
                await require("./emailService").sendMailtrapEmail({to:user.email,subject:"MedhaMancha Premium - payment receipt (test)",text:`Stripe test payment: BDT ${invoice.amount_paid/100}. No real money was charged.\nInvoice: ${invoice.hosted_invoice_url || invoice.number || invoice.id}`});
                await Receipt.updateOne({_id:receipt._id},{$set:{emailState:"sent"}});
            } catch(error) {
                await Receipt.updateOne({_id:receipt._id},{$set:{emailState:"failed"}});
                console.warn("Subscription receipt email not delivered:",error.name);
            }
        }
    }
}

async function renewal(purchase) {
    // Reuse Member 4's existing Module 2 notification service if installed.
    if (!fs.existsSync(path.join(__dirname,"notificationScheduler.js"))) return;
    const Notification = require("../models/Notification");
    const prefix = `renewal:${purchase._id}:`;
    const eligible = purchase.status === "active" && purchase.currentPeriodEnd && !purchase.cancelAtPeriodEnd;
    const key = eligible ? prefix+purchase.currentPeriodEnd.toISOString() : null;
    if (eligible) await require("./notificationScheduler").scheduleRenewal(purchase.userId,String(purchase._id),purchase.currentPeriodEnd);
    await Notification.updateMany({userId:purchase.userId,type:"renewal",archivedAt:null,eventKey:{$regex:"^"+prefix,...(key?{$ne:key}:{})}},{$set:{archivedAt:new Date()}});
    if (key) await Notification.updateOne({userId:purchase.userId,eventKey:key},{$set:{archivedAt:null}});
}

// Re-fetch the subscription for every webhook so event delivery order is not trusted.
async function syncSubscription(stripe, subscriptionId, specificInvoiceId) {
    const sub = await stripe.subscriptions.retrieve(subscriptionId,{expand:["latest_invoice"]});
    if (sub.livemode !== false || sub.metadata?.app !== "medhamancha-module3" || !mongoose.isObjectIdOrHexString(sub.metadata.purchaseId)) return null;
    const purchase = await Purchase.findOne({_id:sub.metadata.purchaseId,userId:sub.metadata.userId});
    if (!purchase || (purchase.stripeSubscriptionId && purchase.stripeSubscriptionId!==sub.id)) return null;
    const price = sub.items?.data?.[0]?.price;
    check(price?.currency===CURRENCY && price.unit_amount===BASE_AMOUNT && price.recurring?.interval==="month" && sub.items.data.length===1 && sub.items.data[0].quantity===1,409,"Unexpected Stripe subscription price");
    const end = periodEnd(sub);
    const latest = typeof sub.latest_invoice === "object" ? sub.latest_invoice : null;
    const patch = {stripeSubscriptionId:sub.id,status:sub.status,open:!isTerminal(sub.status),cancelAtPeriodEnd:Boolean(sub.cancel_at_period_end)};
    if (end) patch.currentPeriodEnd = new Date(end*1000);
    const update = {$set:patch};
    if (latest?.status === "paid" && end) update.$max={paidThrough:new Date(end*1000)};
    const saved = await Purchase.findOneAndUpdate({_id:purchase._id},update,{new:true});
    // First and later paid invoices both get receipts; unique invoice IDs prevent duplicates.
    await recordInvoice(saved,latest);
    if (specificInvoiceId && latest?.id !== specificInvoiceId) await recordInvoice(saved,await stripe.invoices.retrieve(specificInvoiceId));
    await renewal(saved);
    return saved;
}
async function syncSession(stripe, session) {
    if (session.livemode !== false || session.metadata?.app !== "medhamancha-module3" || !mongoose.isObjectIdOrHexString(session.metadata.purchaseId)) return null;
    const purchase = await Purchase.findOne({_id:session.metadata.purchaseId,userId:session.metadata.userId});
    if (!purchase || session.client_reference_id!==String(purchase.userId) || (purchase.stripeSessionId && purchase.stripeSessionId!==session.id)) return null;
    await Purchase.updateOne({_id:purchase._id},{$set:{stripeSessionId:session.id}});
    if (session.status === "expired" && !purchase.stripeSubscriptionId) {
        await Purchase.updateOne({_id:purchase._id,status:"pending"},{$set:{status:"expired",open:false}});
        return null;
    }
    if (session.status === "complete" && stripeId(session.subscription)) return syncSubscription(stripe,stripeId(session.subscription),stripeId(session.invoice));
    return purchase;
}
async function refresh(userId) {
    const stripe = stripeClient();
    const purchase = await Purchase.findOne({userId,open:true});
    if (!purchase) return;
    if (purchase.stripeSubscriptionId) return syncSubscription(stripe,purchase.stripeSubscriptionId);
    if (purchase.stripeSessionId) return syncSession(stripe,await stripe.checkout.sessions.retrieve(purchase.stripeSessionId));
}
async function confirm(userId, sessionId) {
    check(typeof sessionId==="string" && /^cs_test_[A-Za-z0-9_]+$/.test(sessionId),400,"Invalid test Checkout Session");
    const stripe = stripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    check(session.metadata?.userId===String(userId) && session.metadata?.app==="medhamancha-module3",403,"Not your checkout");
    await syncSession(stripe,session);
}
async function cancelPending(userId) {
    const stripe = stripeClient();
    const purchase = await Purchase.findOne({userId,open:true,status:"pending"});
    check(purchase?.stripeSessionId,409,"No cancellable Checkout Session. If creation failed, resume checkout to recover it first.");
    let session=await stripe.checkout.sessions.retrieve(purchase.stripeSessionId);
    if(session.status==="open")session=await stripe.checkout.sessions.expire(session.id);
    await syncSession(stripe,session);
}
async function setCancel(userId, cancel) {
    const stripe=stripeClient();
    const purchase=await Purchase.findOne({userId,open:true,stripeSubscriptionId:{$exists:true}});
    check(purchase,404,"Subscription not found");
    await stripe.subscriptions.update(purchase.stripeSubscriptionId,{cancel_at_period_end:cancel});
    await syncSubscription(stripe,purchase.stripeSubscriptionId);
}
async function webhook(req,res) {
    let stripe,event;
    try {
        stripe=stripeClient();
        check(process.env.STRIPE_WEBHOOK_SECRET?.startsWith("whsec_"),503,"Stripe webhook secret is missing");
        event=stripe.webhooks.constructEvent(req.body,req.headers["stripe-signature"],process.env.STRIPE_WEBHOOK_SECRET);
    } catch(error) {return res.status(error.status===503?503:400).json({success:false,message:"Webhook configuration or signature invalid"});}
    if(event.livemode!==false)return res.status(400).json({success:false});
    try {
        const object=event.data.object;
        if(["checkout.session.completed","checkout.session.expired","checkout.session.async_payment_succeeded"].includes(event.type))
            await syncSession(stripe,await stripe.checkout.sessions.retrieve(object.id));
        else if(event.type.startsWith("customer.subscription.")) await syncSubscription(stripe,object.id);
        else if(["invoice.paid","invoice.payment_failed"].includes(event.type)) {
            const invoice=await stripe.invoices.retrieve(object.id);
            const id=subscriptionOfInvoice(invoice);
            if(id)await syncSubscription(stripe,id,invoice.id);
        }
        return res.json({received:true});
    } catch(error) {console.error("Stripe webhook processing failed:",error.name);return res.status(500).json({received:false});}
}
module.exports={stripeClient,quote,checkout,confirm,refresh,cancelPending,setCancel,webhook};
