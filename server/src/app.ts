import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/db.js";

import authRoutes from "./routes/auth.js";
import vehicleRoutes from "./routes/vehicles.js";
import diagnosticRoutes from "./routes/diagnostics.js";
import codeRoutes from "./routes/codes.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// Connect DB
connectDB(process.env.MONGO_URI || "");

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/diagnostics", diagnosticRoutes);
app.use("/api/codes", codeRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚗 Server running on port ${PORT}`));
