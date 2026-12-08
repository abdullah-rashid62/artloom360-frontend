// Base URL of the ArtLoom360 backend (https://github.com/abdullah-rashid62/artloom360-backend).
// Set VITE_API_BASE_URL in .env; defaults to the local FastAPI dev server.
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
