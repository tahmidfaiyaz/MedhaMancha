// Find the installed feature manifests so routes and dashboard links stay in sync.

const modules = import.meta.glob("./member[1-4]Routes.jsx", { eager: true });

export const module1Routes = Object.keys(modules).sort().flatMap(key => modules[key].default);
