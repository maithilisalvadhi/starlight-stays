
const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export async function api(path, options = {}) {
  const { token, ...otherOptions } = options;

  const headers = {
    ...(otherOptions.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...otherOptions.headers
  };

  let response;

  try {
    response = await fetch(BASE + path, {
      ...otherOptions,
      headers
    });
  } catch (error) {
    throw new Error(
      "Cannot connect to API Gateway. Make sure API Gateway is running on port 8080."
    );
  }

  const text = await response.text();

  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.error ||
      (typeof data === "string" ? data : `Request failed: ${response.status}`)
    );
  }

  return data;
}

export function list(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}
