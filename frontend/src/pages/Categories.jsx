import { useEffect, useState } from "react";
import api from "../api/axios";

// GET /api/categories -> Category[] { id, name, description }
// POST /api/categories (CategoryCreateDto: { name, description? })
export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => {
    api.get("/categories").then((res) => setCategories(res.data)).catch(() => setError("Failed to load categories."));
  };

  useEffect(load, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.post("/categories", form);
      setForm({ name: "", description: "" });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create category.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2>Categories</h2>

      <form onSubmit={handleSubmit} className="card" style={{ display: "flex", gap: 12, alignItems: "flex-end", marginBottom: 24, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 12, color: "#a9adc1", marginBottom: 4 }}>Name</div>
          <input name="name" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <div style={{ fontSize: 12, color: "#a9adc1", marginBottom: 4 }}>Description</div>
          <input name="description" value={form.description} onChange={handleChange} />
        </div>
        <button className="btn" type="submit" disabled={saving}>{saving ? "Saving..." : "Add Category"}</button>
        {error && <span style={{ color: "#ff5c73", fontSize: 13 }}>{error}</span>}
      </form>

      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Description</th></tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>{c.description || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
