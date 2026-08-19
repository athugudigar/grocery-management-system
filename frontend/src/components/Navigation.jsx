import { NavLink, useNavigate } from "react-router-dom";

const Navigation = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const getLinkClass = ({ isActive }) =>
    isActive
      ? "navigation-link active"
      : "navigation-link";

  return (
    <nav className="navigation">

      <div className="navigation-title">
        <h2>Grocery Management</h2>
      </div>

      <div className="navigation-links">

        <NavLink
          to="/"
          className={getLinkClass}
          end
        >
          🏠 Dashboard
        </NavLink>

        <NavLink
          to="/products"
          className={getLinkClass}
        >
          📦 Products
        </NavLink>

        <NavLink
          to="/categories"
          className={getLinkClass}
        >
          🏷️ Categories
        </NavLink>

        <NavLink
          to="/customers"
          className={getLinkClass}
        >
          👥 Customers
        </NavLink>

        <NavLink
          to="/suppliers"
          className={getLinkClass}
        >
          🚚 Suppliers
        </NavLink>

        <NavLink
          to="/purchases"
          className={getLinkClass}
        >
          🛒 Purchases
        </NavLink>

        <NavLink
          to="/sales"
          className={getLinkClass}
        >
          💰 Sales
        </NavLink>

        <NavLink
          to="/reports"
          className={getLinkClass}
        >
          📊 Reports
        </NavLink>

        <NavLink
          to="/inventory"
          className={getLinkClass}
        >
          📊 Inventory
        </NavLink>

        <button
          type="button"
          className="navigation-logout"
          onClick={handleLogout}
        >
          🚪 Logout
        </button>

      </div>

    </nav>
  );
};

export default Navigation;