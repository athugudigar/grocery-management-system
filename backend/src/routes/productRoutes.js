const express = require("express");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create product
router.post("/", authMiddleware, createProduct);

// Get all products
router.get("/", authMiddleware, getProducts);

// Get product by ID
router.get("/:id", authMiddleware, getProductById);

// Update product
router.put("/:id", authMiddleware, updateProduct);

// Delete product
router.delete("/:id", authMiddleware, deleteProduct);

module.exports = router;