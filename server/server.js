const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// ✅ MIDDLEWARE
app.use(express.json());
app.use(cors());

// ✅ CONNECT MONGODB
mongoose.connect("mongodb://127.0.0.1:27017/leadflow")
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
// 🔐 AUTH MIDDLEWARE
// =======================
const auth = (req, res, next) => {
  const token = req.header("Authorization");

  if (!token) return res.status(401).send("No token");

  try {
    const verified = jwt.verify(token, "secret123");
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
// 🔐 LOGIN (FIXED)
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

    const token = jwt.sign({ id: user._id }, "secret123");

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
app.listen(3002, async () => {
  console.log("Server running on 3002");

  // 🔥 AUTO CREATE ADMIN (FIXED)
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
