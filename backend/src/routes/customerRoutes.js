const express = require("express");

const {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} = require("../controllers/customerController");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

// All authenticated users can view customers
router.get("/", authenticate, getCustomers);
router.get("/:id", authenticate, getCustomerById);

// All authenticated users can create/update customers
router.post("/", authenticate, createCustomer);
router.put("/:id", authenticate, updateCustomer);

// Only Admin / Manager can delete
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  deleteCustomer
);

module.exports = router;