const express = require("express");

const {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

// View categories
router.get("/", authenticate, getCategories);
router.get("/:id", authenticate, getCategoryById);

// Admin / Manager
router.post(
  "/",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  createCategory
);

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  updateCategory
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  deleteCategory
);

module.exports = router;