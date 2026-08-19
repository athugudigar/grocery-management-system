import { useEffect, useState } from "react";
import api from "../services/api";

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [purchaseNumber, setPurchaseNumber] = useState("");
  const [supplierId, setSupplierId] = useState("");

  const [items, setItems] = useState([]);

  const [itemForm, setItemForm] = useState({
    productId: "",
    quantity: "",
    price: "",
  });

  // ===============================
  // FETCH PURCHASES
  // ===============================
  const fetchPurchases = async () => {
    try {
      const response = await api.get("/purchases");

      setPurchases(
        Array.isArray(response.data)
          ? response.data
          : response.data.purchases || []
      );
    } catch (error) {
      console.error("Purchases error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load purchases"
      );
    }
  };

  // ===============================
  // FETCH SUPPLIERS
  // ===============================
  const fetchSuppliers = async () => {
    try {
      const response = await api.get("/suppliers");

      setSuppliers(
        Array.isArray(response.data)
          ? response.data
          : response.data.suppliers || []
      );
    } catch (error) {
      console.error("Suppliers error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load suppliers"
      );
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

      setError(
        error.response?.data?.message ||
          "Failed to load products"
      );
    }
  };

  // ===============================
  // INITIAL LOAD
  // ===============================
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      await Promise.all([
        fetchPurchases(),
        fetchSuppliers(),
        fetchProducts(),
      ]);

      setLoading(false);
    };

    loadData();
  }, []);

  // ===============================
  // HANDLE ITEM FORM CHANGE
  // ===============================
  const handleItemChange = (e) => {
    const { name, value } = e.target;

    setItemForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ===============================
  // ADD ITEM
  // ===============================
  const addItem = () => {
    setError("");
    setSuccess("");

    if (!itemForm.productId) {
      setError("Please select a product");
      return;
    }

    const quantity = Number(itemForm.quantity);
    const price = Number(itemForm.price);

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      setError(
        "Quantity must be a positive integer"
      );
      return;
    }

    if (
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError(
        "Please enter a valid purchase price"
      );
      return;
    }

    const product = products.find(
      (product) =>
        product.id === Number(itemForm.productId)
    );

    if (!product) {
      setError("Product not found");
      return;
    }

    const existingItem = items.find(
      (item) =>
        item.productId === Number(itemForm.productId)
    );

    if (existingItem) {
      setError(
        "This product is already added to the purchase"
      );
      return;
    }

    setItems((previous) => [
      ...previous,
      {
        productId: product.id,
        productName: product.name,
        quantity,
        price,
        subtotal: quantity * price,
      },
    ]);

    setItemForm({
      productId: "",
      quantity: "",
      price: "",
    });
  };

  // ===============================
  // REMOVE ITEM
  // ===============================
  const removeItem = (productId) => {
    setItems((previous) =>
      previous.filter(
        (item) => item.productId !== productId
      )
    );
  };

  // ===============================
  // CALCULATE TOTAL
  // ===============================
  const total = items.reduce(
    (sum, item) => sum + item.subtotal,
    0
  );

  // ===============================
  // CREATE PURCHASE
  // ===============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!purchaseNumber.trim()) {
      setError("Purchase number is required");
      return;
    }

    if (!supplierId) {
      setError("Please select a supplier");
      return;
    }

    if (items.length === 0) {
      setError(
        "Please add at least one product"
      );
      return;
    }

    try {
      await api.post("/purchases", {
        purchaseNumber: purchaseNumber.trim(),
        supplierId: Number(supplierId),

        items: items.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
      });

      setSuccess(
        "Purchase created successfully! Stock has been updated."
      );

      // Reset form
      setPurchaseNumber("");
      setSupplierId("");

      setItems([]);

      setItemForm({
        productId: "",
        quantity: "",
        price: "",
      });

      // Refresh purchases and products
      await fetchPurchases();
      await fetchProducts();
    } catch (error) {
      console.error(
        "Create purchase error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to create purchase"
      );
    }
  };

  // ===============================
  // LOADING
  // ===============================
  if (loading) {
    return (
      <div className="loading">
        Loading purchases...
      </div>
    );
  }

  return (
    <div className="purchases-page">

      {/* ===============================
          HEADER
      =============================== */}

      <div className="page-header">
        <div>
          <h1>Purchases</h1>

          <p>
            Manage supplier purchases and inventory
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
          CREATE PURCHASE
      =============================== */}

      <section className="form-section">

        <h2>Create Purchase</h2>

        <form onSubmit={handleSubmit}>

          {/* Purchase Number + Supplier */}

          <div className="form-grid">

            <div>
              <label>
                Purchase Number
              </label>

              <input
                type="text"
                value={purchaseNumber}
                onChange={(e) =>
                  setPurchaseNumber(
                    e.target.value
                  )
                }
                placeholder="PO-001"
                required
              />
            </div>

            <div>
              <label>
                Supplier
              </label>

              <select
                value={supplierId}
                onChange={(e) =>
                  setSupplierId(
                    e.target.value
                  )
                }
                required
              >
                <option value="">
                  Select supplier
                </option>

                {suppliers.map((supplier) => (
                  <option
                    key={supplier.id}
                    value={supplier.id}
                  >
                    {supplier.name}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* ===============================
              ADD PRODUCT
          =============================== */}

          <h3>Add Product</h3>

          <div className="form-grid">

            <div>
              <label>
                Product
              </label>

              <select
                name="productId"
                value={itemForm.productId}
                onChange={handleItemChange}
              >
                <option value="">
                  Select product
                </option>

                {products.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                  >
                    {product.name} - {product.sku}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>
                Quantity
              </label>

              <input
                type="number"
                min="1"
                step="1"
                name="quantity"
                value={itemForm.quantity}
                onChange={handleItemChange}
                placeholder="0"
              />
            </div>

            <div>
              <label>
                Purchase Price
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                name="price"
                value={itemForm.price}
                onChange={handleItemChange}
                placeholder="0.00"
              />
            </div>

          </div>

          <button
            type="button"
            onClick={addItem}
          >
            Add Item
          </button>

          {/* ===============================
              ITEMS TABLE
          =============================== */}

          {items.length > 0 && (
            <div className="table-container">

              <table>

                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Subtotal</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {items.map((item) => (
                    <tr
                      key={item.productId}
                    >

                      <td>
                        {item.productName}
                      </td>

                      <td>
                        {item.quantity}
                      </td>

                      <td>
                        ₹
                        {Number(
                          item.price
                        ).toFixed(2)}
                      </td>

                      <td>
                        ₹
                        {Number(
                          item.subtotal
                        ).toFixed(2)}
                      </td>

                      <td>
                        <button
                          type="button"
                          onClick={() =>
                            removeItem(
                              item.productId
                            )
                          }
                        >
                          Remove
                        </button>
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>
          )}

          {/* ===============================
              TOTAL
          =============================== */}

          <div className="purchase-total">
            <h3>
              Total: ₹
              {total.toFixed(2)}
            </h3>
          </div>

          {/* ===============================
              SUBMIT
          =============================== */}

          <button type="submit">
            Create Purchase
          </button>

        </form>

      </section>

      {/* ===============================
          PURCHASE HISTORY
      =============================== */}

      <section className="purchases-section">

        <h2>Purchase History</h2>

        {purchases.length === 0 ? (

          <p>
            No purchases found.
          </p>

        ) : (

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>Purchase</th>
                  <th>Supplier</th>
                  <th>Total</th>
                  <th>Items</th>
                  <th>Date</th>
                </tr>

              </thead>

              <tbody>

                {purchases.map((purchase) => (

                  <tr
                    key={purchase.id}
                  >

                    <td>
                      {purchase.purchaseNumber}
                    </td>

                    <td>
                      {purchase.supplier?.name ||
                        "Unknown"}
                    </td>

                    <td>
                      ₹
                      {Number(
                        purchase.total
                      ).toFixed(2)}
                    </td>

                    <td>
                      {purchase.items?.length ||
                        0}
                    </td>

                    <td>
                      {purchase.createdAt
                        ? new Date(
                            purchase.createdAt
                          ).toLocaleString()
                        : "-"}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>
  );
};

export default Purchases;