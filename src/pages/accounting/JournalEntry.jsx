import { useState } from "react";

export default function JournalEntry() {
  const [rows, setRows] = useState([
    { account: "", debit: "", credit: "" },
  ]);

  const addRow = () => {
    setRows([...rows, { account: "", debit: "", credit: "" }]);
  };

  const handleChange = (index, field, value) => {
    const updated = [...rows];
    updated[index][field] = value;
    setRows(updated);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Journal Entry</h1>

      <table className="w-full bg-white shadow rounded">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">Account</th>
            <th className="p-2">Debit</th>
            <th className="p-2">Credit</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <td className="p-2">
                <input
                  type="text"
                  className="border p-2 w-full"
                  value={row.account}
                  onChange={(e) =>
                    handleChange(index, "account", e.target.value)
                  }
                />
              </td>

              <td className="p-2">
                <input
                  type="number"
                  className="border p-2 w-full"
                  value={row.debit}
                  onChange={(e) =>
                    handleChange(index, "debit", e.target.value)
                  }
                />
              </td>

              <td className="p-2">
                <input
                  type="number"
                  className="border p-2 w-full"
                  value={row.credit}
                  onChange={(e) =>
                    handleChange(index, "credit", e.target.value)
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={addRow}
        className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
      >
        Add Row
      </button>
    </div>
  );
}