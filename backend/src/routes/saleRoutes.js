const express = require("express");

const {
  createSale,
  getSales,
  getSaleById,
} = require("../controllers/saleController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create sale
router.post("/", authMiddleware, createSale);

// Get all sales
router.get("/", authMiddleware, getSales);

// Get sale by ID
router.get("/:id", authMiddleware, getSaleById);

module.exports = router;