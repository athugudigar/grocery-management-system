import { useEffect, useState } from "react";
import api from "../services/api";

const Reports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ===============================
  // FETCH SALES REPORT
  // ===============================
  const fetchReport = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/dashboard/sales"
      );

      setReport(response.data);
    } catch (error) {
      console.error(
        "Sales report error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load sales report"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  // ===============================
  // LOADING
  // ===============================
  if (loading) {
    return (
      <div className="loading">
        Loading reports...
      </div>
    );
  }

  // ===============================
  // ERROR
  // ===============================
  if (error) {
    return (
      <div className="error">
        {error}
      </div>
    );
  }

  const sales = report?.sales || [];

  const totalSales =
    Number(
      report?.summary?.totalSales || 0
    );

  const totalTransactions =
    Number(
      report?.summary?.totalTransactions || 0
    );

  // ===============================
  // AVERAGE SALE
  // ===============================
  const averageSale =
    totalTransactions > 0
      ? totalSales / totalTransactions
      : 0;

  return (
    <div className="reports-page">

      {/* ===============================
          HEADER
      =============================== */}

      <div className="page-header">
        <div>
          <h1>Reports</h1>

          <p>
            View sales and transaction reports
          </p>
        </div>

        <button
          type="button"
          onClick={fetchReport}
        >
          Refresh Report
        </button>
      </div>

      {/* ===============================
          SUMMARY
      =============================== */}

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Sales</h3>

          <p>
            ₹{totalSales.toFixed(2)}
          </p>
        </div>

        <div className="stat-card">
          <h3>Total Transactions</h3>

          <p>
            {totalTransactions}
          </p>
        </div>

        <div className="stat-card">
          <h3>Average Sale</h3>

          <p>
            ₹{averageSale.toFixed(2)}
          </p>
        </div>

      </div>

      {/* ===============================
          SALES REPORT
      =============================== */}

      <section className="reports-section">

        <h2>
          Sales Report
        </h2>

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
                  <th>Items</th>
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

                      {/* Invoice */}

                      <td>
                        {sale.invoiceNumber}
                      </td>

                      {/* Customer */}

                      <td>
                        {sale.customer?.name ||
                          "Walk-in Customer"}
                      </td>

                      {/* Items */}

                      <td>
                        {sale.items?.length ||
                          0}
                      </td>

                      {/* Total */}

                      <td>
                        ₹
                        {Number(
                          sale.total
                        ).toFixed(2)}
                      </td>

                      {/* User */}

                      <td>
                        {sale.user?.name ||
                          "Unknown"}
                      </td>

                      {/* Date */}

                      <td>
                        {sale.createdAt
                          ? new Date(
                              sale.createdAt
                            ).toLocaleString()
                          : "N/A"}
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

export default Reports;