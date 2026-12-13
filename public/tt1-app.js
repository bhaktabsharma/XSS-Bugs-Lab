// VULNERABLE POLICY: Trusted Types is correctly enforced (the browser
// requires every innerHTML assignment to go through a registered policy),
// and this app correctly uses that policy everywhere — but the policy's own
// createHTML() only strips a specific list of tag names, missing that any
// other tag can carry a JavaScript-executing event-handler attribute. Same
// underlying mistake as a plain tag-blacklist filter (see the F2 lab) — just
// happening inside a Trusted Types policy instead of a plain string filter.
var policy = trustedTypes.createPolicy('app', {
  createHTML: function (input) {
    var blocked = ['script', 'iframe', 'object', 'embed'];
    var out = input;
    for (var i = 0; i < blocked.length; i++) {
      var re = new RegExp('</?' + blocked[i] + '[^>]*>', 'gi');
      out = out.replace(re, '');
    }
    return out;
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
    div.innerHTML = policy.createHTML(c);
    container.appendChild(div);
  });
}
