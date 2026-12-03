const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const { registerUser,
        loginUser ,
        getAllUsers,
         createManager,
        getAllAccounts,
        deleteUser, 
      } = require("../controllers/userControllers");

router.post("/register", registerUser);

router.post("/login", loginUser);

// Admin: Get all accounts
router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  getAllAccounts
);

// Manager: Get all registered users
router.get(
  "/",
  protect,
  authorizeRoles("manager"),
  getAllUsers
);

router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "Profile accessed successfully",
    user: req.user,
  });
});

router.get(
  "/manager-dashboard",
  protect,
  authorizeRoles("manager"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome Manager!",
    });
  }
);

router.post(
  "/create-manager",
  protect,
  authorizeRoles("admin"),
  createManager
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("manager"),
  deleteUser
);
module.exports = router;