import { useState } from "react";

export default function CreateUser() {
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "User",
  });

  const handleSubmit = () => {
    // for now store locally
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    users.push(form);
    localStorage.setItem("users", JSON.stringify(users));
    alert("User created");
    setForm({ username: "", password: "", role: "User" });
  };

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Create User</h1>

      <input
        placeholder="Username"
        className="border p-2 mb-2 w-full"
        value={form.username}
        onChange={(e) => setForm({ ...form, username: e.target.value })}
      />

      <input
        type="password"
        placeholder="Password"
        className="border p-2 mb-2 w-full"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />

      <select
        className="border p-2 mb-2 w-full"
        value={form.role}
        onChange={(e) => setForm({ ...form, role: e.target.value })}
      >
        <option>User</option>
        <option>Admin</option>
        <option>Accountant</option>
        <option>Sales</option>
      </select>

      <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded">
        Create User
      </button>
    </div>
  );
}