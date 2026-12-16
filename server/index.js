require("dotenv").config();
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.listen(PORT, () => {
    console.log(
        `\x1b[32mAcheteur API running on \x1b[33mhttp://localhost:${PORT}\x1b[0m`,
    );
});
