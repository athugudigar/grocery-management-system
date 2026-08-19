import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Customers from "./pages/Customers";
import Suppliers from "./pages/Suppliers";
import Purchases from "./pages/Purchases";
import Sales from "./pages/Sales";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";

import Navigation from "./components/Navigation";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ===============================
            PUBLIC ROUTE
        =============================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        {/* ===============================
            DASHBOARD
        =============================== */}

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Navigation />
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* ===============================
            PRODUCTS
        =============================== */}

        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <Navigation />
              <Products />
            </ProtectedRoute>
          }
        />

        {/* ===============================
            CATEGORIES
        =============================== */}

        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <Navigation />
              <Categories />
            </ProtectedRoute>
          }
        />

        {/* ===============================
            CUSTOMERS
        =============================== */}

        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <Navigation />
              <Customers />
            </ProtectedRoute>
          }
        />

        {/* ===============================
            SUPPLIERS
        =============================== */}

        <Route
          path="/suppliers"
          element={
            <ProtectedRoute>
              <Navigation />
              <Suppliers />
            </ProtectedRoute>
          }
        />

        {/* ===============================
            PURCHASES
        =============================== */}

        <Route
          path="/purchases"
          element={
            <ProtectedRoute>
              <Navigation />
              <Purchases />
            </ProtectedRoute>
          }
        />

        {/* ===============================
            SALES
        =============================== */}

        <Route
          path="/sales"
          element={
            <ProtectedRoute>
              <Navigation />
              <Sales />
            </ProtectedRoute>
          }
        />

        {/* ===============================
            REPORTS
        =============================== */}

        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Navigation />
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* ===============================
            INVENTORY
        =============================== */}

        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <Navigation />
              <Inventory />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;