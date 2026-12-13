// Shared utility functions used across this application.

/**
 * Recursively merges properties from source into target, used app-wide for
 * applying user/query-string-driven options onto a base config object.
 *
 * VULNERABLE: no check for the special property name __proto__ while
 * traversing. When source has (or the caller's parsing step produced) a
 * "__proto__" key at any level, reading target[key] for that key returns
 * target's actual prototype object (via the inherited accessor) rather than
 * an ordinary property — and the recursive call then writes directly onto
 * that shared prototype object. Any caller that merges user-influenced data
 * through this function can pollute Object.prototype for the whole app, not
 * just its own local objects.
 */
function deepMerge(target, source) {
  for (var key in source) {
    var value = source[key];
    if (typeof value === "object" && value !== null) {
      if (typeof target[key] !== "object" || target[key] === null) {
        target[key] = {};
      }
      deepMerge(target[key], value);
    } else {
      target[key] = value;
    }
  }
  return target;
}
