// 

import { useNavigate } from "react-router-dom";

export default function Navbar() {

  const navigate = useNavigate();

  const userName = localStorage.getItem("userName");

  function handleLogout() {
    localStorage.clear();
    navigate("/");
  }

  return (

    <div className="flex justify-between items-center bg-white shadow px-6 py-3 mb-6">

      <input
        type="text"
        placeholder="Search items, transactions..."
        className="border rounded px-3 py-1 w-80"
      />

      <div className="flex items-center gap-4">

        <span className="text-gray-600">{userName}</span>

        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-1 rounded"
        >
          Logout
        </button>

        <div className="w-8 h-8 bg-blue-300 rounded-full flex items-center justify-center">
          👤
        </div>

      </div>

    </div>

  );
}