const prisma = require("../config/prisma");

// ===============================
// CREATE SALE
// ===============================
const createSale = async (req, res) => {
  try {
    const {
      invoiceNumber,
      customerId,
      items,
      paymentMethod,
      discount = 0,
      tax = 0,
    } = req.body;

    const userId = Number(req.user.userId);

    // ===============================
    // VALIDATE AUTHENTICATION
    // ===============================
    if (
      !Number.isInteger(userId) ||
      userId <= 0
    ) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    // ===============================
    // VALIDATE INVOICE NUMBER
    // ===============================
    if (
      !invoiceNumber ||
      !invoiceNumber.trim()
    ) {
      return res.status(400).json({
        message: "invoiceNumber is required",
      });
    }

    const cleanInvoiceNumber =
      invoiceNumber.trim();

    // ===============================
    // VALIDATE PAYMENT METHOD
    // ===============================
    const allowedPaymentMethods = [
      "CASH",
      "CARD",
      "UPI",
    ];

    if (
      !allowedPaymentMethods.includes(
        paymentMethod
      )
    ) {
      return res.status(400).json({
        message: "Invalid payment method",
        allowedPaymentMethods,
      });
    }

    // ===============================
    // VALIDATE CUSTOMER
    // ===============================
    const parsedCustomerId =
      Number(customerId);

    if (
      !Number.isInteger(
        parsedCustomerId
      ) ||
      parsedCustomerId <= 0
    ) {
      return res.status(400).json({
        message:
          "Valid customerId is required",
      });
    }

    // ===============================
    // VALIDATE ITEMS
    // ===============================
    if (
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        message:
          "At least one sale item is required",
      });
    }

    // ===============================
    // VALIDATE DISCOUNT
    // ===============================
    const parsedDiscount =
      Number(discount);

    if (
      !Number.isFinite(
        parsedDiscount
      ) ||
      parsedDiscount < 0
    ) {
      return res.status(400).json({
        message:
          "Discount must be a valid non-negative number",
      });
    }

    // ===============================
    // VALIDATE TAX
    // ===============================
    const parsedTax = Number(tax);

    if (
      !Number.isFinite(parsedTax) ||
      parsedTax < 0
    ) {
      return res.status(400).json({
        message:
          "Tax must be a valid non-negative number",
      });
    }

    // ===============================
    // CHECK DUPLICATE INVOICE
    // ===============================
    const existingSale =
      await prisma.sale.findUnique({
        where: {
          invoiceNumber:
            cleanInvoiceNumber,
        },
      });

    if (existingSale) {
      return res.status(409).json({
        message:
          "Sale with this invoice number already exists",
        invoiceNumber:
          cleanInvoiceNumber,
      });
    }

    // ===============================
    // CHECK CUSTOMER
    // ===============================
    const customer =
      await prisma.customer.findUnique({
        where: {
          id: parsedCustomerId,
        },
      });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    // ===============================
    // DATABASE TRANSACTION
    // ===============================
    const result =
      await prisma.$transaction(
        async (tx) => {
          let subtotal = 0;

          const saleItemsData = [];

          // ===============================
          // VALIDATE PRODUCTS & STOCK
          // ===============================
          for (const item of items) {
            const productId =
              Number(item.productId);

            const quantity =
              Number(item.quantity);

            const price =
              Number(item.price);

            // Product ID
            if (
              !Number.isInteger(
                productId
              ) ||
              productId <= 0
            ) {
              throw new Error(
                "Each item must contain a valid productId"
              );
            }

            // Quantity
            if (
              !Number.isInteger(
                quantity
              ) ||
              quantity <= 0
            ) {
              throw new Error(
                "Each item must contain a positive integer quantity"
              );
            }

            // Price
            if (
              !Number.isFinite(price) ||
              price < 0
            ) {
              throw new Error(
                "Each item must contain a valid selling price"
              );
            }

            // Find product
            const product =
              await tx.product.findUnique({
                where: {
                  id: productId,
                },
              });

            if (!product) {
              throw new Error(
                `Product with ID ${productId} not found`
              );
            }

            // Active product
            if (!product.isActive) {
              throw new Error(
                `Product ${product.name} is inactive`
              );
            }

            // Stock
            if (
              product.stockQuantity <
              quantity
            ) {
              throw new Error(
                `Insufficient stock for ${product.name}. Available stock: ${product.stockQuantity}`
              );
            }

            // Item subtotal
            const itemSubtotal =
              price * quantity;

            subtotal += itemSubtotal;

            saleItemsData.push({
              productId,
              quantity,
              price,
              subtotal:
                itemSubtotal,
            });
          }

          // ===============================
          // VALIDATE DISCOUNT
          // ===============================
          if (
            parsedDiscount >
            subtotal
          ) {
            throw new Error(
              "Discount cannot be greater than subtotal"
            );
          }

          // ===============================
          // CALCULATE TOTAL
          // ===============================
          const total =
            subtotal -
            parsedDiscount +
            parsedTax;

          // ===============================
          // CREATE SALE
          // ===============================
          const sale =
            await tx.sale.create({
              data: {
                invoiceNumber:
                  cleanInvoiceNumber,

                customerId:
                  parsedCustomerId,

                userId,

                subtotal,

                discount:
                  parsedDiscount,

                tax:
                  parsedTax,

                total,

                paymentMethod,
              },
            });

          // ===============================
          // CREATE ITEMS
          // + REDUCE STOCK
          // + INVENTORY TRANSACTIONS
          // ===============================
          for (
            const item of saleItemsData
          ) {
            // Create SaleItem
            await tx.saleItem.create({
              data: {
                saleId: sale.id,

                productId:
                  item.productId,

                quantity:
                  item.quantity,

                price:
                  item.price,

                subtotal:
                  item.subtotal,
              },
            });

            // Reduce stock
            await tx.product.update({
              where: {
                id: item.productId,
              },

              data: {
                stockQuantity: {
                  decrement:
                    item.quantity,
                },
              },
            });

            // Inventory transaction
            await tx.inventoryTransaction.create(
              {
                data: {
                  productId:
                    item.productId,

                  userId,

                  type: "SALE",

                  quantity:
                    item.quantity,

                  referenceId:
                    sale.id,

                  note: `Sale ${cleanInvoiceNumber}`,
                },
              }
            );
          }

          // ===============================
          // RETURN COMPLETE SALE
          // ===============================
          return await tx.sale.findUnique({
            where: {
              id: sale.id,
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
        }
      );

    // ===============================
    // SUCCESS RESPONSE
    // ===============================
    return res.status(201).json({
      message:
        "Sale created successfully",

      sale: result,
    });
  } catch (error) {
    console.error(
      "CREATE SALE ERROR:",
      error
    );

    // Known validation errors
    const knownErrors = [
      "Each item must contain a valid productId",
      "Each item must contain a positive integer quantity",
      "Each item must contain a valid selling price",
      "Discount cannot be greater than subtotal",
    ];

    if (
      knownErrors.includes(
        error.message
      ) ||
      error.message.startsWith(
        "Product with ID"
      ) ||
      error.message.startsWith(
        "Product "
      ) ||
      error.message.startsWith(
        "Insufficient stock"
      )
    ) {
      return res.status(400).json({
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
// GET ALL SALES
// ===============================
const getSales = async (req, res) => {
  try {
    const sales =
      await prisma.sale.findMany({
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

        orderBy: {
          createdAt: "desc",
        },
      });

    return res.status(200).json(sales);
  } catch (error) {
    console.error(
      "GET SALES ERROR:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ===============================
// GET SALE BY ID
// ===============================
const getSaleById = async (req, res) => {
  try {
    const saleId =
      Number(req.params.id);

    if (
      !Number.isInteger(saleId) ||
      saleId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid sale ID",
      });
    }

    const sale =
      await prisma.sale.findUnique({
        where: {
          id: saleId,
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

    if (!sale) {
      return res.status(404).json({
        message: "Sale not found",
      });
    }

    return res.status(200).json(sale);
  } catch (error) {
    console.error(
      "GET SALE ERROR:",
      error
    );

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
  createSale,
  getSales,
  getSaleById,
};