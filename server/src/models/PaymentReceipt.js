const mongoose = require("mongoose");
const schema = new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,index:true},
    purchaseId:{type:mongoose.Schema.Types.ObjectId,ref:"SubscriptionPurchase",required:true},
    invoiceId:{type:String,required:true,unique:true},
    number:String, amountPaid:Number, currency:String, paidAt:Date,
    hostedInvoiceUrl:String, invoicePdf:String,
    emailState:{type:String,enum:["pending","sending","sent","failed"],default:"pending"}
}, {timestamps:true});
module.exports = mongoose.model("PaymentReceipt",schema);
