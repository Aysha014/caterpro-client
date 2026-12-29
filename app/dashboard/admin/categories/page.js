"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardSidebar from "../../components/DashboardSidebar";
import useAdminApi from "../useAdminApi";

const emptyForm = {
  name: "",
  description: "",
  image: "",
  icon: "",
};

export default function AdminCategoriesPage() {
  const { request, ready } = useAdminApi();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request("/api/categories/admin/all");
      setCategories(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    if (ready) loadCategories();
  }, [ready, loadCategories]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEditing(category) {
    setEditingId(String(category._id));
    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
      icon: category.icon || "",
    });
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      icon: form.icon.trim(),
    };

    try {
      if (editingId) {
        await request(`/api/categories/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice("Category updated successfully.");
      } else {
        await request("/api/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Category created successfully.");
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.message || "Could not save category.");
    } finally {
      setSaving(false);
    }
  }

  async function deactivateCategory(category) {
    if (
      !window.confirm(
        `Deactivate the "${category.name}" category?`
      )
    ) return;

    setError("");
    setNotice("");

    try {
      await request(`/api/categories/${category._id}`, {
        method: "DELETE",
      });

      setCategories((current) =>
        current.map((item) =>
          String(item._id) === String(category._id)
            ? { ...item, isActive: false }
            : item
        )
      );

      setNotice(`"${category.name}" has been deactivated.`);
    } catch (err) {
      setError(err.message || "Could not deactivate category.");
    }
  }

  return (
    <div className="dashboard-page">
      <DashboardSidebar role="admin" />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">ADMINISTRATION</p>
            <h1>Manage Categories</h1>
            <p>Create and maintain catering package categories.</p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={loadCategories}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        {error && <div className="dashboard-alert">{error}</div>}
        {notice && <div className="dashboard-notice">{notice}</div>}

        <section className="dashboard-bookings">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-eyebrow">
                {editingId ? "EDIT CATEGORY" : "NEW CATEGORY"}
              </p>
              <h2>{editingId ? "Update Category" : "Create Category"}</h2>
            </div>
          </div>

          <form className="admin-category-form" onSubmit={handleSubmit}>
            <label>
              Category name *
              <input
                name="name"
                value={form.name}
                onChange={updateField}
                placeholder="e.g. Corporate Catering"
                required
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                placeholder="Describe this category"
                rows={3}
              />
            </label>

            <div className="admin-category-form-grid">
              <label>
                Image URL
                <input
                  name="image"
                  type="url"
                  value={form.image}
                  onChange={updateField}
                  placeholder="https://example.com/image.jpg"
                />
              </label>

              <label>
                Icon
                <input
                  name="icon"
                  value={form.icon}
                  onChange={updateField}
                  placeholder="e.g. 🍽️"
                />
              </label>
            </div>

            <div className="dashboard-manager-actions">
              <button
                className="dashboard-manager-toggle"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Category"
                    : "Create Category"}
              </button>

              {editingId && (
                <button
                  className="dashboard-refresh"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel Editing
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="dashboard-bookings">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-eyebrow">CATEGORY DIRECTORY</p>
              <h2>All Categories ({categories.length})</h2>
            </div>
          </div>

          {loading ? (
            <div className="dashboard-empty">Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className="dashboard-empty">No categories found.</div>
          ) : (
            <div className="admin-page-list">
              {categories.map((category) => {
                const active = category.isActive !== false;

                return (
                  <article className="dashboard-booking-card" key={category._id}>
                    <div className="dashboard-manager-heading">
                      <div>
                        <h3>
                          {category.icon ? `${category.icon} ` : ""}
                          {category.name}
                        </h3>
                        <p>
                          {category.description || "No description provided."}
                        </p>
                      </div>

                      <span
                        className={`dashboard-manager-status ${
                          active ? "active" : "inactive"
                        }`}
                      >
                        {active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    {category.image && (
                      <p className="admin-page-description">
                        Image: {category.image}
                      </p>
                    )}

                    <div className="dashboard-manager-actions">
                      <button
                        className="dashboard-refresh"
                        onClick={() => startEditing(category)}
                      >
                        Edit
                      </button>

                      {active && (
                        <button
                          className="dashboard-manager-toggle"
                          onClick={() => deactivateCategory(category)}
                        >
                          Deactivate
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}