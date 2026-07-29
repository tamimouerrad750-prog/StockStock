import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <form onSubmit={handleSubmit} className="card" style={styles.form}>
        <h1 style={{ color: "#7c9cff", marginTop: 0 }}>Stocklite</h1>
        <p style={{ color: "#a9adc1", marginTop: -8, fontSize: 14 }}>Sign in to your account</p>

        <label style={styles.label}>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
        />

        <label style={styles.label}>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <div style={styles.error}>{error}</div>}

        <button className="btn" type="submit" disabled={loading} style={{ marginTop: 16 }}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
    background: "#0f1117", fontFamily: "system-ui, sans-serif",
  },
  form: { width: 340, display: "flex", flexDirection: "column" },
  label: { color: "#a9adc1", fontSize: 13, marginTop: 12, marginBottom: 6 },
  error: { color: "#ff5c73", fontSize: 13, marginTop: 12 },
};
