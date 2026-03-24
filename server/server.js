require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// ✅ MIDDLEWARE
app.use(express.json());
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// ✅ CONNECT MONGODB (ATLAS)
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("Mongo Error:", err));

// =======================
// 👤 USER MODEL
// =======================
const UserSchema = new mongoose.Schema({
  email: String,
  password: String
});

const User = mongoose.model("User", UserSchema);

// =======================
// 📊 LEAD MODEL
// =======================
const LeadSchema = new mongoose.Schema({
  name: String,
  email: String,
  status: {
    type: String,
    default: "New"
  }
});

const Lead = mongoose.model("Lead", LeadSchema);

// =======================
// 🔐 AUTH MIDDLEWARE (FIXED)
// =======================
const auth = (req, res, next) => {
  const authHeader = req.header("Authorization");

  if (!authHeader) return res.status(401).send("No token");

  try {
    const token = authHeader.split(" ")[1]; // ✅ FIX
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch {
    res.status(401).send("Invalid token");
  }
};

// =======================
// 🧪 TEST ROUTE
// =======================
app.get("/", (req, res) => {
  res.send("Server is working ✅");
});

// =======================
// 🔐 LOGIN
// =======================
app.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) return res.status(400).send("User not found");

    const isMatch = await bcrypt.compare(
      req.body.password,
      user.password
    );

    if (!isMatch) return res.status(400).send("Wrong password");

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET
    );

    res.json({ token });
  } catch (err) {
    res.status(500).send("Login error");
  }
});

// =======================
// ➕ ADD LEAD
// =======================
app.post("/add", auth, async (req, res) => {
  const lead = new Lead(req.body);
  await lead.save();
  res.send("Lead added");
});

// =======================
// 📥 GET LEADS
// =======================
app.get("/leads", auth, async (req, res) => {
  const leads = await Lead.find();
  res.json(leads);
});

// =======================
// ❌ DELETE LEAD
// =======================
app.delete("/delete/:id", auth, async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.send("Deleted");
});

// =======================
// 🔄 UPDATE STATUS
// =======================
app.put("/update/:id", auth, async (req, res) => {
  const updated = await Lead.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );

  res.json(updated);
});

// =======================
// 🚀 START SERVER + AUTO ADMIN
// =======================
const PORT = process.env.PORT || 3002;

app.listen(PORT, async () => {
  console.log("Server running on", PORT);

  const existing = await User.findOne({ email: "admin@gmail.com" });

  if (!existing) {
    const hashed = await bcrypt.hash("123456", 10);

    await User.create({
      email: "admin@gmail.com",
      password: hashed
    });

    console.log("Admin auto-created ✅");
  } else {
    console.log("Admin already exists 👍");
  }
});