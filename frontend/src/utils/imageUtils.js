/**
 * Backend image URL: handles both absolute URLs and relative backend paths
 */
export const getBackendImageUrl = (
  backendUrl,
  path,
  fallback = "/default-avatar.svg",
) => {
  if (!path || path === "undefined") return fallback;

  // If the path is already a full URL, return it directly
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const base = backendUrl?.endsWith("/")
    ? backendUrl
    : (backendUrl || "") + "/";
  return base + path;
};

export const getBackendProductImageUrl = (backendUrl, path) =>
  getBackendImageUrl(backendUrl, path, "/default-product.svg");
