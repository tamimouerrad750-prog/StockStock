import { useEffect, useState } from "react";
import api from "../api/axios";

const emptyForm = {
  sku: "", name: "", description: "", unitPrice: "", recordLevel: "", categoryId: "", isActive: true,
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadProducts = () => {
    api.get("/products").then((res) => setProducts(res.data)).catch(() => setError("Failed to load products."));
  };
  const loadCategories = () => {
    api.get("/categories").then((res) => setCategories(res.data)).catch(() => {});
  };

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (editingId) {
        // ProductUpdateDto: { name, description?, unitPrice, recordLevel, categoryId, isActive }
        await api.put(`/products/${editingId}`, {
          name: form.name,
          description: form.description,
          unitPrice: Number(form.unitPrice),
          recordLevel: Number(form.recordLevel),
          categoryId: Number(form.categoryId),
          isActive: form.isActive,
        });
      } else {
        // ProductCreateDto: { sku, name, description?, unitPrice, recordLevel, categoryId }
        await api.post("/products", {
          sku: form.sku,
          name: form.name,
          description: form.description,
          unitPrice: Number(form.unitPrice),
          recordLevel: Number(form.recordLevel),
          categoryId: Number(form.categoryId),
        });
      }
      resetForm();
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({
      sku: p.sku,
      name: p.name,
      description: p.description || "",
      unitPrice: p.unitPrice,
      recordLevel: p.recordLevel,
      categoryId: p.categories?.id ?? p.categoryId ?? "",
      isActive: p.isActive,
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product.");
    }
  };

  return (
    <div>
      <h2>Products</h2>

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <Field label="SKU">
            <input name="sku" value={form.sku} onChange={handleChange} required disabled={!!editingId} />
          </Field>
          <Field label="Name">
            <input name="name" value={form.name} onChange={handleChange} required />
          </Field>
          <Field label="Description">
            <input name="description" value={form.description} onChange={handleChange} />
          </Field>
          <Field label="Unit Price">
            <input name="unitPrice" type="number" step="0.01" value={form.unitPrice} onChange={handleChange} required />
          </Field>
          <Field label="Record Level">
            <input name="recordLevel" type="number" value={form.recordLevel} onChange={handleChange} required />
          </Field>
          <Field label="Category">
            <select name="categoryId" value={form.categoryId} onChange={handleChange} required>
              <option value="">Select...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>
          {editingId && (
            <Field label="Active">
              <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} />
            </Field>
          )}
          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update" : "Add Product"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
          )}
        </div>
        {error && <div style={{ color: "#ff5c73", fontSize: 13, marginTop: 10 }}>{error}</div>}
      </form>

      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>SKU</th><th>Name</th><th>Category</th><th>Price</th><th>Record Level</th><th>Active</th><th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.sku}</td>
                <td>{p.name}</td>
                <td>{p.categories?.name || "-"}</td>
                <td>${Number(p.unitPrice).toFixed(2)}</td>
                <td>{p.recordLevel}</td>
                <td>{p.isActive ? "Yes" : "No"}</td>
                <td style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-secondary" onClick={() => handleEdit(p)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: "#a9adc1", marginBottom: 4 }}>{label}</div>
      {children}
    </div>
  );
}
