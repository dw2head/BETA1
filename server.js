const express = require("express");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const fs = require("fs");
const path = require("path"); // ✅ ADD THIS

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());

// ✅ SERVE FILES FROM ROOT (no public folder)
app.use(express.static(__dirname));

// ✅ FIX: ROOT ROUTE
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const FILE = "users.json";

// Ensure file exists
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(FILE, JSON.stringify([]));
}

// Read users safely
function getUsers() {
  try {
    const data = fs.readFileSync(FILE, "utf-8");
    return JSON.parse(data || "[]");
  } catch (err) {
    return [];
  }
}

// Save users safely
function saveUsers(users) {
  fs.writeFileSync(FILE, JSON.stringify(users, null, 2));
}

// ================= REGISTER =================
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ msg: "All fields required" });
    }

    let users = getUsers();

    if (users.find(u => u.username === username)) {
      return res.status(409).json({ msg: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    users.push({
      username,
      password: hashed
    });

    saveUsers(users);

    res.status(201).json({ msg: "Registered successfully" });

  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ================= LOGIN =================
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ msg: "All fields required" });
    }

    let users = getUsers();

    const user = users.find(u => u.username === username);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.status(401).json({ msg: "Wrong password" });
    }

    res.status(200).json({ msg: "Login success" });

  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ================= START =================
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});