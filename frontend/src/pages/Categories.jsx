import { useEffect, useState } from "react";
import api from "../services/api";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ===============================
  // FETCH CATEGORIES
  // ===============================
  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");

      setCategories(
        Array.isArray(response.data)
          ? response.data
          : response.data.categories || []
      );
    } catch (error) {
      console.error(
        "Categories error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load categories"
      );
    }
  };

  // ===============================
  // INITIAL LOAD
  // ===============================
  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);

      await fetchCategories();

      setLoading(false);
    };

    loadCategories();
  }, []);

  // ===============================
  // RESET FORM
  // ===============================
  const resetForm = () => {
    setName("");
    setEditingId(null);
  };

  // ===============================
  // SUBMIT CATEGORY
  // ===============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Category name is required");
      return;
    }

    try {
      if (editingId) {
        await api.put(
          `/categories/${editingId}`,
          {
            name: trimmedName,
          }
        );

        setSuccess(
          "Category updated successfully!"
        );
      } else {
        await api.post(
          "/categories",
          {
            name: trimmedName,
          }
        );

        setSuccess(
          "Category created successfully!"
        );
      }

      resetForm();

      await fetchCategories();
    } catch (error) {
      console.error(
        "Category save error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to save category"
      );
    }
  };

  // ===============================
  // EDIT CATEGORY
  // ===============================
  const handleEdit = (category) => {
    setError("");
    setSuccess("");

    setEditingId(category.id);
    setName(category.name || "");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ===============================
  // DELETE CATEGORY
  // ===============================
  const handleDelete = async (id) => {
    setError("");
    setSuccess("");

    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/categories/${id}`
      );

      setSuccess(
        "Category deleted successfully!"
      );

      if (editingId === id) {
        resetForm();
      }

      await fetchCategories();
    } catch (error) {
      console.error(
        "Delete category error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to delete category"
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
        Loading categories...
      </div>
    );
  }

  return (
    <div className="categories-page">

      {/* ===============================
          HEADER
      =============================== */}

      <div className="page-header">
        <div>
          <h1>Categories</h1>

          <p>
            Manage product categories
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
          CATEGORY FORM
      =============================== */}

      <section className="form-section">

        <h2>
          {editingId
            ? "Edit Category"
            : "Add Category"}
        </h2>

        <form onSubmit={handleSubmit}>

          <div>
            <label>
              Category Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              placeholder="Enter category name"
              required
            />
          </div>

          <button type="submit">
            {editingId
              ? "Update Category"
              : "Add Category"}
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
          CATEGORY LIST
      =============================== */}

      <section className="categories-section">

        <h2>
          Category List
        </h2>

        {categories.length === 0 ? (

          <p>
            No categories found.
          </p>

        ) : (

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {categories.map(
                  (category) => (

                    <tr
                      key={category.id}
                    >

                      <td>
                        {category.id}
                      </td>

                      <td>
                        {category.name}
                      </td>

                      <td>

                        <button
                          type="button"
                          onClick={() =>
                            handleEdit(
                              category
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(
                              category.id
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

export default Categories;