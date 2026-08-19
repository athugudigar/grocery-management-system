import { useEffect, useState } from "react";
import api from "../services/api";

const emptyForm = {
  name: "",
  sku: "",
  barcode: "",
  description: "",
  purchasePrice: "",
  sellingPrice: "",
  stockQuantity: "",
  minimumStock: "",
  expiryDate: "",
  categoryId: "",
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(emptyForm);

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
      console.error("Categories error:", error);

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
    const loadData = async () => {
      setLoading(true);

      await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);

      setLoading(false);
    };

    loadData();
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
  // SUBMIT PRODUCT
  // ===============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Basic validation
    if (!form.name.trim()) {
      setError("Product name is required");
      return;
    }

    if (!form.sku.trim()) {
      setError("SKU is required");
      return;
    }

    if (!form.categoryId) {
      setError("Please select a category");
      return;
    }

    const purchasePrice = Number(
      form.purchasePrice
    );

    const sellingPrice = Number(
      form.sellingPrice
    );

    const stockQuantity = Number(
      form.stockQuantity || 0
    );

    const minimumStock = Number(
      form.minimumStock || 5
    );

    if (
      !Number.isFinite(purchasePrice) ||
      purchasePrice < 0
    ) {
      setError(
        "Please enter a valid purchase price"
      );
      return;
    }

    if (
      !Number.isFinite(sellingPrice) ||
      sellingPrice < 0
    ) {
      setError(
        "Please enter a valid selling price"
      );
      return;
    }

    if (
      !Number.isInteger(stockQuantity) ||
      stockQuantity < 0
    ) {
      setError(
        "Stock quantity must be a non-negative integer"
      );
      return;
    }

    if (
      !Number.isInteger(minimumStock) ||
      minimumStock < 0
    ) {
      setError(
        "Minimum stock must be a non-negative integer"
      );
      return;
    }

    try {
      const productData = {
        name: form.name.trim(),
        sku: form.sku.trim(),
        barcode: form.barcode.trim() || null,
        description:
          form.description.trim() || null,
        purchasePrice,
        sellingPrice,
        stockQuantity,
        minimumStock,
        expiryDate:
          form.expiryDate || null,
        categoryId: Number(form.categoryId),
      };

      if (editingId) {
        await api.put(
          `/products/${editingId}`,
          productData
        );

        setSuccess(
          "Product updated successfully!"
        );
      } else {
        await api.post(
          "/products",
          productData
        );

        setSuccess(
          "Product created successfully!"
        );
      }

      resetForm();

      await fetchProducts();
    } catch (error) {
      console.error(
        "Product save error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to save product"
      );
    }
  };

  // ===============================
  // EDIT PRODUCT
  // ===============================
  const handleEdit = (product) => {
    setError("");
    setSuccess("");

    setEditingId(product.id);

    setForm({
      name: product.name || "",
      sku: product.sku || "",
      barcode: product.barcode || "",
      description: product.description || "",
      purchasePrice:
        product.purchasePrice ?? "",
      sellingPrice:
        product.sellingPrice ?? "",
      stockQuantity:
        product.stockQuantity ?? "",
      minimumStock:
        product.minimumStock ?? "",
      expiryDate: product.expiryDate
        ? product.expiryDate.substring(0, 10)
        : "",
      categoryId:
        product.categoryId ?? "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ===============================
  // DELETE PRODUCT
  // ===============================
  const handleDelete = async (id) => {
    setError("");
    setSuccess("");

    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);

      setSuccess(
        "Product deleted successfully!"
      );

      if (editingId === id) {
        resetForm();
      }

      await fetchProducts();
    } catch (error) {
      console.error(
        "Delete product error:",
        error
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to delete product"
      );
    }
  };

  // ===============================
  // LOADING
  // ===============================
  if (loading) {
    return (
      <div className="loading">
        Loading products...
      </div>
    );
  }

  return (
    <div className="products-page">

      {/* ===============================
          HEADER
      =============================== */}

      <div className="page-header">
        <div>
          <h1>Products</h1>

          <p>
            Manage grocery products and inventory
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
          PRODUCT FORM
      =============================== */}

      <section className="form-section">

        <h2>
          {editingId
            ? "Edit Product"
            : "Add Product"}
        </h2>

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            {/* Product Name */}

            <div>
              <label>
                Product Name
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter product name"
                required
              />
            </div>

            {/* SKU */}

            <div>
              <label>
                SKU
              </label>

              <input
                type="text"
                name="sku"
                value={form.sku}
                onChange={handleChange}
                placeholder="Enter SKU"
                required
              />
            </div>

            {/* Barcode */}

            <div>
              <label>
                Barcode
              </label>

              <input
                type="text"
                name="barcode"
                value={form.barcode}
                onChange={handleChange}
                placeholder="Enter barcode"
              />
            </div>

            {/* Category */}

            <div>
              <label>
                Category
              </label>

              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select category
                </option>

                {categories.map(
                  (category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* Purchase Price */}

            <div>
              <label>
                Purchase Price
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                name="purchasePrice"
                value={form.purchasePrice}
                onChange={handleChange}
                placeholder="0.00"
                required
              />
            </div>

            {/* Selling Price */}

            <div>
              <label>
                Selling Price
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                name="sellingPrice"
                value={form.sellingPrice}
                onChange={handleChange}
                placeholder="0.00"
                required
              />
            </div>

            {/* Stock */}

            <div>
              <label>
                Stock Quantity
              </label>

              <input
                type="number"
                min="0"
                step="1"
                name="stockQuantity"
                value={form.stockQuantity}
                onChange={handleChange}
                placeholder="0"
              />
            </div>

            {/* Minimum Stock */}

            <div>
              <label>
                Minimum Stock
              </label>

              <input
                type="number"
                min="0"
                step="1"
                name="minimumStock"
                value={form.minimumStock}
                onChange={handleChange}
                placeholder="5"
              />
            </div>

            {/* Expiry */}

            <div>
              <label>
                Expiry Date
              </label>

              <input
                type="date"
                name="expiryDate"
                value={form.expiryDate}
                onChange={handleChange}
              />
            </div>

          </div>

          {/* Description */}

          <div>
            <label>
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter product description"
            />
          </div>

          {/* Buttons */}

          <button type="submit">
            {editingId
              ? "Update Product"
              : "Add Product"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}

        </form>

      </section>

      {/* ===============================
          PRODUCT LIST
      =============================== */}

      <section className="products-section">

        <h2>
          Product List
        </h2>

        {products.length === 0 ? (

          <p>
            No products found.
          </p>

        ) : (

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Purchase Price</th>
                  <th>Selling Price</th>
                  <th>Stock</th>
                  <th>Min Stock</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {products.map(
                  (product) => {

                    const stock =
                      Number(
                        product.stockQuantity
                      ) || 0;

                    const minimumStock =
                      Number(
                        product.minimumStock
                      ) || 0;

                    const lowStock =
                      stock <= minimumStock;

                    return (
                      <tr
                        key={product.id}
                      >

                        <td>
                          {product.name}
                        </td>

                        <td>
                          {product.sku}
                        </td>

                        <td>
                          {product.category?.name ||
                            "N/A"}
                        </td>

                        <td>
                          ₹
                          {Number(
                            product.purchasePrice
                          ).toFixed(2)}
                        </td>

                        <td>
                          ₹
                          {Number(
                            product.sellingPrice
                          ).toFixed(2)}
                        </td>

                        <td>
                          {stock}
                        </td>

                        <td>
                          {minimumStock}
                        </td>

                        <td>
                          {product.isActive === false ? (
                            "Inactive"
                          ) : lowStock ? (
                            "⚠️ Low Stock"
                          ) : (
                            "✅ Normal"
                          )}
                        </td>

                        <td>

                          <button
                            type="button"
                            onClick={() =>
                              handleEdit(
                                product
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(
                                product.id
                              )
                            }
                          >
                            Delete
                          </button>

                        </td>

                      </tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>
  );
};

export default Products;