const Purchase = require("../models/SubscriptionPurchase");
const {hasPremium} = require("../services/billingRules");
async function isPremium(userId) {
    return hasPremium(await Purchase.findOne({userId,open:true}).lean());
}
// Other members can reuse this after requireAuth and requireRoles("student").
async function requirePremium(req,res,next) {
    try {
        if (await isPremium(req.user._id)) return next();
        return res.status(403).json({success:false,message:"A paid Premium subscription is required"});
    } catch(error){next(error);}
}
// Optional free-tier demo policy: 3 new mock exams per Bangladesh calendar day.
// This is a soft daily limit (count then create), not a production atomic quota.
async function mockLimit(req,res,next) {
    if(process.env.MODULE3_ENFORCE_PREMIUM!=="true")return next();
    try {
        if(await isPremium(req.user._id))return next();
        const now=Date.now();
        const start=new Date(Math.floor((now+6*3600000)/86400000)*86400000-6*3600000);
        const count=await require("../models/Exam").countDocuments({createdBy:req.user._id,createdAt:{$gte:start}});
        if(count>=3)return res.status(403).json({success:false,message:"Free daily mock-test limit reached. Upgrade to Premium for unlimited mock tests."});
        next();
    }catch(error){next(error);}
}
module.exports={isPremium,requirePremium,mockLimit};
