const express = require("express");

const {
  stockIn,
  stockOut,
  getInventoryTransactions,
} = require("../controllers/inventoryController");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

// Inventory history - all authenticated users
router.get(
  "/transactions",
  authenticate,
  getInventoryTransactions
);

// Stock changes - Admin / Manager
router.post(
  "/in",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  stockIn
);

router.post(
  "/out",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  stockOut
);

module.exports = router;