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
    insert("server/src/routes/member4Routes.js", "module.exports = router;", 'router.use(require("./promoRoutes"));', 'require("./promoRoutes")');
    insert("client/src/features/member4Routes.jsx", "export default [", 'import PromoCodes from "./promos/PromoCodes";', 'import PromoCodes from');
    insert("client/src/features/member4Routes.jsx", "export default [", '    { path: "/admin/promo-codes", title: "Promo codes & vouchers", roles: ["admin"], Component: PromoCodes },', 'path: "/admin/promo-codes"', false);
    for(const [file,content] of edits) {
        fs.writeFileSync(file,content,"utf8");console.log("Updated",path.relative(root,file));
    }
    console.log("Module 3 member4 registration complete (safe to rerun).");
} catch(error){console.error(error.message);process.exitCode=1;}
