const {test}=require("node:test");
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const Stripe=require("stripe");
const billingRules=require("../src/services/billingRules");

function fixture(failure,vercel=false) {
    const calls=[], logs=[], clients=[];
    let purchase;
    const Purchase={
        init:async()=>{},
        findOne:async()=>purchase,
        create:async(data)=>purchase={...data,_id:"purchase-1",status:"pending",createdAt:new Date()},
        updateOne:async(filter,patch)=>Object.assign(purchase,patch.$set)
    };
    const stripe={checkout:{sessions:{
        create:async(data,options)=>{
            calls.push({data,options});
            if(failure) throw failure;
            return {id:"cs_test_session",url:"https://checkout.stripe.com/test"};
        },
        retrieve:async()=>({status:"open",url:"https://checkout.stripe.com/test"})
    }}};
    const createStripe=(key,options)=>{clients.push(options);return stripe;};
    createStripe.createFetchHttpClient=()=>({name:"fetch"});
    const dependencies={
        "node:fs":{existsSync:()=>false},"node:path":path,"mongoose":{},
        "../models/SubscriptionPurchase":Purchase,"../models/PaymentReceipt":{},
        "../models/User":{},"../utils/module1":{check(condition,status,message){
            if(!condition)throw Object.assign(new Error(message),{status});
        }},"./billingRules":billingRules,"stripe":createStripe
    };
    const module={exports:{}};
    vm.runInNewContext(readFileSync(path.join(__dirname,"../src/services/stripeService.js"),"utf8"),{
        module,require:name=>{assert.ok(name in dependencies,name);return dependencies[name];},
        __dirname:__dirname,URL,Date,process:{env:{STRIPE_SECRET_KEY:"sk_test_fake",APP_ORIGIN:"https://medhamancha.vercel.app",...(vercel?{VERCEL:"1"}:{})}},
        console:{error:(...args)=>logs.push(args.join(" "))}
    });
    const user={_id:"student-1",email:"private@example.test"};
    return {checkout:()=>module.exports.checkout(user),calls,logs,clients,purchase:()=>purchase,resolve:()=>{failure=null}};
}

test("session creation and open checkout reuse preserve the existing Stripe key and purchase",async()=>{
    const f=fixture();
    assert.equal((await f.checkout()).url,"https://checkout.stripe.com/test");
    assert.equal((await f.checkout()).url,"https://checkout.stripe.com/test");
    assert.equal(f.calls.length,1);
    assert.equal(f.calls[0].options.idempotencyKey,"medha-checkout-v2-purchase-1");
    assert.equal(f.purchase().stripeSessionId,"cs_test_session");
    assert.equal(f.logs.length,0);
});

test("Stripe idempotency conflict leaves the same pending purchase and retry key",async()=>{
    const error=new Stripe.errors.StripeIdempotencyError({
        message:"Keys for idempotent requests can only be used with the same parameters. private@example.test",
        requestId:"req_abc123",statusCode:400,type:"idempotency_error",headers:{authorization:"sk_test_secret"}
    });
    const f=fixture(error);
    await assert.rejects(f.checkout(),e=>e.checkoutFailure?.code==="checkout_conflict" && e.checkoutFailure.status===409);
    assert.equal(f.purchase().status,"pending");
    assert.equal(f.purchase().stripeSessionId,undefined);
    assert.match(f.logs[0],/"stage":"create_session"/);
    assert.match(f.logs[0],/"requestId":"req_abc123"/);
    assert.doesNotMatch(f.logs[0],/private@example.test|sk_test_secret/);
    f.resolve();
    await f.checkout();
    assert.equal(f.calls[0].options.idempotencyKey,f.calls[1].options.idempotencyKey);
});

test("Stripe invalid request exposes only a fixed safe category",async()=>{
    const error=new Stripe.errors.StripeInvalidRequestError({
        message:"Unknown parameter: private@example.test sk_test_secret",
        type:"invalid_request_error",param:"allowed_payment_method_types",code:"parameter_unknown",
        statusCode:400,requestId:"req_test123"
    });
    const f=fixture(error);
    await assert.rejects(f.checkout(),e=>{
        assert.equal(e.checkoutFailure.status,502);
        assert.equal(e.checkoutFailure.code,"stripe_payment_method_configuration");
        assert.doesNotMatch(JSON.stringify(e.checkoutFailure),/private@example.test|sk_test_secret|req_test123/);
        return true;
    });
    assert.match(f.logs[0],/"type":"StripeInvalidRequestError"/);
    assert.match(f.logs[0],/"param":"allowed_payment_method_types"/);
    assert.doesNotMatch(f.logs[0],/private@example.test|sk_test_secret/);
});

test("Stripe authentication error does not log the key",async()=>{
    const f=fixture(new Stripe.errors.StripeAuthenticationError({message:"Invalid API Key: sk_test_secret",statusCode:401}));
    await assert.rejects(f.checkout(),e=>e.checkoutFailure?.code==="stripe_configuration"&&e.checkoutFailure.status===503);
    assert.doesNotMatch(f.logs[0],/sk_test_secret/);
});

test("unexpected error keeps the original error but never logs raw text",async()=>{
    const error=new Error("private@example.test sk_test_secret");
    const f=fixture(error);
    await assert.rejects(f.checkout(),e=>e===error);
    assert.match(f.logs[0],/"stage":"create_session"/);
    assert.doesNotMatch(f.logs[0],/private@example.test|sk_test_secret/);
});


test("Vercel uses the Stripe SDK Fetch transport without changing checkout parameters or idempotency",async()=>{
    const vercel=fixture(null,true), local=fixture();
    await vercel.checkout();
    await local.checkout();
    assert.equal(vercel.clients[0].httpClient.name,"fetch");
    assert.equal(local.clients[0].httpClient,undefined);
    assert.equal(vercel.clients[0].maxNetworkRetries,2);
    assert.equal(JSON.stringify(vercel.calls[0]),JSON.stringify(local.calls[0]));
});

test("network connection failure is classified without logging underlying error details",async()=>{
    const f=fixture(new Stripe.errors.StripeConnectionError({
        message:"An error occurred with our connection to Stripe.",
        detail:{cause:{code:"ECONNRESET"},message:"private@example.test sk_test_secret"}
    }),true);
    await assert.rejects(f.checkout(),e=>e.checkoutFailure?.code==="stripe_connection_econnreset");
    assert.doesNotMatch(f.logs.join(" "),/private@example.test|sk_test_secret/);
    assert.equal(f.purchase().stripeSessionId,undefined);
});
