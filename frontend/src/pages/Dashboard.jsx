import { useEffect, useState } from "react";
import api from "../api/axios";

// Matches GET /api/dashboard/summary
// { totalProducts, lowStockCount, totalStockValue, recentMovements: [{id, productId, type, quantity, reason, createdAt}] }
// NOTE: the backend's dashboard endpoint returns raw StockMovement rows and does NOT
// include productName (unlike /api/stock-movements). We fetch /api/products separately
// and map productId -> name ourselves so the "Product" column isn't blank.
export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [productMap, setProductMap] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/summary")
      .then((res) => setSummary(res.data))
      .catch(() => setError("Failed to load dashboard summary."));

    api
      .get("/products")
      .then((res) => {
        const map = {};
        res.data.forEach((p) => (map[p.id] = p.name));
        setProductMap(map);
      })
      .catch(() => {
        // non-fatal: product names just won't resolve
      });
  }, []);

  if (error) return <p style={{ color: "#ff5c73" }}>{error}</p>;
  if (!summary) return <p>Loading...</p>;

  const cards = [
    { label: "Total Products", value: summary.totalProducts },
    { label: "Low Stock Items", value: summary.lowStockCount },
    { label: "Total Stock Value", value: `$${Number(summary.totalStockValue).toFixed(2)}` },
  ];

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: 28 }}>
        {cards.map((c) => (
          <div key={c.label} className="card">
            <div style={{ color: "#a9adc1", fontSize: 13 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>{c.value}</div>
          </div>
        ))}
      </div>

      <h3>Recent Movements</h3>
      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Type</th>
              <th>Quantity</th>
              <th>Reason</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {summary.recentMovements?.length ? (
              summary.recentMovements.map((m) => (
                <tr key={m.id}>
                  <td>{m.productName || productMap[m.productId] || `#${m.productId}`}</td>
                  <td>{m.type}</td>
                  <td>{m.quantity}</td>
                  <td>{m.reason || "-"}</td>
                  <td>{new Date(m.createdAt).toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} style={{ color: "#a9adc1" }}>No recent movements.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
