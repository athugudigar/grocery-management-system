import { useEffect, useState } from "react";
import api from "../services/api";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
};

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(emptyForm);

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

      setError(
        error.response?.data?.message ||
          "Failed to load customers"
      );
    }
  };

  // ===============================
  // INITIAL LOAD
  // ===============================
  useEffect(() => {
    const loadCustomers = async () => {
      setLoading(true);

      await fetchCustomers();

      setLoading(false);
    };

    loadCustomers();
  }, []);

  // ===============================
  // HANDLE FORM CHANGE
  // ===============================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ===============================
  // RESET FORM
  // ===============================
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  // ===============================
  // CREATE / UPDATE CUSTOMER
  // ===============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Customer name is required");
      return;
    }

    try {
      const customerData = {
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        address: form.address.trim() || null,
      };

      if (editingId) {
        await api.put(
          `/customers/${editingId}`,
          customerData
        );

        setSuccess(
          "Customer updated successfully!"
        );
      } else {
        await api.post(
          "/customers",
          customerData
        );

        setSuccess(
          "Customer created successfully!"
        );
      }

      resetForm();

      await fetchCustomers();
    } catch (error) {
      console.error(
        "Customer save error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to save customer"
      );
    }
  };

  // ===============================
  // EDIT CUSTOMER
  // ===============================
  const handleEdit = (customer) => {
    setError("");
    setSuccess("");

    setEditingId(customer.id);

    setForm({
      name: customer.name || "",
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ===============================
  // DELETE CUSTOMER
  // ===============================
  const handleDelete = async (id) => {
    setError("");
    setSuccess("");

    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/customers/${id}`
      );

      setSuccess(
        "Customer deleted successfully!"
      );

      if (editingId === id) {
        resetForm();
      }

      await fetchCustomers();
    } catch (error) {
      console.error(
        "Delete customer error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to delete customer"
      );
    }
  };

  // ===============================
  // CANCEL EDIT
  // ===============================
  const handleCancelEdit = () => {
    resetForm();
    setError("");
    setSuccess("");
  };

  // ===============================
  // LOADING
  // ===============================
  if (loading) {
    return (
      <div className="loading">
        Loading customers...
      </div>
    );
  }

  return (
    <div className="customers-page">

      {/* ===============================
          HEADER
      =============================== */}

      <div className="page-header">
        <div>
          <h1>Customers</h1>

          <p>
            Manage grocery store customers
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
          CUSTOMER FORM
      =============================== */}

      <section className="form-section">

        <h2>
          {editingId
            ? "Edit Customer"
            : "Add Customer"}
        </h2>

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            {/* Name */}

            <div>
              <label>
                Name
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter customer name"
                required
              />
            </div>

            {/* Phone */}

            <div>
              <label>
                Phone
              </label>

              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            {/* Email */}

            <div>
              <label>
                Email
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email"
              />
            </div>

          </div>

          {/* Address */}

          <div>
            <label>
              Address
            </label>

            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Enter customer address"
            />
          </div>

          {/* Buttons */}

          <button type="submit">
            {editingId
              ? "Update Customer"
              : "Add Customer"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={
                handleCancelEdit
              }
            >
              Cancel Edit
            </button>
          )}

        </form>

      </section>

      {/* ===============================
          CUSTOMER LIST
      =============================== */}

      <section className="customers-section">

        <h2>
          Customer List
        </h2>

        {customers.length === 0 ? (

          <p>
            No customers found.
          </p>

        ) : (

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Sales</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {customers.map(
                  (customer) => (

                    <tr
                      key={customer.id}
                    >

                      <td>
                        {customer.name}
                      </td>

                      <td>
                        {customer.phone ||
                          "N/A"}
                      </td>

                      <td>
                        {customer.email ||
                          "N/A"}
                      </td>

                      <td>
                        {customer.address ||
                          "N/A"}
                      </td>

                      <td>
                        {customer.sales?.length ||
                          0}
                      </td>

                      <td>

                        <button
                          type="button"
                          onClick={() =>
                            handleEdit(
                              customer
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(
                              customer.id
                            )
                          }
                        >
                          Delete
                        </button>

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

export default Customers;