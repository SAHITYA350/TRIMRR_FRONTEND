const API_URL = import.meta.env.VITE_API_URL || "/api";
import { UAParser } from "ua-parser-js";

const parser = new UAParser();

export async function getClicksForUrls(urlIds) {
  if (!Array.isArray(urlIds) || urlIds.length === 0) return [];

  const token = localStorage.getItem("token");
  // Our backend needs a way to fetch all clicks for multiple URLs.
  // For now, I'll update the backend to support this or just fetch in a loop (not ideal).
  // Better: Add a route /api/clicks?urlIds=1,2,3
  const response = await fetch(`${API_URL}/clicks?urlIds=${urlIds.join(",")}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Unable to load clicks");

  return data;
}

export async function getClicksForUrl(urlId) {
  if (!urlId) return [];

  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/clicks/${urlId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Unable to load stats");

  return data;
}

export const storeClicks = async ({ id, originalUrl }) => {
  try {
    const res = parser.getResult();
    const device = res.device.type || "desktop";
    const browser = res.browser.name || "unknown";
    const os = res.os.name || "unknown";

    let city = "Unknown";
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const geoRes = await fetch("https://ipapi.co/json", { signal: controller.signal });
      clearTimeout(timeoutId);

      if (geoRes.ok) {
        const geoData = await geoRes.json();
        city = geoData.city || "Unknown";
      }
    } catch (err) {
      console.warn("IP lookup failed", err);
    }

    // Record the click
    fetch(`${API_URL}/clicks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url_id: id,
        city,
        device,
        browser,
        os
      }),
      keepalive: true, // 🚀 Important: ensures request finishes even if page unloads
    });

    // We don't await the above fetch if we want the fastest redirect
    return;
  } catch (error) {
    console.error("Error recording click:", error);
  }
};
