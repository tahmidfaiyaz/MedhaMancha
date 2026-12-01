const app = require("./app");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`MedhaMancha server running on port ${PORT}`);
    console.log(`http://localhost:${PORT}/health`);
});