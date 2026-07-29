import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/products", label: "Products" },
  { to: "/categories", label: "Categories" },
  { to: "/inventory", label: "Inventory" },
  { to: "/movements", label: "Stock Movements" },
  { to: "/users", label: "Users" },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={styles.wrapper}>
      <aside style={styles.sidebar}>
        <h1 style={styles.logo}>Stocklite</h1>
        <nav style={styles.nav}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              style={({ isActive }) => ({
                ...styles.link,
                ...(isActive ? styles.linkActive : {}),
              })}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div style={styles.userBox}>
          <div style={{ fontSize: 13, opacity: 0.8 }}>{user?.name}</div>
          <div style={{ fontSize: 11, opacity: 0.5 }}>{user?.role}</div>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Log out
          </button>
        </div>
      </aside>
      <main style={styles.main}>{children}</main>
    </div>
  );
}

const styles = {
  wrapper: { display: "flex", minHeight: "100vh", background: "#0f1117", color: "#e6e6e6", fontFamily: "system-ui, sans-serif" },
  sidebar: { width: 220, background: "#151824", padding: "20px 16px", display: "flex", flexDirection: "column", borderRight: "1px solid #232735" },
  logo: { fontSize: 20, marginBottom: 24, color: "#7c9cff" },
  nav: { display: "flex", flexDirection: "column", gap: 4, flex: 1 },
  link: { color: "#a9adc1", textDecoration: "none", padding: "10px 12px", borderRadius: 8, fontSize: 14 },
  linkActive: { background: "#232741", color: "#fff" },
  userBox: { borderTop: "1px solid #232735", paddingTop: 12, marginTop: 12 },
  logoutBtn: { marginTop: 8, width: "100%", padding: "8px 0", background: "#2a2f45", color: "#e6e6e6", border: "none", borderRadius: 6, cursor: "pointer" },
  main: { flex: 1, padding: "28px 36px", overflowY: "auto" },
};
