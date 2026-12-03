// Normalization behind duplicate detection. Pure functions.
import { getDomain } from "tldts";

const SUFFIXES = new Set(["inc", "incorporated", "llc", "llp", "lp", "ltd", "limited", "co", "company", "corp", "corporation", "plc", "pllc", "gmbh"]);

// Domains that say nothing about which organization someone belongs to.
const SHARED_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "outlook.com", "hotmail.com", "live.com", "msn.com", "icloud.com", "me.com",
  "mac.com", "aol.com", "proton.me", "protonmail.com", "comcast.net", "verizon.net", "att.net", "ymail.com",
  "google.com", "facebook.com", "instagram.com", "linkedin.com", "x.com", "twitter.com", "youtube.com", "linktr.ee",
]);

export function normalizeName(input: string): string {
  const words = input
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’.]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  if (words.length > 1 && words[0] === "the") words.shift();
  while (words.length > 1 && SUFFIXES.has(words[words.length - 1])) words.pop();
  while (words.length > 1 && words[words.length - 1] === "and") words.pop();
  return words.join(" ");
}

export function normalizeEmail(input: string): string | null {
  // The lookbehind keeps the scan linear: a match can only start where a run of address characters starts.
  const m = input.toLowerCase().match(/(?<![a-z0-9.!#$%&'*+/=?^_`{|}~-])[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}/);
  return m ? m[0] : null;
}

/** Registrable domain from a website or email address, or null for shared providers. */
export function domainOf(input: string): string | null {
  const value = input.trim().toLowerCase();
  if (!value) return null;
  const host = value.includes("@") && !value.includes("/") ? value.slice(value.lastIndexOf("@") + 1) : value;
  const domain = getDomain(host, { allowPrivateDomains: true });
  if (!domain || SHARED_DOMAINS.has(domain)) return null;
  return domain;
}

/** A mail link to exactly this address: "?" or "&" in it must not add recipients or text. */
export const mailtoHref = (address: string): string => `mailto:${encodeURIComponent(address).replace(/%40/g, "@")}`;
