const BASE_AMOUNT = 25000;
const CURRENCY = "bdt";
function hasPremium(purchase, now = new Date()) {
    return Boolean(purchase && purchase.status === "active" && new Date(purchase.paidThrough) > now);
}
const stripeId = value => typeof value === "string" ? value : value?.id;
const subscriptionOfInvoice = invoice => stripeId(invoice.parent?.subscription_details?.subscription || invoice.subscription);
const periodEnd = subscription => subscription.items?.data?.[0]?.current_period_end || subscription.current_period_end;
const isTerminal = status => ["canceled","incomplete_expired","expired"].includes(status);
module.exports = {BASE_AMOUNT,CURRENCY,hasPremium,stripeId,subscriptionOfInvoice,periodEnd,isTerminal};
