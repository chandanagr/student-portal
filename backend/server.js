const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const FILE = "./backend/data.json";

app.get("/data", (req, res) => {
    const data = JSON.parse(fs.readFileSync(FILE));
    res.json(data.contacts);
});

app.post("/contact", (req, res) => {
    const data = JSON.parse(fs.readFileSync(FILE));
    data.contacts.push(req.body);
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
    res.json({ message: "Data saved successfully" });
});

app.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (username === "admin" && password === "123") {
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

app.listen(5000, () => console.log("Server running on port 5000"));
