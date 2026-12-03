
import mongoose from "mongoose";
import express from "express";
import Event from "../models/events.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL EVENTS - Public
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET SINGLE EVENT - Public
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid event ID" });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({
      success: true,
      event
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CREATE EVENT - Admin Only
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.create(req.body);

    res.status(201).json({
      success: true,
      message: "Event created successfully!",
      event
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE EVENT - Admin Only
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid event ID" });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({
      success: true,
      message: "Event updated successfully!",
      event
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE EVENT - Admin Only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid event ID" });
    }

    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({
      success: true,
      message: "Event deleted successfully!"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
