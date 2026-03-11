const API_URL = import.meta.env.VITE_API_URL || "/api";

export async function login({ email, password }) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) throw new Error(data.message || "Login failed");

  localStorage.setItem("token", data.token);
  return data.user;
}

export async function getCurrentUser() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const response = await fetch(`${API_URL}/auth/user`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    localStorage.removeItem("token");
    return null;
  }

  const data = await response.json();
  return { ...data, id: data._id };
}

export async function signup({ name, email, password, profile_pic }) {
  // Simple implementation: for now we send profile_pic as URL or base64 if it's already one
  // Real implementaton might need FormData for file upload
  const response = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, profile_pic }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Signup failed");

  localStorage.setItem("token", data.token);
  return data.user;
}

export async function logout() {
  localStorage.removeItem("token");
}