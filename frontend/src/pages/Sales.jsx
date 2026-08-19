import { useEffect, useState } from "react";
import api from "../services/api";

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");

  // Discount and tax
  const [discount, setDiscount] = useState("");
  const [tax, setTax] = useState("");

  const [items, setItems] = useState([
    {
      productId: "",
      quantity: 1,
      price: "",
    },
  ]);

  // ===============================
  // FETCH SALES
  // ===============================
  const fetchSales = async () => {
    try {
      const response = await api.get("/sales");
      setSales(response.data);
    } catch (error) {
      console.error("Sales error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load sales"
      );
    }
  };

  // ===============================
  // FETCH CUSTOMERS
  // ===============================
  const fetchCustomers = async () => {
    try {
      const response = await api.get("/customers");

      setCustomers(
        Array.isArray(response.data)
          ? response.data
          : response.data.customers || []
      );
    } catch (error) {
      console.error("Customers error:", error);
    }
  };

  // ===============================
  // FETCH PRODUCTS
  // ===============================
  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");

      setProducts(
        Array.isArray(response.data)
          ? response.data
          : response.data.products || []
      );
    } catch (error) {
      console.error("Products error:", error);
    }
  };

  // ===============================
  // INITIAL LOAD
  // ===============================
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      await Promise.all([
        fetchSales(),
        fetchCustomers(),
        fetchProducts(),
      ]);

      setLoading(false);
    };

    loadData();
  }, []);

  // ===============================
  // HANDLE ITEM CHANGE
  // ===============================
  const handleItemChange = (
    index,
    field,
    value
  ) => {
    const updatedItems = [...items];

    updatedItems[index][field] = value;

    // Automatically fill selling price
    if (field === "productId") {
      const product = products.find(
        (product) =>
          product.id === Number(value)
      );

      if (product) {
        updatedItems[index].price =
          product.sellingPrice;
      } else {
        updatedItems[index].price = "";
      }
    }

    setItems(updatedItems);
  };

  // ===============================
  // ADD ITEM
  // ===============================
  const addItem = () => {
    setItems([
      ...items,
      {
        productId: "",
        quantity: 1,
        price: "",
      },
    ]);
  };

  // ===============================
  // REMOVE ITEM
  // ===============================
  const removeItem = (index) => {
    if (items.length === 1) {
      return;
    }

    setItems(
      items.filter((_, i) => i !== index)
    );
  };

  // ===============================
  // CALCULATE SUBTOTAL
  // ===============================
  const calculateSubtotal = () => {
    return items.reduce((total, item) => {
      const price = Number(item.price) || 0;
      const quantity =
        Number(item.quantity) || 0;

      return total + price * quantity;
    }, 0);
  };

  // ===============================
  // CALCULATE FINAL TOTAL
  // ===============================
  const calculateTotal = () => {
    const subtotal = calculateSubtotal();

    const discountAmount =
      Number(discount) || 0;

    const taxAmount =
      Number(tax) || 0;

    return (
      subtotal -
      discountAmount +
      taxAmount
    );
  };

  // ===============================
  // CREATE SALE
  // ===============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!invoiceNumber.trim()) {
      setError(
        "Invoice number is required"
      );
      return;
    }

    if (!customerId) {
      setError(
        "Please select a customer"
      );
      return;
    }

    if (!paymentMethod) {
      setError(
        "Please select a payment method"
      );
      return;
    }

    const discountAmount =
      Number(discount) || 0;

    const taxAmount =
      Number(tax) || 0;

    const subtotal =
      calculateSubtotal();

    if (discountAmount < 0) {
      setError(
        "Discount cannot be negative"
      );
      return;
    }

    if (discountAmount > subtotal) {
      setError(
        "Discount cannot be greater than subtotal"
      );
      return;
    }

    if (taxAmount < 0) {
      setError(
        "Tax cannot be negative"
      );
      return;
    }

    for (const item of items) {
      if (!item.productId) {
        setError(
          "Please select a product for every item"
        );
        return;
      }

      if (
        !Number.isInteger(
          Number(item.quantity)
        ) ||
        Number(item.quantity) <= 0
      ) {
        setError(
          "Quantity must be a positive integer"
        );
        return;
      }

      if (
        !Number.isFinite(
          Number(item.price)
        ) ||
        Number(item.price) < 0
      ) {
        setError(
          "Please enter a valid price"
        );
        return;
      }
    }

    try {
      await api.post("/sales", {
        invoiceNumber:
          invoiceNumber.trim(),

        customerId:
          Number(customerId),

        paymentMethod,

        subtotal,

        discount:
          discountAmount,

        tax:
          taxAmount,

        total:
          calculateTotal(),

        items: items.map((item) => ({
          productId:
            Number(item.productId),

          quantity:
            Number(item.quantity),

          price:
            Number(item.price),
        })),
      });

      setSuccess(
        "Sale created successfully!"
      );

      // Reset form
      setInvoiceNumber("");
      setCustomerId("");
      setPaymentMethod("CASH");
      setDiscount("");
      setTax("");

      setItems([
        {
          productId: "",
          quantity: 1,
          price: "",
        },
      ]);

      await fetchSales();
      await fetchProducts();
    } catch (error) {
      console.error(
        "Create sale error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to create sale"
      );
    }
  };

  if (loading) {
    return (
      <div className="loading">
        Loading sales...
      </div>
    );
  }

  const subtotal =
    calculateSubtotal();

  const finalTotal =
    calculateTotal();

  return (
    <div className="sales-page">

      {/* ===============================
          HEADER
      =============================== */}

      <div className="page-header">
        <div>
          <h1>Sales</h1>
          <p>
            Manage sales and invoices
          </p>
        </div>
      </div>

      {/* ===============================
          MESSAGES
      =============================== */}

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      {success && (
        <div className="success">
          {success}
        </div>
      )}

      {/* ===============================
          CREATE SALE
      =============================== */}

      <section className="form-section">

        <h2>Create Sale</h2>

        <form onSubmit={handleSubmit}>

          {/* Invoice / Customer / Payment */}

          <div className="form-grid">

            <div>
              <label>
                Invoice Number
              </label>

              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) =>
                  setInvoiceNumber(
                    e.target.value
                  )
                }
                placeholder="INV-001"
                required
              />
            </div>

            <div>
              <label>
                Customer
              </label>

              <select
                value={customerId}
                onChange={(e) =>
                  setCustomerId(
                    e.target.value
                  )
                }
                required
              >
                <option value="">
                  Select customer
                </option>

                {customers.map(
                  (customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.name}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label>
                Payment Method
              </label>

              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value
                  )
                }
                required
              >
                <option value="CASH">
                  Cash
                </option>

                <option value="CARD">
                  Card
                </option>

                <option value="UPI">
                  UPI
                </option>
              </select>
            </div>

          </div>

          {/* ===============================
              SALE ITEMS
          =============================== */}

          <h3>Sale Items</h3>

          {items.map(
            (item, index) => (

              <div
                className="form-grid"
                key={index}
              >

                <div>
                  <label>
                    Product
                  </label>

                  <select
                    value={
                      item.productId
                    }
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        "productId",
                        e.target.value
                      )
                    }
                    required
                  >
                    <option value="">
                      Select product
                    </option>

                    {products.map(
                      (product) => (
                        <option
                          key={product.id}
                          value={product.id}
                          disabled={
                            Number(
                              product.stockQuantity
                            ) <= 0
                          }
                        >
                          {product.name} —
                          Stock:{" "}
                          {
                            product.stockQuantity
                          }
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label>
                    Quantity
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={
                      item.quantity
                    }
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        "quantity",
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

                <div>
                  <label>
                    Selling Price
                  </label>

                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={
                      item.price
                    }
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        "price",
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

                <div>
                  <label>
                    Subtotal
                  </label>

                  <input
                    type="text"
                    value={`₹${(
                      Number(
                        item.price || 0
                      ) *
                      Number(
                        item.quantity || 0
                      )
                    ).toFixed(2)}`}
                    readOnly
                  />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      removeItem(index)
                    }
                  >
                    Remove
                  </button>
                </div>

              </div>
            )
          )}

          {/* Add Item */}

          <button
            type="button"
            onClick={addItem}
          >
            + Add Another Product
          </button>

          {/* ===============================
              DISCOUNT / TAX
          =============================== */}

          <h3>
            Charges & Adjustments
          </h3>

          <div className="form-grid">

            <div>
              <label>
                Discount
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={(e) =>
                  setDiscount(
                    e.target.value
                  )
                }
                placeholder="0.00"
              />
            </div>

            <div>
              <label>
                Tax
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={tax}
                onChange={(e) =>
                  setTax(
                    e.target.value
                  )
                }
                placeholder="0.00"
              />
            </div>

          </div>

          {/* ===============================
              SALE SUMMARY
          =============================== */}

          <div className="sale-total">

            <p>
              Subtotal: ₹
              {subtotal.toFixed(2)}
            </p>

            <p>
              Discount: ₹
              {(
                Number(discount) || 0
              ).toFixed(2)}
            </p>

            <p>
              Tax: ₹
              {(
                Number(tax) || 0
              ).toFixed(2)}
            </p>

            <h2>
              Total: ₹
              {finalTotal.toFixed(2)}
            </h2>

          </div>

          {/* Submit */}

          <button type="submit">
            Create Sale
          </button>

        </form>

      </section>

      {/* ===============================
          SALES HISTORY
      =============================== */}

      <section className="sales-section">

        <h2>Sales History</h2>

        {sales.length === 0 ? (

          <p>
            No sales found.
          </p>

        ) : (

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Payment</th>
                  <th>Items</th>
                  <th>Subtotal</th>
                  <th>Discount</th>
                  <th>Tax</th>
                  <th>Total</th>
                  <th>Created By</th>
                  <th>Date</th>
                </tr>

              </thead>

              <tbody>

                {sales.map(
                  (sale) => (

                    <tr
                      key={sale.id}
                    >

                      <td>
                        {
                          sale.invoiceNumber
                        }
                      </td>

                      <td>
                        {sale.customer?.name ||
                          "Unknown"}
                      </td>

                      <td>
                        {
                          sale.paymentMethod
                        }
                      </td>

                      <td>
                        {sale.items
                          ?.length || 0}
                      </td>

                      <td>
                        ₹
                        {Number(
                          sale.subtotal
                        ).toFixed(2)}
                      </td>

                      <td>
                        ₹
                        {Number(
                          sale.discount
                        ).toFixed(2)}
                      </td>

                      <td>
                        ₹
                        {Number(
                          sale.tax
                        ).toFixed(2)}
                      </td>

                      <td>
                        ₹
                        {Number(
                          sale.total
                        ).toFixed(2)}
                      </td>

                      <td>
                        {sale.user?.name ||
                          "Unknown"}
                      </td>

                      <td>
                        {new Date(
                          sale.createdAt
                        ).toLocaleString()}
                      </td>

                    </tr>
                  )
                )}

              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  );
};

export default Sales;