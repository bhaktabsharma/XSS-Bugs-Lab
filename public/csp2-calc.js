// VULNERABLE: evaluates the user's expression directly with eval(). This
// page's CSP allows 'unsafe-eval', so this sink remains fully live even
// though inline <script> injection is blocked.
document.getElementById('calcBtn').addEventListener('click', function () {
  var expr = document.getElementById('expr').value;
  var result;
  try {
    result = eval(expr);
  } catch (e) {
    result = 'Error: ' + e.message;
  }
  document.getElementById('result').textContent = 'Result: ' + result;
});
