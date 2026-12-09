/**
 * Extracts a safe, human-readable error message string from any thrown value,
 * Axios error, PowerBIAPI unwrapped response.data, or RTK SerializedError.
 * Guarantees a non-empty string so JSX never crashes or prints "[object Object]".
 */
export const getErrorMessage = (error, fallback = "Failed to load data. Please try again.") => {
  if (!error) return fallback;

  const cleanString = (val) => {
    if (typeof val !== "string") return "";
    const trimmed = val.trim();
    if (!trimmed) return "";
    // Avoid dumping raw HTML error pages into cards/tables
    if (/^<!doctype\s+html|^<html[\s>]/i.test(trimmed)) return "";
    return trimmed;
  };

  const direct = cleanString(error);
  if (direct) return direct;

  if (typeof error === "object") {
    const candidates = [
      error?.response?.data?.message,
      error?.response?.data?.Message,
      error?.response?.data?.title,
      error?.response?.data?.detail,
      error?.response?.data?.error,
      error?.response?.data,
      error?.payload?.message,
      error?.payload?.Message,
      error?.payload,
      error?.message,
      error?.Message,
      error?.title,
      error?.detail,
      error?.error,
    ];

    for (const candidate of candidates) {
      const msg = cleanString(candidate);
      if (msg) return msg;
    }

    // Handle ASP.NET validation ProblemDetails { errors: { Field: ["msg"] } }
    const validationErrors = error?.response?.data?.errors || error?.errors;
    if (validationErrors && typeof validationErrors === "object") {
      const firstVal = Object.values(validationErrors).flat().find((v) => cleanString(v));
      if (firstVal) return cleanString(firstVal);
    }
  }

  return fallback;
};
