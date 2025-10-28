import { Router } from "express";
import DiagnosticSession from "../models/DiagnosticSession.js";
import { computeHealthSummary } from "../services/summary.js";

const router = Router();

// Create new diagnostic session
router.post("/session", async (req, res) => {
  try {
    const session = await DiagnosticSession.create(req.body);
    const summary = computeHealthSummary(session);
    res.json({ ...session.toObject(), summary });
  } catch (err) {
    res.status(500).json({ error: "Failed to save diagnostic session" });
  }
});

// Get summary by vehicle ID
router.get("/summary/:vehicleId", async (req, res) => {
  const { vehicleId } = req.params;
  const latest = await DiagnosticSession.findOne({ vehicleId }).sort({ timestamp: -1 });
  if (!latest) return res.status(404).json({ error: "No sessions found" });
  const summary = computeHealthSummary(latest);
  res.json(summary);
});

export default router;
