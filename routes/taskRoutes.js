import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";

const router = Router();
const allowedFields = ["title", "description", "isCompleted", "dueDate"];

function validId(id, res) {
  if (mongoose.isValidObjectId(id)) return true;
  res.status(400).json({ success: false, message: "Invalid task ID format." });
  return false;
}

function validate(body, partial = false) {
  const errors = [];
  for (const key of Object.keys(body)) {
    if (!allowedFields.includes(key)) errors.push(`"${key}" is not an allowed field.`);
  }
  if (!partial && (typeof body.title !== "string" || !body.title.trim())) errors.push("Title is required and must be a non-empty string.");
  if (partial && Object.hasOwn(body, "title") && (typeof body.title !== "string" || !body.title.trim())) errors.push("Title must be a non-empty string.");
  if (typeof body.title === "string" && body.title.trim().length > 100) errors.push("Title cannot exceed 100 characters.");
  if (Object.hasOwn(body, "description") && typeof body.description !== "string") errors.push("Description must be a string.");
  if (Object.hasOwn(body, "isCompleted") && typeof body.isCompleted !== "boolean") errors.push("isCompleted must be a boolean.");
  if (Object.hasOwn(body, "dueDate") && body.dueDate !== null && (typeof body.dueDate !== "string" || Number.isNaN(Date.parse(body.dueDate)))) errors.push("dueDate must be a valid date string or null.");
  return errors;
}

router.post("/", async (req, res, next) => {
  try {
    const errors = validate(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: "Validation failed.", errors });
    const task = await Task.create(req.body);
    res.status(201).json({ success: true, data: task });
  } catch (err) { next(err); }
});

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.completed !== undefined) {
      if (!["true", "false"].includes(req.query.completed)) return res.status(400).json({ success: false, message: "The completed query parameter must be true or false." });
      filter.isCompleted = req.query.completed === "true";
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!validId(req.params.id, res)) return;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.status(200).json({ success: true, data: task });
  } catch (err) { next(err); }
});

router.put("/:id", updateTask);
router.patch("/:id", updateTask);

async function updateTask(req, res, next) {
  try {
    if (!validId(req.params.id, res)) return;
    const errors = validate(req.body, true);
    if (errors.length) return res.status(400).json({ success: false, message: "Validation failed.", errors });
    if (!Object.keys(req.body).length) return res.status(400).json({ success: false, message: "Provide at least one field to update." });
    const task = await Task.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.status(200).json({ success: true, data: task });
  } catch (err) { next(err); }
}

router.delete("/:id", async (req, res, next) => {
  try {
    if (!validId(req.params.id, res)) return;
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.status(200).json({ success: true, message: "Task deleted successfully.", data: { id: task.id } });
  } catch (err) { next(err); }
});

export default router;
