const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const HttpError = require("../utils/HttpError");

async function register(req, res) {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password || !phone) throw new HttpError(400, "Name, email, password and phone are required.");
  if (typeof password !== "string" || password.length < 6) throw new HttpError(400, "Password must contain at least 6 characters.");
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) throw new HttpError(409, "An account with this email already exists.");
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: passwordHash, phone, role: "patient" });
  res.status(201).json({ message: "Patient registered successfully.", user: publicUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) throw new HttpError(400, "Email and password are required.");
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, "Email or password is incorrect.");
  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: "1h" });
  res.json({ token, user: publicUser(user) });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}

module.exports = { register, login };
