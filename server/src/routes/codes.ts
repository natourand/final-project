import { Router } from "express";
import dtc from "../dtc.json" assert { type: "json" };

const router = Router();

router.get("/:code", (req, res) => {
  const code = req.params.code.toUpperCase();
  const info = dtc[code];
  if (!info) return res.status(404).json({ error: "Code not found" });
  res.json(info);
});

export default router;
