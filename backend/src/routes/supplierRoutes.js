const express = require("express");

const {
  createSupplier,
  getSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
} = require("../controllers/supplierController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ===============================
// CREATE SUPPLIER
// ===============================
router.post(
  "/",
  authMiddleware,
  createSupplier
);

// ===============================
// GET ALL SUPPLIERS
// ===============================
router.get(
  "/",
  authMiddleware,
  getSuppliers
);

// ===============================
// GET SUPPLIER BY ID
// ===============================
router.get(
  "/:id",
  authMiddleware,
  getSupplierById
);

// ===============================
// UPDATE SUPPLIER
// ===============================
router.put(
  "/:id",
  authMiddleware,
  updateSupplier
);

// ===============================
// DELETE SUPPLIER
// ===============================
router.delete(
  "/:id",
  authMiddleware,
  deleteSupplier
);

module.exports = router;