const origin =
  typeof window !== "undefined" ? window.location.origin : "http://localhost:8000";

export const server =
  process.env.REACT_APP_API_URL ||
  (origin.includes(":3000") ? "http://localhost:8000/api/v2" : `${origin}/api/v2`);

export const backend_url =
  process.env.REACT_APP_BACKEND_URL ||
  (origin.includes(":3000") ? "http://localhost:8000/" : `${origin}/`);
