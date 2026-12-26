const {test}=require("node:test");const assert=require("node:assert/strict");
const {hasPremium,subscriptionOfInvoice,periodEnd,isTerminal}=require("../src/services/billingRules");
const now=new Date("2026-12-13");
test("paid and active is premium",()=>assert.equal(hasPremium({status:"active",paidThrough:"2027-01-13"},now),true));
test("unpaid, expired or canceled is not premium",()=>{for(const p of [null,{status:"pending"},{status:"active"},{status:"active",paidThrough:"2026-12-12"},{status:"canceled",paidThrough:"2027-01-13"}])assert.equal(hasPremium(p,now),false);});
test("read modern and legacy Stripe invoice subscription",()=>{assert.equal(subscriptionOfInvoice({parent:{subscription_details:{subscription:"sub_1"}}}),"sub_1");assert.equal(subscriptionOfInvoice({subscription:{id:"sub_2"}}),"sub_2");});
test("read modern and legacy period ends",()=>{assert.equal(periodEnd({items:{data:[{current_period_end:100}]}}),100);assert.equal(periodEnd({current_period_end:200}),200);});
test("past due remains open, canceled is terminal",()=>{assert.equal(isTerminal("past_due"),false);assert.equal(isTerminal("canceled"),true);});
