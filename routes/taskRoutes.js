const express = require('express');
const router = express.Router();
const Task = require('../models/task');
const { protect } = require('../middlewares/authMiddleware');

// ✅ Get all tasks for the logged-in user (with optional filter and due date sort)
router.get('/', protect, async (req, res) => {
  try {
    const { status } = req.query; // 'completed', 'incomplete', or undefined

    const filter = { user: req.user.id };

    if (status === 'completed') {
      filter.completed = true;
    } else if (status === 'incomplete') {
      filter.completed = false;
    }

    const tasks = await Task.find(filter).sort({ dueDate: 1 }); // Sort by nearest due date
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ✅ Create a new task
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      dueDate,
      user: req.user.id
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: 'Invalid data', error: err.message });
  }
});

// ✅ Toggle completion status of a task
router.put('/:id/toggle', protect, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });

    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.completed = !task.completed;
    await task.save();

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ✅ Mark a task as completed (hardcoded true)
router.put('/:id/complete', protect, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { completed: true },
      { new: true }
    );

    if (!task) return res.status(404).json({ message: 'Task not found' });

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ✅ Update a task (title, description, dueDate)
router.put('/:id', protect, async (req, res) => {
  try {
    const { title, description, dueDate } = req.body;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { title, description, dueDate },
      { new: true }
    );

    if (!task) return res.status(404).json({ message: 'Task not found' });

    res.json(task);
  } catch (err) {
    res.status(400).json({ message: 'Invalid update data', error: err.message });
  }
});

// ✅ Delete a task
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!task) return res.status(404).json({ message: 'Task not found' });

    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;


