import express from "express";
import Favorite from "../models/Favorite.js";
const router = express.Router();

router.get("/", async (_req, res) => {
  // Sort in the order items were added (oldest first)
  const items = await Favorite.find().sort({ addedAt: 1 }).lean();
  res.json(items);
});

router.post("/", async (req, res) => {
  const { eventId, ...rest } = req.body || {};
  if (!eventId) return res.status(400).json({ error: "eventId_required" });
  const doc = await Favorite.findOneAndUpdate(
    { eventId },
    { $set: { eventId, ...rest }, $setOnInsert: { addedAt: new Date() } },
    { upsert: true, new: true }
  );
  res.json(doc);
});

router.delete("/:eventId", async (req, res) => {
  await Favorite.deleteOne({ eventId: req.params.eventId });
  res.json({ ok: true });
});

export default router;
