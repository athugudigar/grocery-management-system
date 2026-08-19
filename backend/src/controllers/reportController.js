const prisma = require("../config/prisma");

// GET SALES REPORT
const getSalesReport = async (req, res) => {
  try {
    const now = new Date();

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const startOfTomorrow = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1
    );

    const totalSales = await prisma.sale.count();

    const totalRevenue = await prisma.sale.aggregate({
      _sum: {
        total: true,
      },
    });

    const todaySales = await prisma.sale.count({
      where: {
        createdAt: {
          gte: startOfToday,
          lt: startOfTomorrow,
        },
      },
    });

    const todayRevenue = await prisma.sale.aggregate({
      where: {
        createdAt: {
          gte: startOfToday,
          lt: startOfTomorrow,
        },
      },
      _sum: {
        total: true,
      },
    });

    const salesByPaymentMethod =
      await prisma.sale.groupBy({
        by: ["paymentMethod"],
        _count: {
          id: true,
        },
        _sum: {
          total: true,
        },
      });

    const recentSales = await prisma.sale.findMany({
      take: 10,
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

    res.status(200).json({
      summary: {
        totalSales,
        totalRevenue: totalRevenue._sum.total || 0,
        todaySales,
        todayRevenue: todayRevenue._sum.total || 0,
      },

      salesByPaymentMethod,

      recentSales,
    });
  } catch (error) {
    console.error("SALES REPORT ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET INVENTORY REPORT
const getInventoryReport = async (req, res) => {
  try {
    // Get all active products
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        stockQuantity: "asc",
      },
    });

    // Total active products
    const totalProducts = products.length;

    // Total stock quantity
    const totalStockQuantity = products.reduce(
      (total, product) =>
        total + product.stockQuantity,
      0
    );

    // Low stock products
    const lowStockProducts = products.filter(
      (product) =>
        product.stockQuantity <= product.minimumStock &&
        product.stockQuantity > 0
    );

    // Out of stock products
    const outOfStockProducts = products.filter(
      (product) =>
        product.stockQuantity === 0
    );

    // Stock IN transactions
    const stockIn = await prisma.inventoryTransaction.aggregate({
      where: {
        type: {
          in: ["PURCHASE", "RETURN", "ADJUSTMENT"],
        },
      },
      _sum: {
        quantity: true,
      },
    });

    // Stock OUT transactions
    const stockOut = await prisma.inventoryTransaction.aggregate({
      where: {
        type: {
          in: ["SALE", "DAMAGE"],
        },
      },
      _sum: {
        quantity: true,
      },
    });

    // Recent inventory transactions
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

    res.status(200).json({
      summary: {
        totalProducts,
        totalStockQuantity,

        lowStockCount:
          lowStockProducts.length,

        outOfStockCount:
          outOfStockProducts.length,

        totalStockIn:
          stockIn._sum.quantity || 0,

        totalStockOut:
          stockOut._sum.quantity || 0,
      },

      products,

      lowStockProducts,

      outOfStockProducts,

      recentTransactions,
    });
  } catch (error) {
    console.error("INVENTORY REPORT ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// GET CUSTOMER REPORT
const getCustomerReport = async (req, res) => {
  try {
    // Total customers
    const totalCustomers = await prisma.customer.count();

    // Customers who have at least one sale
    const customersWithPurchases = await prisma.customer.count({
      where: {
        sales: {
          some: {},
        },
      },
    });

    // Customers who have never made a purchase
    const customersWithoutPurchases =
      totalCustomers - customersWithPurchases;

    // Customer spending and order count
    const customerSpending = await prisma.sale.groupBy({
      by: ["customerId"],
      where: {
        customerId: {
          not: null,
        },
      },
      _count: {
        id: true,
      },
      _sum: {
        total: true,
      },
      orderBy: {
        _sum: {
          total: "desc",
        },
      },
    });

    // Get customer details for the grouped results
    const customerIds = customerSpending
      .map((item) => item.customerId)
      .filter((id) => id !== null);

    const customers = await prisma.customer.findMany({
      where: {
        id: {
          in: customerIds,
        },
      },
    });

    // Combine customer information with spending
    const topCustomers = customerSpending.map((item) => {
      const customer = customers.find(
        (c) => c.id === item.customerId
      );

      return {
        customer,
        totalOrders: item._count.id,
        totalSpent: item._sum.total || 0,
      };
    });

    // Recent customers
    const recentCustomers = await prisma.customer.findMany({
      take: 10,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        sales: {
          select: {
            id: true,
            invoiceNumber: true,
            total: true,
            paymentMethod: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    res.status(200).json({
      summary: {
        totalCustomers,
        customersWithPurchases,
        customersWithoutPurchases,
      },

      topCustomers,

      recentCustomers,
    });
  } catch (error) {
    console.error("CUSTOMER REPORT ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
module.exports = {
  getSalesReport,
  getInventoryReport,
  getCustomerReport,
};