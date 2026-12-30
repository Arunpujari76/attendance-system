const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const USERS_FILE = path.join(__dirname, "users.json");
const ATTENDANCE_FILE = path.join(__dirname, "attendance.json");

// Create files if missing
if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(ATTENDANCE_FILE)) {
    fs.writeFileSync(ATTENDANCE_FILE, JSON.stringify([], null, 2));
}

// Helpers
function readJSON(file) {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (err) {
        console.error(err);
        return [];
    }
}

function writeJSON(file, data) {
    try {
        fs.writeFileSync(file, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.error(err);
        return false;
    }
}

// Home
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Attendance Server Running"
    });
});

/* ==========================
   REGISTER
========================== */
app.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            error: "Username and password required"
        });
    }

    const users = readJSON(USERS_FILE);

    const exists = users.find(
        user => user.username === username
    );

    if (exists) {
        return res.status(400).json({
            error: "Username already exists"
        });
    }

    users.push({
        username,
        password
    });

    writeJSON(USERS_FILE, users);

    res.json({
        success: true,
        message: "Registration successful"
    });
});

/* ==========================
   LOGIN
========================== */
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const users = readJSON(USERS_FILE);

    const user = users.find(
        u =>
            u.username === username &&
            u.password === password
    );

    if (!user) {
        return res.status(401).json({
            error: "Invalid username or password"
        });
    }

    res.json({
        success: true,
        message: "Login successful"
    });
});

/* ==========================
   MARK ATTENDANCE
========================== */
app.post("/mark-attendance", (req, res) => {
    const {
        studentName,
        studentId,
        timestamp
    } = req.body;

    if (!studentName || !studentId) {
        return res.status(400).json({
            error: "Student name and ID required"
        });
    }

    const attendance = readJSON(ATTENDANCE_FILE);

    const today = new Date()
        .toISOString()
        .split("T")[0];

    const alreadyMarked = attendance.find(record => {
        return (
            record.studentId === studentId &&
            record.date === today
        );
    });

    if (alreadyMarked) {
        return res.status(400).json({
            error: "Attendance already marked today"
        });
    }

    const record = {
        studentName,
        studentId,
        timestamp:
            timestamp || new Date().toLocaleString(),
        date: today
    };

    attendance.push(record);

    writeJSON(ATTENDANCE_FILE, attendance);

    res.status(201).json({
        success: true,
        record
    });
});

/* ==========================
   GET RECORDS
========================== */
app.get("/records", (req, res) => {
    const attendance = readJSON(ATTENDANCE_FILE);

    res.json(attendance);
});

/* ==========================
   START SERVER
========================== */
app.listen(PORT, "0.0.0.0", () => {
    console.log(
        `Server running at http://localhost:${PORT}`
    );
});