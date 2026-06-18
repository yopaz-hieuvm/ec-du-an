export const sanitizePhone = (raw = "") => String(raw).replace(/[^\d]/g, "");
