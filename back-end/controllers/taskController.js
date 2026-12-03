const Task = require("../models/Task");
const User = require("../models/User");
const mongoose = require("mongoose");

// CREATE TASK - MANAGER ONLY
const createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate, assignedTo } = req.body;

       // Validate due date
            const selectedDueDate = new Date(`${dueDate}T00:00:00`);

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (
            isNaN(selectedDueDate.getTime()) ||
            selectedDueDate < today
            ) {
            return res.status(400).json({
                message: "Due date cannot be in the past",
            });
            }
            
          if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
          return res.status(400).json({
             message: "Invalid user ID",
            });
            }

    // Check whether the selected user exists
    const assignedUser = await User.findOne({
      _id: assignedTo,
      role: "user",
    });

    if (!assignedUser) {
      return res.status(404).json({
        message: "Registered user not found",
      });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate: dueDate || null,
      assignedTo: assignedUser._id,
      createdBy: req.user.id,
    });

    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    res.status(201).json({
      message: "Task created successfully!",
      task: populatedTask,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET TASKS
const getTasks = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "user") {
      filter.assignedTo = req.user.id;
    } else if (!["manager", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Tasks fetched successfully!",
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET SINGLE TASK
const getSingleTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    let filter = { _id: id };

    if (req.user.role === "user") {
      filter.assignedTo = req.user.id;
    } else if (!["manager", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const task = await Task.findOne(filter)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.status(200).json({
      message: "Task fetched successfully!",
      task,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (req.user.role === "user") {
      // User can update only their assigned task status
      if (task.assignedTo.toString() !== req.user.id) {
        return res.status(403).json({
          message: "You cannot update this task",
        });
      }

      const allowedFields = ["status"];
      const receivedFields = Object.keys(req.body);

      if (
        receivedFields.length !== 1 ||
        receivedFields.some((field) => !allowedFields.includes(field))
      ) {
        return res.status(403).json({
          message: "Users can update only task status",
        });
      }

      if (
        !["Pending", "In Progress", "Completed"].includes(req.body.status)
      ) {
        return res.status(400).json({
          message: "Invalid task status",
        });
      }

      task.status = req.body.status;
    } else if (req.user.role === "manager") {
      // Manager can update task details
      const { title, description, status, priority, dueDate } = req.body;

      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (status !== undefined) task.status = status;
      if (priority !== undefined) task.priority = priority;
      if (dueDate !== undefined) task.dueDate = dueDate || null;
    } else {
      return res.status(403).json({
        message: "You don't have permission to update tasks",
      });
    }

    await task.save();

    const updatedTask = await Task.findById(id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    res.status(200).json({
      message: "Task updated successfully!",
      task: updatedTask,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

// DELETE TASK - MANAGER ONLY
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (req.user.role !== "manager") {
      return res.status(403).json({
        message: "Only managers can delete tasks",
      });
    }

    await task.deleteOne();

    res.status(200).json({
      message: "Task deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getSingleTask,
  updateTask,
  deleteTask,
};
