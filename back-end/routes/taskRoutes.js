const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  createTask,
  getTasks,
  getSingleTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

// Manager only
router.post("/", protect, authorizeRoles("manager"), createTask);

// All roles can view tasks (controller filters access)
router.get("/", protect, authorizeRoles("admin", "manager", "user"), getTasks);

router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "manager", "user"),
  getSingleTask
);

// Manager and assigned User can update
router.put(
  "/:id",
  protect,
  authorizeRoles("manager", "user"),
  updateTask
);

// Manager only
router.delete("/:id", protect, authorizeRoles("manager"), deleteTask);

module.exports = router;