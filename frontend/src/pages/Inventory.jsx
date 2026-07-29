import { useEffect, useState } from "react";
import api from "../api/axios";

// GET /api/inventory -> [{ productId, productName, sku, currentQuantity, recordLevel, updatedAt }]
// GET /api/inventory/low-stock -> [{ productId, productName, sku, currentQuantity, recordLevel }]
export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [error, setError] = useState("");

  const load = (low) => {
    const endpoint = low ? "/inventory/low-stock" : "/inventory";
    api.get(endpoint).then((res) => setInventory(res.data)).catch(() => setError("Failed to load inventory."));
  };

  useEffect(() => load(lowStockOnly), [lowStockOnly]);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Inventory</h2>
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "#a9adc1" }}>
          <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
          Low stock only
        </label>
      </div>

      {error && <p style={{ color: "#ff5c73" }}>{error}</p>}

      <div className="card" style={{ padding: 0, marginTop: 16 }}>
        <table>
          <thead>
            <tr>
              <th>SKU</th><th>Product</th><th>Current Qty</th><th>Record Level</th>
              {!lowStockOnly && <th>Updated</th>}
            </tr>
          </thead>
          <tbody>
            {inventory.map((i) => {
              const low = i.currentQuantity <= i.recordLevel;
              return (
                <tr key={i.productId}>
                  <td>{i.sku}</td>
                  <td>{i.productName}</td>
                  <td style={{ color: low ? "#ff5c73" : "inherit" }}>{i.currentQuantity}</td>
                  <td>{i.recordLevel}</td>
                  {!lowStockOnly && <td>{i.updatedAt ? new Date(i.updatedAt).toLocaleString() : "-"}</td>}
                </tr>
              );
            })}
            {inventory.length === 0 && (
              <tr><td colSpan={5} style={{ color: "#a9adc1" }}>No records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
