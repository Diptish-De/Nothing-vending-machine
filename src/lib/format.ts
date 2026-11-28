/** "4821" → "NV-04821" */
export function formatSerial(serial: string): string {
  return `NV-${serial.padStart(5, "0")}`;
}

/** A fresh five-digit serial number. */
export function newSerial(): string {
  return String(Math.floor(10000 + Math.random() * 89999));
}

const dateFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });

export function formatDate(timestamp: number): string {
  return dateFormat.format(timestamp);
}
