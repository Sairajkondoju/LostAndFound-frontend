export function formatDate(value) {
  return new Date(value).toLocaleDateString();
}

export function formatDateTime(value) {
  return value ? new Date(value).toLocaleString() : "Not available";
}

function getApiOrigin() {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

  try {
    return new URL(apiBaseUrl).origin;
  } catch {
    return "http://localhost:8080";
  }
}

export function assetUrl(path) {
  if (!path) return "";

  const normalizedPath = String(path).replace(/\\/g, "/").trim();
  if (!normalizedPath) return "";
  if (/^https?:\/\//i.test(normalizedPath)) return normalizedPath;

  if (normalizedPath.startsWith("/api/")) {
    return `${getApiOrigin()}${normalizedPath}`;
  }

  if (normalizedPath.startsWith("api/")) {
    return `${getApiOrigin()}/${normalizedPath}`;
  }

  if (normalizedPath.startsWith("/uploads/")) {
    return `${getApiOrigin()}/api${normalizedPath}`;
  }

  if (normalizedPath.startsWith("uploads/")) {
    return `${getApiOrigin()}/api/${normalizedPath}`;
  }

  return `${getApiOrigin()}/api/uploads/${normalizedPath.replace(/^\/+/, "")}`;
}
