const express = require("express");

const {
  createPurchase,
  getPurchases,
  getPurchaseById,
} = require("../controllers/purchaseController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create purchase
router.post("/", authMiddleware, createPurchase);

// Get all purchases
router.get("/", authMiddleware, getPurchases);

// Get purchase by ID
router.get("/:id", authMiddleware, getPurchaseById);

module.exports = router;