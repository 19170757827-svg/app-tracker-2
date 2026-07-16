const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data.json");
const TOKEN = process.env.TOKEN || "";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function loadData() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
}

function saveData(records) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), "utf-8");
}

app.post("/track", (req, res) => {
  if (TOKEN && req.query.token !== TOKEN) {
    return res.status(401).json({ error: "unauthorized" });
  }
  const appName = req.body.app;
  if (!appName) return res.status(400).json({ error: "missing app" });

  const records = loadData();
  records.push({ app: appName, timestamp: new Date().toISOString() });
  if (records.length > 200) records.splice(0, records.length - 200);
  saveData(records);

  res.json({ ok: true, app: appName });
});

app.get("/recent", (req, res) => {
  if (TOKEN && req.query.token !== TOKEN) {
    return res.status(401).json({ error: "unauthorized" });
  }
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);
  const records = loadData();
  res.json(records.slice(-limit));
});

app.listen(PORT, () => console.log("Running on port " + PORT));
