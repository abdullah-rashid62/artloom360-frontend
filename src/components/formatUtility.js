// Format seconds → "X hours", "Y min Z sec", etc.
export function formatWatchTime(seconds) {
  if (!seconds || seconds <= 0) return "0 sec";

  const hours = seconds / 3600;
  if (hours >= 1) return `${hours.toFixed(1)} hours`;

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

// Format seconds → "Xm Ys"
export function formatAvgDuration(seconds) {
  if (!seconds || seconds <= 0) return "0 sec";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}m ${secs}s`;
}

// Format currency
export function formatCurrency(amount) {
  if (!amount) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(parseFloat(amount));
}

// Format date → "January 20, 2024"
export function formatFullDate(dateString) {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// "Last viewed" → "30 minutes ago"
export function timeAgo(dateString) {
  if (!dateString) return "Never";

  const now = new Date();
  const past = new Date(dateString);
  const diff = (now - past) / 1000;

  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  return `${Math.floor(diff / 86400)} days ago`;
}

// "0.023" → "2.3%"
export function formatPercentage(value) {
  if (!value) return "0%";
  return `${(value * 100).toFixed(1)}%`;
}
