import { useEffect, useState } from "react";
import api from "../services/api";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
};

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(emptyForm);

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
  // INITIAL LOAD
  // ===============================
  useEffect(() => {
    const loadSuppliers = async () => {
      setLoading(true);

      await fetchSuppliers();

      setLoading(false);
    };

    loadSuppliers();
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
  // CREATE / UPDATE SUPPLIER
  // ===============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Supplier name is required");
      return;
    }

    try {
      const supplierData = {
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        address: form.address.trim() || null,
      };

      if (editingId) {
        await api.put(
          `/suppliers/${editingId}`,
          supplierData
        );

        setSuccess(
          "Supplier updated successfully!"
        );
      } else {
        await api.post(
          "/suppliers",
          supplierData
        );

        setSuccess(
          "Supplier created successfully!"
        );
      }

      resetForm();

      await fetchSuppliers();
    } catch (error) {
      console.error(
        "Supplier save error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to save supplier"
      );
    }
  };

  // ===============================
  // EDIT SUPPLIER
  // ===============================
  const handleEdit = (supplier) => {
    setError("");
    setSuccess("");

    setEditingId(supplier.id);

    setForm({
      name: supplier.name || "",
      phone: supplier.phone || "",
      email: supplier.email || "",
      address: supplier.address || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ===============================
  // DELETE SUPPLIER
  // ===============================
  const handleDelete = async (id) => {
    setError("");
    setSuccess("");

    const confirmed = window.confirm(
      "Are you sure you want to delete this supplier?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/suppliers/${id}`
      );

      setSuccess(
        "Supplier deleted successfully!"
      );

      if (editingId === id) {
        resetForm();
      }

      await fetchSuppliers();
    } catch (error) {
      console.error(
        "Delete supplier error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to delete supplier"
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
        Loading suppliers...
      </div>
    );
  }

  return (
    <div className="suppliers-page">

      {/* ===============================
          HEADER
      =============================== */}

      <div className="page-header">
        <div>
          <h1>Suppliers</h1>

          <p>
            Manage grocery store suppliers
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
          SUPPLIER FORM
      =============================== */}

      <section className="form-section">

        <h2>
          {editingId
            ? "Edit Supplier"
            : "Add Supplier"}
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
                placeholder="Enter supplier name"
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
              placeholder="Enter supplier address"
            />
          </div>

          {/* Buttons */}

          <button type="submit">
            {editingId
              ? "Update Supplier"
              : "Add Supplier"}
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
          SUPPLIER LIST
      =============================== */}

      <section className="suppliers-section">

        <h2>
          Supplier List
        </h2>

        {suppliers.length === 0 ? (

          <p>
            No suppliers found.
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
                  <th>Purchases</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {suppliers.map(
                  (supplier) => (

                    <tr
                      key={supplier.id}
                    >

                      <td>
                        {supplier.name}
                      </td>

                      <td>
                        {supplier.phone ||
                          "N/A"}
                      </td>

                      <td>
                        {supplier.email ||
                          "N/A"}
                      </td>

                      <td>
                        {supplier.address ||
                          "N/A"}
                      </td>

                      <td>
                        {supplier.purchases?.length ||
                          0}
                      </td>

                      <td>

                        <button
                          type="button"
                          onClick={() =>
                            handleEdit(
                              supplier
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(
                              supplier.id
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

export default Suppliers;