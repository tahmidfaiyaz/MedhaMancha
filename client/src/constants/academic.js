export const LEVEL_OPTIONS = ["SSC", "HSC"].map(value => ({ value, label: value }));
export const GROUP_OPTIONS = [
    { value: "science", label: "Science" },
    { value: "humanities", label: "Humanities" },
    { value: "business_studies", label: "Business Studies" }
];
export const BOARD_OPTIONS = [
    "dhaka", "rajshahi", "chattogram", "cumilla", "jashore",
    "barishal", "sylhet", "dinajpur", "mymensingh"
].map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }));
