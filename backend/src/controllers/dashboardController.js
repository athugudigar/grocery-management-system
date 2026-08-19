const prisma = require("../config/prisma");

// ===============================
// GET DASHBOARD
// ===============================
const getDashboard = async (req, res) => {
  try {
    // Start of today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Start of tomorrow
    const startOfTomorrow = new Date(startOfToday);
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

    // ===============================
    // TOTAL SALES
    // ===============================
    const salesSummary = await prisma.sale.aggregate({
      _sum: {
        total: true,
      },
    });

    // ===============================
    // TODAY'S SALES
    // ===============================
    const todaySalesSummary = await prisma.sale.aggregate({
      where: {
        createdAt: {
          gte: startOfToday,
          lt: startOfTomorrow,
        },
      },
      _sum: {
        total: true,
      },
      _count: {
        id: true,
      },
    });

    // ===============================
    // TOTAL PURCHASES
    // ===============================
    const purchaseSummary = await prisma.purchase.aggregate({
      _sum: {
        total: true,
      },
    });

    // ===============================
    // TODAY'S PURCHASES
    // ===============================
    const todayPurchaseSummary =
      await prisma.purchase.aggregate({
        where: {
          createdAt: {
            gte: startOfToday,
            lt: startOfTomorrow,
          },
        },
        _sum: {
          total: true,
        },
        _count: {
          id: true,
        },
      });

    // ===============================
    // ACTIVE PRODUCTS
    // ===============================
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        sku: true,
        stockQuantity: true,
        minimumStock: true,
        purchasePrice: true,
        sellingPrice: true,
      },
    });

    // ===============================
    // LOW STOCK
    // ===============================
    const lowStockList = products.filter(
      (product) =>
        product.stockQuantity <= product.minimumStock
    );

    // ===============================
    // INVENTORY VALUE
    // ===============================
    const inventoryValue = products.reduce(
      (total, product) => {
        return (
          total +
          Number(product.stockQuantity) *
            Number(product.purchasePrice)
        );
      },
      0
    );

    // ===============================
    // COUNTS
    // ===============================
    const totalProducts = products.length;

    const totalCustomers =
      await prisma.customer.count();

    const totalSuppliers =
      await prisma.supplier.count();

    // ===============================
    // RECENT SALES
    // ===============================
    const recentSales = await prisma.sale.findMany({
      take: 5,

      orderBy: {
        createdAt: "desc",
      },

      include: {
        customer: true,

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

    // ===============================
    // RECENT PURCHASES
    // ===============================
    const recentPurchases =
      await prisma.purchase.findMany({
        take: 5,

        orderBy: {
          createdAt: "desc",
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

    // ===============================
    // RECENT INVENTORY TRANSACTIONS
    // ===============================
    const recentTransactions =
      await prisma.inventoryTransaction.findMany({
        take: 10,

        orderBy: {
          createdAt: "desc",
        },

        include: {
          product: true,

          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      });

    // ===============================
    // RESPONSE
    // ===============================
    return res.status(200).json({
     summary: {
  totalSales: Number(
    salesSummary._sum.total || 0
  ),

  todaySales: Number(
    todaySalesSummary._sum.total || 0
  ),

  todaySalesCount:
    todaySalesSummary._count.id,

  totalPurchases: Number(
    purchaseSummary._sum.total || 0
  ),

  todayPurchases: Number(
    todayPurchaseSummary._sum.total || 0
  ),

  todayPurchasesCount:
    todayPurchaseSummary._count.id,

  totalProducts,

  // IMPORTANT:
  // Dashboard.jsx expects lowStockCount
  lowStockCount:
    lowStockList.length,

  totalCustomers,

  totalSuppliers,

  inventoryValue,
},

recentSales,

recentPurchases,

// IMPORTANT:
// Dashboard.jsx expects lowStockProducts
lowStockProducts: lowStockList,

recentTransactions,
    });
  } catch (error) {
    console.error(
      "GET DASHBOARD ERROR:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// ===============================
// SALES REPORT
// ===============================
const getSalesReport = async (req, res) => {
  try {
    const sales = await prisma.sale.findMany({
      orderBy: {
        createdAt: "desc",
      },

      include: {
        customer: true,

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

    const totalSales = sales.reduce(
      (total, sale) => total + Number(sale.total),
      0
    );

    const totalTransactions = sales.length;

    return res.status(200).json({
      summary: {
        totalSales,
        totalTransactions,
      },

      sales,
    });
  } catch (error) {
    console.error("GET SALES REPORT ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboard,
  getSalesReport,
};