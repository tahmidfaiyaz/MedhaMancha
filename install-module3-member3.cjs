const fs = require("node:fs");
const path = require("node:path");
const root = process.cwd();
const edits = new Map();
function insert(file, anchor, text, marker, before = true) {
    const full=path.join(root,file);
    const src=edits.get(full)||fs.readFileSync(full,"utf8");
    if(src.includes(marker))return;
    if(src.split(anchor).length!==2)throw new Error("Expected exactly one integration anchor in "+file+": "+anchor+". See README for manual integration.");
    edits.set(full,src.replace(anchor,before?text+"\n"+anchor:anchor+"\n"+text));
}
try {
    if(!fs.existsSync(path.join(root,"server/src/app.js")) || !fs.existsSync(path.join(root,"client/src/features/module1Registry.js")))throw new Error("Run this command from the MedhaMancha repository root.");
    insert("server/src/routes/member3Routes.js", "module.exports = router;", 'router.use(require("./subscriptionRoutes"));', 'require("./subscriptionRoutes")');
    insert("client/src/features/member3Routes.jsx", "export default [", 'import Subscription from "./subscriptions/Subscription";', 'import Subscription from');
    insert("client/src/features/member3Routes.jsx", "export default [", '    { path: "/student/subscription", title: "Subscription & payments", roles: ["student"], Component: Subscription },', 'path: "/student/subscription"', false);
    // Stripe must receive the raw body before express.json or CSRF checks.
    insert("server/src/app.js", 'app.use(express.json({ limit: "4mb" }));', 'app.post("/webhooks/stripe", express.raw({ type: "application/json" }), require("./services/stripeService").webhook);', 'app.post("/webhooks/stripe"');
    // Optional quota is checked before Member 2 creates a new mock exam.
    insert("server/src/app.js", 'for (const member of [1, 2, 3, 4]) {', 'const billingAuth = require("./middleware/authMiddleware");\napp.post("/api/v1/exams", billingAuth.requireAuth, billingAuth.requireRoles("student"), require("./middleware/premiumAccess").mockLimit);', 'require("./middleware/premiumAccess").mockLimit');

    for(const [file,content] of edits) {
        fs.writeFileSync(file,content,"utf8");console.log("Updated",path.relative(root,file));
    }
    console.log("Module 3 member3 registration complete (safe to rerun).");
} catch(error){console.error(error.message);process.exitCode=1;}
