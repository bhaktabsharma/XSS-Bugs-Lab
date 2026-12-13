// VULNERABLE POLICY: a policy specifically named 'default' is special per
// the Trusted Types spec — the browser automatically calls it whenever code
// anywhere assigns a raw string to a Trusted-Types-guarded sink, with no
// explicit createHTML() call needed. This one was added as a quick fix to
// silence TypeErrors and just returns the input completely unchanged.
trustedTypes.createPolicy('default', {
  createHTML: function (input) {
    return input; // no sanitization at all
  },
});

var container = document.getElementById('comments');
var comments = JSON.parse(container.getAttribute('data-comments') || '[]');

if (comments.length === 0) {
  container.textContent = 'No comments yet.';
} else {
  comments.forEach(function (c) {
    var div = document.createElement('div');
    div.style.cssText = 'border-top:1px solid #eee;padding:10px 0;font-size:14px;';
    // Looks like an ordinary, un-guarded innerHTML assignment — and as far
    // as this code is concerned, it is. The 'default' policy is what's
    // silently making this "work" without throwing.
    div.innerHTML = c;
    container.appendChild(div);
  });
}
