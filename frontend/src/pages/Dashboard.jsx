import { useEffect, useState } from "react";
import api from "../services/api";
import StatCard from "../components/StatCard";

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard");

        setDashboard(response.data);
      } catch (error) {
        console.error("Dashboard error:", error);

        setError(
          error.response?.data?.message ||
            "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="loading">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="error">
        {error}
      </div>
    );
  }

  const summary = dashboard?.summary || {};

  const recentSales = dashboard?.recentSales || [];
  const recentPurchases = dashboard?.recentPurchases || [];
  const lowStockProducts = dashboard?.lowStockList || [];

  return (
    <div className="dashboard">

      {/* =========================
          HEADER
      ========================= */}

      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            Overview of your grocery management system
          </p>
        </div>
      </div>

      {/* =========================
          STAT CARDS
      ========================= */}

      <div className="stats-grid">

        <StatCard
          title="Total Sales"
          value={`₹${Number(
            summary.totalSales || 0
          ).toFixed(2)}`}
          icon="💰"
        />

        <StatCard
          title="Today's Sales"
          value={`₹${Number(
            summary.todaySales || 0
          ).toFixed(2)}`}
          icon="📈"
        />

        <StatCard
          title="Total Purchases"
          value={`₹${Number(
            summary.totalPurchases || 0
          ).toFixed(2)}`}
          icon="🛒"
        />

        <StatCard
          title="Today's Purchases"
          value={`₹${Number(
            summary.todayPurchases || 0
          ).toFixed(2)}`}
          icon="📦"
        />

        <StatCard
          title="Total Products"
          value={summary.totalProducts || 0}
          icon="🏷️"
        />

        <StatCard
          title="Low Stock"
          value={summary.lowStockProducts || 0}
          icon="⚠️"
        />

        <StatCard
          title="Customers"
          value={summary.totalCustomers || 0}
          icon="👥"
        />

        <StatCard
          title="Suppliers"
          value={summary.totalSuppliers || 0}
          icon="🚚"
        />

      </div>

      {/* =========================
          INVENTORY VALUE
      ========================= */}

      <section className="dashboard-section">

        <div className="stat-card">

          <h3>
            💵 Inventory Value
          </h3>

          <p>
            ₹{Number(
              summary.inventoryValue || 0
            ).toFixed(2)}
          </p>

        </div>

      </section>

      {/* =========================
          RECENT SALES + PURCHASES
      ========================= */}

      <div className="dashboard-sections">

        {/* RECENT SALES */}

        <section className="dashboard-section">

          <h2>
            Recent Sales
          </h2>

          {recentSales.length === 0 ? (

            <div className="table-container">
              <p style={{ padding: "20px" }}>
                No sales found.
              </p>
            </div>

          ) : (

            <div className="table-container">

              <table>

                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Payment</th>
                    <th>Total</th>
                  </tr>
                </thead>

                <tbody>

                  {recentSales.map((sale) => (

                    <tr key={sale.id}>

                      <td>
                        {sale.invoiceNumber}
                      </td>

                      <td>
                        {sale.customer?.name ||
                          "Walk-in Customer"}
                      </td>

                      <td>
                        {sale.paymentMethod}
                      </td>

                      <td>
                        ₹{Number(
                          sale.total || 0
                        ).toFixed(2)}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* RECENT PURCHASES */}

        <section className="dashboard-section">

          <h2>
            Recent Purchases
          </h2>

          {recentPurchases.length === 0 ? (

            <div className="table-container">
              <p style={{ padding: "20px" }}>
                No purchases found.
              </p>
            </div>

          ) : (

            <div className="table-container">

              <table>

                <thead>
                  <tr>
                    <th>Purchase</th>
                    <th>Supplier</th>
                    <th>Total</th>
                  </tr>
                </thead>

                <tbody>

                  {recentPurchases.map(
                    (purchase) => (

                      <tr key={purchase.id}>

                        <td>
                          {purchase.purchaseNumber}
                        </td>

                        <td>
                          {purchase.supplier?.name ||
                            "Unknown"}
                        </td>

                        <td>
                          ₹{Number(
                            purchase.total || 0
                          ).toFixed(2)}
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
{/* =========================
    LOW STOCK PRODUCTS
========================= */}

<section className="dashboard-section">

  <h2>⚠️ Low Stock Products</h2>

  {lowStockProducts.length === 0 ? (

    <div className="table-container">
      <p style={{ padding: "20px" }}>
        No low-stock products 🎉
      </p>
    </div>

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

          {lowStockProducts.map((product) => (

            <tr key={product.id}>

              <td>{product.name}</td>

              <td>{product.sku}</td>

              <td>{product.stockQuantity}</td>

              <td>{product.minimumStock}</td>

              <td>
                <span className="stock-warning">
                  ⚠️ Low Stock
                </span>
              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  )}

</section>


{/* =========================
    RECENT INVENTORY ACTIVITY
========================= */}

<section className="dashboard-section">

  <h2>📦 Recent Inventory Activity</h2>

  {(!dashboard?.recentTransactions ||
    dashboard.recentTransactions.length === 0) ? (

    <div className="table-container">
      <p style={{ padding: "20px" }}>
        No inventory activity found.
      </p>
    </div>

  ) : (

    <div className="table-container">

      <table>

        <thead>
          <tr>
            <th>Product</th>
            <th>Type</th>
            <th>Quantity</th>
            <th>Performed By</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>

          {dashboard.recentTransactions.map(
            (transaction) => (

              <tr key={transaction.id}>

                <td>
                  {transaction.product?.name ||
                    "Unknown"}
                </td>

                <td>
                  {transaction.type === "PURCHASE" ? (
                    <span className="stock-in">
                      ⬆️ Stock In
                    </span>
                  ) : (
                    <span className="stock-out">
                      ⬇️ Stock Out
                    </span>
                  )}
                </td>

                <td>
                  {transaction.quantity}
                </td>

                <td>
                  {transaction.user?.name ||
                    "Unknown"}
                </td>

                <td>
                  {new Date(
                    transaction.createdAt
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

export default Dashboard;