import { Router } from "express";
import Vehicle from "../models/Vehicle.js";

const router = Router();

// Create a vehicle
router.post("/", async (req, res) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ error: "Failed to create vehicle" });
  }
});

// Get all vehicles
router.get("/", async (_req, res) => {
  const vehicles = await Vehicle.find();
  res.json(vehicles);
});

export default router;
