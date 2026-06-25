type ClassValue = string | number | null | false | undefined;

/** Lightweight class-name joiner — no extra dependency needed for this project's scale. */
export function cn(...classes: ClassValue[]) {
  return classes.filter(Boolean).join(" ");
}

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

export function formatCurrency(amount: number | string) {
  const value = typeof amount === "string" ? parseFloat(amount) : amount;
  return peso.format(value);
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

/** Generates a human-readable order number, e.g. FS-ON-241218-7K3Q for an online order. */
export function generateOrderNumber(channel: "ONLINE" | "POS") {
  const prefix = channel === "ONLINE" ? "ON" : "PS";
  const datePart = new Date()
    .toISOString()
    .slice(2, 10)
    .replace(/-/g, "");
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `FS-${prefix}-${datePart}-${randomPart}`;
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
