const prisma = require("../config/prisma");

// ===============================
// STOCK IN
// ===============================
const stockIn = async (req, res) => {
  try {
    const { productId, quantity, note, referenceId } = req.body;

    const userId = Number(req.user.userId);
    const parsedProductId = Number(productId);
    const parsedQuantity = Number(quantity);
    const parsedReferenceId =
      referenceId !== undefined &&
      referenceId !== null &&
      referenceId !== ""
        ? Number(referenceId)
        : null;

    // Validate productId
    if (!Number.isInteger(parsedProductId) || parsedProductId <= 0) {
      return res.status(400).json({
        message: "Valid productId is required",
      });
    }

    // Validate quantity
    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    // Validate referenceId if provided
    if (
      parsedReferenceId !== null &&
      (!Number.isInteger(parsedReferenceId) || parsedReferenceId <= 0)
    ) {
      return res.status(400).json({
        message: "referenceId must be a valid positive integer",
      });
    }

    // Validate authenticated user
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        message: "Invalid authenticated user",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Find product inside transaction
      const product = await tx.product.findUnique({
        where: {
          id: parsedProductId,
        },
      });

      if (!product) {
        const error = new Error("Product not found");
        error.statusCode = 404;
        throw error;
      }

      if (!product.isActive) {
        const error = new Error("Product is inactive");
        error.statusCode = 400;
        throw error;
      }

      // Increase stock
      const updatedProduct = await tx.product.update({
        where: {
          id: parsedProductId,
        },
        data: {
          stockQuantity: {
            increment: parsedQuantity,
          },
        },
      });

      // Create inventory transaction
      const transaction = await tx.inventoryTransaction.create({
        data: {
          productId: parsedProductId,
          userId,
          type: "PURCHASE",
          quantity: parsedQuantity,
          referenceId: parsedReferenceId,
          note: note || "Stock received",
        },
      });

      return {
        updatedProduct,
        transaction,
      };
    });

    return res.status(201).json({
      message: "Stock added successfully",
      ...result,
    });
  } catch (error) {
    console.error("STOCK IN ERROR:", error);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// STOCK OUT
// ===============================
const stockOut = async (req, res) => {
  try {
    const { productId, quantity, note, referenceId } = req.body;

    const userId = Number(req.user.userId);
    const parsedProductId = Number(productId);
    const parsedQuantity = Number(quantity);
    const parsedReferenceId =
      referenceId !== undefined &&
      referenceId !== null &&
      referenceId !== ""
        ? Number(referenceId)
        : null;

    // Validate productId
    if (!Number.isInteger(parsedProductId) || parsedProductId <= 0) {
      return res.status(400).json({
        message: "Valid productId is required",
      });
    }

    // Validate quantity
    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    // Validate referenceId if provided
    if (
      parsedReferenceId !== null &&
      (!Number.isInteger(parsedReferenceId) || parsedReferenceId <= 0)
    ) {
      return res.status(400).json({
        message: "referenceId must be a valid positive integer",
      });
    }

    // Validate authenticated user
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        message: "Invalid authenticated user",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Find product inside transaction
      const product = await tx.product.findUnique({
        where: {
          id: parsedProductId,
        },
      });

      if (!product) {
        const error = new Error("Product not found");
        error.statusCode = 404;
        throw error;
      }

      if (!product.isActive) {
        const error = new Error("Product is inactive");
        error.statusCode = 400;
        throw error;
      }

      // Check stock
      if (product.stockQuantity < parsedQuantity) {
        const error = new Error("Insufficient stock");
        error.statusCode = 400;
        error.currentStock = product.stockQuantity;
        error.requestedQuantity = parsedQuantity;
        throw error;
      }

      // Decrease stock
      const updatedProduct = await tx.product.update({
        where: {
          id: parsedProductId,
        },
        data: {
          stockQuantity: {
            decrement: parsedQuantity,
          },
        },
      });

      // Create inventory transaction
      const transaction = await tx.inventoryTransaction.create({
        data: {
          productId: parsedProductId,
          userId,
          type: "SALE",
          quantity: parsedQuantity,
          referenceId: parsedReferenceId,
          note: note || "Stock sold",
        },
      });

      return {
        updatedProduct,
        transaction,
      };
    });

    return res.status(201).json({
      message: "Stock removed successfully",
      ...result,
    });
  } catch (error) {
    console.error("STOCK OUT ERROR:", error);

    if (error.statusCode === 400 && error.message === "Insufficient stock") {
      return res.status(400).json({
        message: error.message,
        currentStock: error.currentStock,
        requestedQuantity: error.requestedQuantity,
      });
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// GET INVENTORY TRANSACTION HISTORY
// ===============================
const getInventoryTransactions = async (req, res) => {
  try {
    const transactions = await prisma.inventoryTransaction.findMany({
      include: {
        product: true,

        // IMPORTANT:
        // Never return password from the User table.
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json(transactions);
  } catch (error) {
    console.error("GET INVENTORY TRANSACTIONS ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  stockIn,
  stockOut,
  getInventoryTransactions,
};