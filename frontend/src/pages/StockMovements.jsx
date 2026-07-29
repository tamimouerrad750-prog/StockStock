import { useEffect, useState } from "react";
import api from "../api/axios";

// POST /api/stock-movements/in   (StockMovementDto: { productId, quantity, reason? })
// POST /api/stock-movements/out  (StockMovementDto)
// POST /api/stock-movements/adjust (StockAdjustDto: { productId, delta, reason? })
// GET  /api/stock-movements -> history
export default function StockMovements() {
  const [history, setHistory] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [mode, setMode] = useState("in"); // in | out | adjust
  const [form, setForm] = useState({ productId: "", quantity: "", delta: "", reason: "" });

  const loadHistory = () => {
    api.get("/stock-movements").then((res) => setHistory(res.data)).catch(() => setError("Failed to load movement history."));
  };
  const loadProducts = () => {
    api.get("/products").then((res) => setProducts(res.data)).catch(() => {});
  };

  useEffect(() => {
    loadHistory();
    loadProducts();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (mode === "adjust") {
        await api.post("/stock-movements/adjust", {
          productId: Number(form.productId),
          delta: Number(form.delta),
          reason: form.reason,
        });
      } else {
        await api.post(`/stock-movements/${mode}`, {
          productId: Number(form.productId),
          quantity: Number(form.quantity),
          reason: form.reason,
        });
      }
      setForm({ productId: "", quantity: "", delta: "", reason: "" });
      loadHistory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to record movement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2>Stock Movements</h2>

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {["in", "out", "adjust"].map((m) => (
            <button
              key={m}
              type="button"
              className={mode === m ? "btn" : "btn btn-secondary"}
              onClick={() => setMode(m)}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <Field label="Product">
            <select name="productId" value={form.productId} onChange={handleChange} required>
              <option value="">Select...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
              ))}
            </select>
          </Field>

          {mode === "adjust" ? (
            <Field label="Delta (+/-)">
              <input name="delta" type="number" value={form.delta} onChange={handleChange} required />
            </Field>
          ) : (
            <Field label="Quantity">
              <input name="quantity" type="number" min="1" value={form.quantity} onChange={handleChange} required />
            </Field>
          )}

          <Field label="Reason">
            <input name="reason" value={form.reason} onChange={handleChange} />
          </Field>

          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Submit"}
          </button>
        </div>
        {error && <div style={{ color: "#ff5c73", fontSize: 13, marginTop: 10 }}>{error}</div>}
      </form>

      <h3>History</h3>
      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr><th>Product</th><th>Type</th><th>Quantity</th><th>Reason</th><th>Date</th></tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.id}>
                <td>{h.productName}</td>
                <td>{h.type}</td>
                <td>{h.quantity}</td>
                <td>{h.reason || "-"}</td>
                <td>{new Date(h.createdAt).toLocaleString()}</td>
              </tr>
            ))}
            {history.length === 0 && (
              <tr><td colSpan={5} style={{ color: "#a9adc1" }}>No movements yet.</td></tr>
            )}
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
