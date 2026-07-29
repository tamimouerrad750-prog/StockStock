import { useState } from "react";
import api from "../api/axios";

// Note: backend only exposes GET /api/users/{id}, POST /api/users, PATCH /api/users/{id}
// There is no "list all users" endpoint, so this page supports create + lookup/update by ID.
const roles = ["Admin", "Manager", "Staff"];

export default function Users() {
  const [createForm, setCreateForm] = useState({ name: "", email: "", password: "", role: "Staff" });
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const [lookupId, setLookupId] = useState("");
  const [foundUser, setFoundUser] = useState(null);
  const [updateForm, setUpdateForm] = useState({ name: "", email: "", password: "", role: "" });
  const [lookupError, setLookupError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");

  const handleCreateChange = (e) => setCreateForm({ ...createForm, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");
    setCreateSuccess("");
    try {
      const res = await api.post("/users", createForm);
      setCreateSuccess(`User "${res.data.name}" created (ID: ${res.data.id}).`);
      setCreateForm({ name: "", email: "", password: "", role: "Staff" });
    } catch (err) {
      setCreateError(err.response?.data?.message || "Failed to create user.");
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    setLookupError("");
    setFoundUser(null);
    setUpdateSuccess("");
    try {
      const res = await api.get(`/users/${lookupId}`);
      setFoundUser(res.data);
      setUpdateForm({ name: res.data.name, email: res.data.email, password: "", role: res.data.role });
    } catch (err) {
      setLookupError(err.response?.status === 404 ? "User not found." : "Failed to look up user.");
    }
  };

  const handleUpdateChange = (e) => setUpdateForm({ ...updateForm, [e.target.name]: e.target.value });

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLookupError("");
    setUpdateSuccess("");
    try {
      // PATCH only sends fields that are set; omit empty password
      const payload = { name: updateForm.name, email: updateForm.email, role: updateForm.role };
      if (updateForm.password) payload.password = updateForm.password;
      const res = await api.patch(`/users/${lookupId}`, payload);
      setFoundUser(res.data);
      setUpdateSuccess("User updated successfully.");
    } catch (err) {
      setLookupError(err.response?.data?.message || "Failed to update user.");
    }
  };

  return (
    <div>
      <h2>Users</h2>

      <h3>Create User</h3>
      <form onSubmit={handleCreate} className="card" style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <Field label="Name"><input name="name" value={createForm.name} onChange={handleCreateChange} required /></Field>
          <Field label="Email"><input name="email" type="email" value={createForm.email} onChange={handleCreateChange} required /></Field>
          <Field label="Password"><input name="password" type="password" value={createForm.password} onChange={handleCreateChange} required /></Field>
          <Field label="Role">
            <select name="role" value={createForm.role} onChange={handleCreateChange}>
              {roles.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </Field>
          <button className="btn" type="submit">Create</button>
        </div>
        {createError && <div style={{ color: "#ff5c73", fontSize: 13, marginTop: 10 }}>{createError}</div>}
        {createSuccess && <div style={{ color: "#7cffa0", fontSize: 13, marginTop: 10 }}>{createSuccess}</div>}
      </form>

      <h3>Find / Update User by ID</h3>
      <form onSubmit={handleLookup} className="card" style={{ marginBottom: 16, display: "flex", gap: 12, alignItems: "flex-end" }}>
        <Field label="User ID">
          <input value={lookupId} onChange={(e) => setLookupId(e.target.value)} type="number" required />
        </Field>
        <button className="btn btn-secondary" type="submit">Look up</button>
        {lookupError && <span style={{ color: "#ff5c73", fontSize: 13 }}>{lookupError}</span>}
      </form>

      {foundUser && (
        <form onSubmit={handleUpdate} className="card">
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
            <Field label="Name"><input name="name" value={updateForm.name} onChange={handleUpdateChange} /></Field>
            <Field label="Email"><input name="email" type="email" value={updateForm.email} onChange={handleUpdateChange} /></Field>
            <Field label="New Password (optional)"><input name="password" type="password" value={updateForm.password} onChange={handleUpdateChange} /></Field>
            <Field label="Role">
              <select name="role" value={updateForm.role} onChange={handleUpdateChange}>
                {roles.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
            <button className="btn" type="submit">Save Changes</button>
          </div>
          {updateSuccess && <div style={{ color: "#7cffa0", fontSize: 13, marginTop: 10 }}>{updateSuccess}</div>}
        </form>
      )}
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
