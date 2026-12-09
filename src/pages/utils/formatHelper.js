/**
 * formatHelper.js
 * Number and currency formatting utilities.
 */

const toNumber = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : NaN;
  }
  if (value === null || value === undefined) {
    return NaN;
  }
  const cleaned = String(value).trim().replace(/,/g, "");
  if (cleaned === "") {
    return NaN;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : NaN;
};

export const formatAmount = (value, decimals = 2) => {
  const num = toNumber(value);

  if (Number.isNaN(num)) {
    return "0" + (decimals > 0 ? "." + "0".repeat(decimals) : "");
  }

  return num.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const formatNumber = (value, decimals = 0) => {
  const num = toNumber(value);

  if (Number.isNaN(num)) {
    return "0" + (decimals > 0 ? "." + "0".repeat(decimals) : "");
  }

  return num.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const formatCurrency = (
  value,
  currency = "KES",
  decimals = 2
) => {
  const formatted = formatAmount(value, decimals);

  return currency ? `${currency} ${formatted}` : formatted;
};

export const formatCompact = (value) => {
  const num = toNumber(value);

  if (Number.isNaN(num)) {
    return "0";
  }

  const abs = Math.abs(num);

  if (abs >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1)}B`;
  }

  if (abs >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }

  if (abs >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }

  return num.toLocaleString("en-US");
};

export default {
  formatAmount,
  formatNumber,
  formatCurrency,
  formatCompact,
};