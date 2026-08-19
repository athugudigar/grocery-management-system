const prisma = require("../config/prisma");

// CREATE PRODUCT
const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      barcode,
      description,
      purchasePrice,
      sellingPrice,
      stockQuantity,
      minimumStock,
      expiryDate,
      categoryId,
    } = req.body;

    // Basic validation
    if (!name || !sku || !purchasePrice || !sellingPrice || !categoryId) {
      return res.status(400).json({
        message:
          "name, sku, purchasePrice, sellingPrice and categoryId are required",
      });
    }

    // Check if SKU already exists
    const existingSku = await prisma.product.findUnique({
      where: {
        sku: sku,
      },
    });

    if (existingSku) {
      return res.status(409).json({
        message: "Product with this SKU already exists",
        sku: sku,
      });
    }

    // Check if barcode already exists
    if (barcode) {
      const existingBarcode = await prisma.product.findUnique({
        where: {
          barcode: barcode,
        },
      });

      if (existingBarcode) {
        return res.status(409).json({
          message: "Product with this barcode already exists",
          barcode: barcode,
        });
      }
    }

    // Create product
    const product = await prisma.product.create({
      data: {
        name,
        sku,
        barcode: barcode || null,
        description: description || null,
        purchasePrice,
        sellingPrice,
        stockQuantity: stockQuantity || 0,
        minimumStock: minimumStock || 5,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        categoryId: Number(categoryId),
      },
      include: {
        category: true,
      },
    });

    res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("CREATE PRODUCT ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET ALL PRODUCTS
const getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json(products);
  } catch (error) {
    console.error("GET PRODUCTS ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET SINGLE PRODUCT
const getProductById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const product = await prisma.product.findUnique({
      where: {
        id: id,
      },
      include: {
        category: true,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json(product);
  } catch (error) {
    console.error("GET PRODUCT ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const {
      name,
      sku,
      barcode,
      description,
      purchasePrice,
      sellingPrice,
      stockQuantity,
      minimumStock,
      expiryDate,
      categoryId,
    } = req.body;

    const existingProduct = await prisma.product.findUnique({
      where: {
        id: id,
      },
    });

    if (!existingProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Check SKU belongs to another product
    if (sku) {
      const existingSku = await prisma.product.findUnique({
        where: {
          sku: sku,
        },
      });

      if (existingSku && existingSku.id !== id) {
        return res.status(409).json({
          message: "Another product already uses this SKU",
          sku: sku,
        });
      }
    }

    // Check barcode belongs to another product
    if (barcode) {
      const existingBarcode = await prisma.product.findUnique({
        where: {
          barcode: barcode,
        },
      });

      if (existingBarcode && existingBarcode.id !== id) {
        return res.status(409).json({
          message: "Another product already uses this barcode",
          barcode: barcode,
        });
      }
    }

    const product = await prisma.product.update({
      where: {
        id: id,
      },
      data: {
        name,
        sku,
        barcode: barcode || null,
        description: description || null,
        purchasePrice,
        sellingPrice,
        stockQuantity,
        minimumStock,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        categoryId: categoryId ? Number(categoryId) : undefined,
      },
      include: {
        category: true,
      },
    });

    res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("UPDATE PRODUCT ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const existingProduct = await prisma.product.findUnique({
      where: {
        id: id,
      },
    });

    if (!existingProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    await prisma.product.delete({
      where: {
        id: id,
      },
    });

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("DELETE PRODUCT ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};