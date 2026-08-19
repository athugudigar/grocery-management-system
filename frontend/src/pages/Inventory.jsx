import { useEffect, useState } from "react";
import api from "../services/api";

const Inventory = () => {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ===============================
  // FETCH INVENTORY TRANSACTIONS
  // ===============================
  const fetchTransactions = async () => {
    try {
      const response = await api.get(
        "/inventory/transactions"
      );

      setTransactions(
        Array.isArray(response.data)
          ? response.data
          : response.data.transactions || []
      );
    } catch (error) {
      console.error(
        "Inventory transactions error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load inventory transactions"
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
      console.error(
        "Inventory products error:",
        error
      );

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
        fetchTransactions(),
        fetchProducts(),
      ]);

      setLoading(false);
    };

    loadData();
  }, []);

  // ===============================
  // LOADING
  // ===============================
  if (loading) {
    return (
      <div className="loading">
        Loading inventory...
      </div>
    );
  }

  return (
    <div className="inventory-page">

      {/* ===============================
          HEADER
      =============================== */}

      <div className="page-header">
        <div>
          <h1>Inventory</h1>

          <p>
            Monitor stock levels and inventory movements
          </p>
        </div>
      </div>

      {/* ===============================
          ERROR
      =============================== */}

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      {/* ===============================
          CURRENT STOCK
      =============================== */}

      <section className="inventory-section">

        <h2>Current Stock</h2>

        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Current Stock</th>
                  <th>Minimum Stock</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {products.map((product) => {

                  const stock =
                    Number(
                      product.stockQuantity
                    ) || 0;

                  const minimumStock =
                    Number(
                      product.minimumStock
                    ) || 0;

                  const isLowStock =
                    stock <= minimumStock;

                  return (
                    <tr key={product.id}>

                      <td>
                        {product.name}
                      </td>

                      <td>
                        {product.sku}
                      </td>

                      <td>
                        {stock}
                      </td>

                      <td>
                        {minimumStock}
                      </td>

                      <td>
                        {isLowStock
                          ? "⚠️ Low Stock"
                          : "✅ Normal"}
                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>
        )}

      </section>

      {/* ===============================
          INVENTORY TRANSACTIONS
      =============================== */}

      <section className="inventory-section">

        <h2>
          Inventory Transactions
        </h2>

        {transactions.length === 0 ? (

          <p>
            No inventory transactions found.
          </p>

        ) : (

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Reference</th>
                  <th>Performed By</th>
                  <th>Date</th>
                </tr>

              </thead>

              <tbody>

                {transactions.map(
                  (transaction) => (

                    <tr
                      key={transaction.id}
                    >

                      <td>
                        {transaction.product?.name ||
                          "Unknown"}
                      </td>

                      <td>
                        {transaction.type}
                      </td>

                      <td>
                        {transaction.quantity}
                      </td>

                      <td>
                        {transaction.referenceId ||
                          "-"}
                      </td>

                      <td>
                        {transaction.user?.name ||
                          "Unknown"}
                      </td>

                      <td>
                        {transaction.createdAt
                          ? new Date(
                              transaction.createdAt
                            ).toLocaleString()
                          : "-"}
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

export default Inventory;