import React, { useState } from "react";

export default function ItemMaster() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");

  const addItem = () => {
    if (!name) return;
    setItems([...items, { name }]);
    setName("");
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Item Master ✅</h1>

      <div className="bg-white p-4 rounded shadow mb-4">
        <input
          className="border p-2 mr-2"
          placeholder="Enter item"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          onClick={addItem}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Add
        </button>
      </div>

      <div className="bg-white p-4 rounded shadow">
        {items.length === 0 ? (
          <p>No Items</p>
        ) : (
          items.map((item, i) => <p key={i}>{item.name}</p>)
        )}
      </div>
    </div>
  );
}