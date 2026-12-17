// Fixed supported programmes are application rules, not hardcoded subject lists.
const programmes = ["SSC", "HSC", "IAL", "IGCSE", "SAT", "IELTS", "TOEFL", "GRE", "PTE"];
const normalize = value => value.trim().replace(/\s+/g, " ").toLowerCase();
module.exports = { programmes, normalize };
