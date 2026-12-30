require("dotenv").config({ quiet: true });

const app = require("./app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(
        `\x1b[32mAcheteur API running on \x1b[33mhttp://localhost:${PORT}\x1b[0m`,
    );
});
