const BLOCKED_TAGS = ["script", "iframe", "object", "embed", "style", "link", "meta"];

/**
 * Strips genuinely dangerous tags and all event-handler attributes, but
 * deliberately allows id, name, href, and data-* attributes to survive —
 * exactly like most real-world HTML sanitizers before DOM Clobbering
 * awareness became common. This is what makes the DOM Clobbering labs
 * possible without any script tags or event handlers at all.
 */
export function clobberSafeSanitize(input: string): string {
  let out = input;
  for (const tag of BLOCKED_TAGS) {
    out = out.replace(new RegExp(`</?${tag}[^>]*>`, "gi"), "");
  }
  // Strip any on* event-handler attribute.
  out = out.replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, "");
  // Strip javascript: from any href to keep this focused on clobbering, not
  // a repeat of the URL-context labs.
  out = out.replace(/href\s*=\s*("|')\s*javascript:[^"']*\1/gi, 'href="#"');
  return out;
}
