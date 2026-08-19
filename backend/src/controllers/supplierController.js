const prisma = require("../config/prisma");

// ===============================
// CREATE SUPPLIER
// ===============================
const createSupplier = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Supplier name is required",
      });
    }

    const supplier = await prisma.supplier.create({
      data: {
        name: name.trim(),
        phone: phone?.trim() || null,
        email: email?.trim() || null,
        address: address?.trim() || null,
      },
    });

    return res.status(201).json({
      message: "Supplier created successfully",
      supplier,
    });
  } catch (error) {
    console.error("CREATE SUPPLIER ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// GET ALL SUPPLIERS
// ===============================
const getSuppliers = async (req, res) => {
  try {
    const suppliers = await prisma.supplier.findMany({
      include: {
        purchases: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json(suppliers);
  } catch (error) {
    console.error("GET SUPPLIERS ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// GET SUPPLIER BY ID
// ===============================
const getSupplierById = async (req, res) => {
  try {
    const supplierId = Number(req.params.id);

    if (
      !Number.isInteger(supplierId) ||
      supplierId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid supplier ID",
      });
    }

    const supplier = await prisma.supplier.findUnique({
      where: {
        id: supplierId,
      },
      include: {
        purchases: true,
      },
    });

    if (!supplier) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    return res.status(200).json(supplier);
  } catch (error) {
    console.error("GET SUPPLIER ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// UPDATE SUPPLIER
// ===============================
const updateSupplier = async (req, res) => {
  try {
    const supplierId = Number(req.params.id);

    const {
      name,
      phone,
      email,
      address,
    } = req.body;

    // Validate ID
    if (
      !Number.isInteger(supplierId) ||
      supplierId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid supplier ID",
      });
    }

    // Validate name
    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Supplier name is required",
      });
    }

    // Check supplier exists
    const existingSupplier =
      await prisma.supplier.findUnique({
        where: {
          id: supplierId,
        },
      });

    if (!existingSupplier) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    // Update supplier
    const supplier =
      await prisma.supplier.update({
        where: {
          id: supplierId,
        },
        data: {
          name: name.trim(),
          phone: phone?.trim() || null,
          email: email?.trim() || null,
          address: address?.trim() || null,
        },
      });

    return res.status(200).json({
      message: "Supplier updated successfully",
      supplier,
    });
  } catch (error) {
    console.error("UPDATE SUPPLIER ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// DELETE SUPPLIER
// ===============================
const deleteSupplier = async (req, res) => {
  try {
    const supplierId = Number(req.params.id);

    // Validate ID
    if (
      !Number.isInteger(supplierId) ||
      supplierId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid supplier ID",
      });
    }

    // Check supplier exists
    const supplier =
      await prisma.supplier.findUnique({
        where: {
          id: supplierId,
        },
        include: {
          purchases: true,
        },
      });

    if (!supplier) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    // Don't delete supplier with purchases
    if (supplier.purchases.length > 0) {
      return res.status(400).json({
        message:
          "Cannot delete supplier because purchases are associated with this supplier",
        purchaseCount:
          supplier.purchases.length,
      });
    }

    // Delete supplier
    await prisma.supplier.delete({
      where: {
        id: supplierId,
      },
    });

    return res.status(200).json({
      message: "Supplier deleted successfully",
    });
  } catch (error) {
    console.error("DELETE SUPPLIER ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// EXPORT
// ===============================
module.exports = {
  createSupplier,
  getSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
};