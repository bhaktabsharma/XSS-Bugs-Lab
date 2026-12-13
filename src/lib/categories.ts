import type { Category } from "./labs-data";

export const CATEGORY_SLUGS: Record<Category, string> = {
  "Reflected XSS": "reflected-xss",
  "Stored XSS": "stored-xss",
  "XSS Contexts": "xss-contexts",
  "DOM XSS": "dom-xss",
  "Filtering & Sanitization": "filtering-sanitization",
  "Modern Framework XSS": "framework-xss",
  "CSP & Trusted Types": "csp-trusted-types",
  "DOM Clobbering & Prototype Pollution": "clobbering-pollution",
  "Black-Box / Real-World": "black-box",
};

export const SLUG_TO_CATEGORY: Record<string, Category> = Object.fromEntries(
  Object.entries(CATEGORY_SLUGS).map(([cat, slug]) => [slug, cat as Category])
) as Record<string, Category>;

export const CATEGORY_BLURB: Record<Category, string> = {
  "Reflected XSS":
    "Untrusted input comes back in the very same response — the fastest way to learn source-to-sink thinking.",
  "Stored XSS":
    "Input is saved once and executes for every later viewer, sometimes a totally different user.",
  "XSS Contexts":
    "The same input behaves differently depending on where it lands in the page — HTML body, attribute, script, URL, CSS.",
  "DOM XSS":
    "No server round-trip needed — client-side JavaScript itself moves tainted data into a dangerous sink.",
  "Filtering & Sanitization":
    "Real filters and sanitizers, and the specific reasoning that gets past them.",
  "Modern Framework XSS":
    "React, Vue, Angular and postMessage — where modern apps still get it wrong.",
  "CSP & Trusted Types":
    "Modern browser defenses, and how policy gaps or misconfiguration let XSS through anyway.",
  "DOM Clobbering & Prototype Pollution":
    "Advanced client-side chains that reach an XSS sink through indirect means.",
  "Black-Box / Real-World":
    "No hints about vulnerability type. Explore, find the input, find the sink, prove impact — like a real engagement.",
};

export function categoryHref(category: Category): string {
  return `/labs/${CATEGORY_SLUGS[category]}`;
}

export function labHref(category: Category, labId: string): string {
  return `/labs/${CATEGORY_SLUGS[category]}/${labId}`;
}
