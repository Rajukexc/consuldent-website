import { ApiError } from "@/api/client";

/** User-facing message from any thrown value (API, network, unknown). */
export function getErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (error instanceof ApiError) {
    return error.message || fallback;
  }
  if (error instanceof TypeError && error.message === "Failed to fetch") {
    return "Cannot reach the API. Check your connection and VITE_API_BASE_URL (https://consuldent-service.onrender.com/api/v1). On Render free tier, the first request after idle may take ~30s.";
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
