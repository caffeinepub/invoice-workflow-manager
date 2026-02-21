// Format bigint amount as INR currency
export function formatCurrency(amount: bigint): string {
  const rupees = Number(amount) / 100; // Assuming amount is in paise (cents)
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(rupees);
}

// Format bigint timestamp as readable date
export function formatDate(timestamp: bigint): string {
  const date = new Date(Number(timestamp) / 1000000); // Convert nanoseconds to milliseconds
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

// Format bigint timestamp with time
export function formatDateTime(timestamp: bigint): string {
  const date = new Date(Number(timestamp) / 1000000);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

// Convert Date to bigint timestamp (nanoseconds)
export function dateToTimestamp(date: Date): bigint {
  return BigInt(date.getTime() * 1000000);
}

// Convert dollars to cents (bigint)
export function dollarsToCents(dollars: number): bigint {
  return BigInt(Math.round(dollars * 100));
}

// Convert cents (bigint) to dollars for display in input
export function centsToDisplayDollars(cents: bigint): string {
  const dollars = Number(cents) / 100;
  return dollars.toFixed(2);
}

// Get relative time (e.g., "2 hours ago")
export function getRelativeTime(timestamp: bigint): string {
  const date = new Date(Number(timestamp) / 1000000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return formatDate(timestamp);
}
