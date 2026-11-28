import type { Collectible } from "../data/collectibles";
import { formatSerial } from "./format";

export function buildShareText(item: Collectible, serial: string): string {
  return `I spent nothing and got ${item.name} from Nothing Vending. ${formatSerial(serial)}`;
}

export function canNativeShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export type ShareOutcome = "shared" | "dismissed" | "failed";

/** Opens the OS share sheet. */
export async function nativeShare(text: string): Promise<ShareOutcome> {
  try {
    await navigator.share({ title: "Nothing Vending", text, url: window.location.origin });
    return "shared";
  } catch (error) {
    return error instanceof DOMException && error.name === "AbortError" ? "dismissed" : "failed";
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
