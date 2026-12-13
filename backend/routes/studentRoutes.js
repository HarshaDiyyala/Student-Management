import express from "express";
import mongoose from "mongoose";
import Student from "../models/Student.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();
    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { course: { $regex: search, $options: "i" } }
          ]
        }
      : {};
    const students = await Student.find(filter).sort({ createdAt: -1 });
    res.json(students);
  } catch {
    res.status(500).json({ message: "Could not fetch students." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, email, course, year } = req.body;
    if (!name?.trim() || !email?.trim() || !course?.trim() || year === undefined) {
      return res.status(400).json({ message: "Please fill in all fields." });
    }
    const student = await Student.create({ name, email, course, year: Number(year) });
    res.status(201).json(student);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This email is already registered." });
    if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
    res.status(500).json({ message: "Could not add student." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID." });
    const { name, email, course, year } = req.body;
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { name, email, course, year: Number(year) },
      { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ message: "Student not found." });
    res.json(student);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This email is already registered." });
    if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
    res.status(500).json({ message: "Could not update student." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID." });
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found." });
    res.json({ message: "Student deleted successfully." });
  } catch {
    res.status(500).json({ message: "Could not delete student." });
  }
});

export default router;
