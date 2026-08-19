const prisma = require("../config/prisma");

// ===============================
// CREATE PURCHASE
// ===============================
const createPurchase = async (req, res) => {
  try {
    const {
      purchaseNumber,
      supplierId,
      items,
    } = req.body;

    const userId = Number(req.user.userId);

    // Validate authentication
    if (!userId || !Number.isInteger(userId)) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    // Validate purchase number
    if (!purchaseNumber) {
      return res.status(400).json({
        message: "purchaseNumber is required",
      });
    }

    // Validate supplier
    const parsedSupplierId = Number(supplierId);

    if (
      !Number.isInteger(parsedSupplierId) ||
      parsedSupplierId <= 0
    ) {
      return res.status(400).json({
        message: "Valid supplierId is required",
      });
    }

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "At least one purchase item is required",
      });
    }

    // Check duplicate purchase number
    const existingPurchase = await prisma.purchase.findUnique({
      where: {
        purchaseNumber,
      },
    });

    if (existingPurchase) {
      return res.status(409).json({
        message: "Purchase with this purchase number already exists",
        purchaseNumber,
      });
    }

    // Check supplier
    const supplier = await prisma.supplier.findUnique({
      where: {
        id: parsedSupplierId,
      },
    });

    if (!supplier) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      let total = 0;
      const purchaseItemsData = [];

      // ===============================
      // VALIDATE PRODUCTS
      // ===============================
      for (const item of items) {
        const productId = Number(item.productId);
        const quantity = Number(item.quantity);
        const price = Number(item.price);

        if (
          !Number.isInteger(productId) ||
          productId <= 0
        ) {
          throw new Error(
            "Each item must contain a valid productId"
          );
        }

        if (
          !Number.isInteger(quantity) ||
          quantity <= 0
        ) {
          throw new Error(
            "Each item must contain a positive integer quantity"
          );
        }

        if (
          !Number.isFinite(price) ||
          price < 0
        ) {
          throw new Error(
            "Each item must contain a valid purchase price"
          );
        }

        // Find product
        const product = await tx.product.findUnique({
          where: {
            id: productId,
          },
        });

        if (!product) {
          throw new Error(
            `Product with ID ${productId} not found`
          );
        }

        // Don't allow inactive products
        if (!product.isActive) {
          throw new Error(
            `Product ${product.name} is inactive`
          );
        }

        const itemSubtotal = price * quantity;

        total += itemSubtotal;

        purchaseItemsData.push({
          productId,
          quantity,
          price,
          subtotal: itemSubtotal,
        });
      }

      // ===============================
      // CREATE PURCHASE
      // ===============================
      const purchase = await tx.purchase.create({
        data: {
          purchaseNumber,
          supplierId: parsedSupplierId,
          userId,
          total,
        },
      });

      // ===============================
      // CREATE ITEMS + UPDATE STOCK
      // + INVENTORY TRANSACTIONS
      // ===============================
      for (const item of purchaseItemsData) {
        // Create PurchaseItem
        await tx.purchaseItem.create({
          data: {
            purchaseId: purchase.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal,
          },
        });

        // Increase stock
        await tx.product.update({
          where: {
            id: item.productId,
          },
          data: {
            stockQuantity: {
              increment: item.quantity,
            },

            // Keep purchase price updated
            purchasePrice: item.price,
          },
        });

        // Create inventory transaction
        await tx.inventoryTransaction.create({
          data: {
            productId: item.productId,
            userId,
            type: "PURCHASE",
            quantity: item.quantity,
            referenceId: purchase.id,
            note: `Purchase ${purchaseNumber}`,
          },
        });
      }

      // ===============================
      // RETURN COMPLETE PURCHASE
      // ===============================
      return await tx.purchase.findUnique({
        where: {
          id: purchase.id,
        },
        include: {
          supplier: true,

          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },

          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });

    return res.status(201).json({
      message: "Purchase created successfully",
      purchase: result,
    });
  } catch (error) {
    console.error("CREATE PURCHASE ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// GET ALL PURCHASES
// ===============================
const getPurchases = async (req, res) => {
  try {
    const purchases = await prisma.purchase.findMany({
      include: {
        supplier: true,

        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },

        items: {
          include: {
            product: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json(purchases);
  } catch (error) {
    console.error("GET PURCHASES ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// GET PURCHASE BY ID
// ===============================
const getPurchaseById = async (req, res) => {
  try {
    const purchaseId = Number(req.params.id);

    if (
      !Number.isInteger(purchaseId) ||
      purchaseId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid purchase ID",
      });
    }

    const purchase = await prisma.purchase.findUnique({
      where: {
        id: purchaseId,
      },

      include: {
        supplier: true,

        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },

        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!purchase) {
      return res.status(404).json({
        message: "Purchase not found",
      });
    }

    return res.status(200).json(purchase);
  } catch (error) {
    console.error("GET PURCHASE ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createPurchase,
  getPurchases,
  getPurchaseById,
};