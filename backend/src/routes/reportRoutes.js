const express = require("express");

const {
  getSalesReport,
  getInventoryReport,
  getCustomerReport,
} = require("../controllers/reportController");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/sales",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  getSalesReport
);

router.get(
  "/inventory",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  getInventoryReport
);

router.get(
  "/customers",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  getCustomerReport
);

module.exports = router;