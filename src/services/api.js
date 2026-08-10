const BASE_URL = "http://localhost:5000/api";

export async function getInventory() {
  const res = await fetch(`${BASE_URL}/inventory`);
  return res.json();
}

export const getTransactions = async () => {
  const res = await fetch("http://localhost:5000/api/inventory/transactions");
  return res.json();
};

export async function getItemUsage() {

  const role = localStorage.getItem("role");
  const hostelId = localStorage.getItem("hostelId");

  let url = `${BASE_URL}/analytics/item-usage`;

  if (role === "admin") {
    url += `?hostelId=${hostelId}`;
  }

  const res = await fetch(url);

  return res.json();
}

export async function getHostelUsage() {

  const role = localStorage.getItem("role");
  const hostelId = localStorage.getItem("hostelId");

  let url = `${BASE_URL}/analytics/hostel-usage`;

  if (role === "admin") {
    url += `?hostelId=${hostelId}`;
  }

  const res = await fetch(url);

  return res.json();
}

// For Login
export async function loginUser(email, password) {

  const res = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  return res.json();
}


// For Expiring Items
export async function getExpiringItems(hostelId) {

  let url = `${BASE_URL}/analytics/expiring`;

  if (hostelId !== null && hostelId !== undefined) {
    url += `?hostelId=${hostelId}`;
  }

  const res = await fetch(url);
  return res.json();
}

// For Stock Transfer
export async function transferStock(data) {

  const res = await fetch(`${BASE_URL}/inventory/transfer`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  return res.json();

}

// For Low Stock
export async function getLowStock(hostelId) {

  let url = `${BASE_URL}/analytics/low-stock`;

  if (hostelId) {
    url += `?hostelId=${hostelId}`;
  }

  const res = await fetch(url);

  return res.json();

}

// For Stock Chart
export const getStockChart = async (hostelId) => {

  let url = `${BASE_URL}/analytics/stock`;

  if (hostelId) {
    url += `?hostelId=${hostelId}`;
  }

  const res = await fetch(url);

  return res.json();
};

// For Top Consumed Items
export const getTopItems = async (hostelId) => {

  let url = `${BASE_URL}/analytics/top-items`;

  if (hostelId) {
    url += `?hostelId=${hostelId}`;
  }

  const res = await fetch(url);

  return res.json();

};

// For Category Usage
export const getCategoryUsage = async (hostelId) => {

  let url = `${BASE_URL}/analytics/category`;

  if (hostelId) {
    url += `?hostelId=${hostelId}`;
  }

  const res = await fetch(url);

  return res.json();

};

export async function purchaseStock(data) {

  const res = await fetch(`${BASE_URL}/inventory/purchase`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  return res.json();

}

export async function issueStock(data) {

  const res = await fetch(`${BASE_URL}/inventory/issue`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  return res.json();

}

// For Recent Purchases
export const getRecentPurchases = async (hostelId) => {

  let url = `${BASE_URL}/analytics/recent-purchases`;

  if (hostelId) {
    url += `?hostelId=${hostelId}`;
  }

  const res = await fetch(url);
  return res.json();

};