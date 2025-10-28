import { Router } from "express";
// import bcrypt from "bcrypt";
// import User from "../models/User.js";
// import { signToken } from "../utils/jwt.js";

const router = Router();

// // Register user
// router.post("/register", async (req, res) => {
//   const { name, email, password } = req.body;
//   const hash = await bcrypt.hash(password, 10);
//   const user = await User.create({ name, email, passwordHash: hash });
//   const token = signToken(user.id);
//   res.json({ token });
// });

// // Login user
// router.post("/login", async (req, res) => {
//   const { email, password } = req.body;
//   const user = await User.findOne({ email });
//   if (!user) return res.status(400).json({ error: "User not found" });
//   const match = await bcrypt.compare(password, user.passwordHash);
//   if (!match) return res.status(400).json({ error: "Invalid password" });
//   const token = signToken(user.id);
//   res.json({ token });
// });

export default router;
