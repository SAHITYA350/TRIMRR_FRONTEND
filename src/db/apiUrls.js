const API_URL = import.meta.env.VITE_API_URL || "/api";

export async function getUrls() {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/urls`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Unable to load URLs");

  // Map _id to id for frontend compatibility if needed, 
  // but many apps just use data.map(item => ({...item, id: item._id}))
  return data.map(url => ({ ...url, id: url._id }));
}

export async function getUrl({ id }) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/urls/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Short Url not found");

  return { ...data, id: data._id };
}

export async function getLongUrl(id) {
  if (!id) return null;

  const response = await fetch(`${API_URL}/urls/${id}`);

  if (!response.ok) return null;

  const data = await response.json();
  return { ...data, id: data._id };
}

export async function createUrl({ title, longUrl, customUrl }, qrcode) {
  const token = localStorage.getItem("token");
  const short_url = Math.random().toString(36).substring(2, 6);
  
  // For now, using the passed qrcode (likely a blob/base64) directly
  // In a production app, you'd upload this to S3/Cloudinary
  const response = await fetch(`${API_URL}/urls`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}` 
    },
    body: JSON.stringify({
      title,
      original_url: longUrl,
      custom_url: customUrl ? customUrl.trim().replace(/^\/+|\/+$/g, '').replace(/\s+/g, '-') : null,
      short_url,
      qr_code: qrcode // Assuming qrcode is a string (data URL)
    }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Error creating short URL");

  return [{ ...data, id: data._id }]; // Returning as array to match expected frontend behavior
}

export async function deleteUrl({ id }) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/urls/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || "Unable to delete Url");
  }

  return true;
}