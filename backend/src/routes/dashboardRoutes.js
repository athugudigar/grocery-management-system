const express = require("express");

const router = express.Router();

const {
  getDashboard,
   getSalesReport,
} = require("../controllers/dashboardController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getDashboard);
router.get("/sales", authMiddleware, getSalesReport);

module.exports = router;