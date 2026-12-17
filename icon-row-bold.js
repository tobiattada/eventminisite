/*
 * icon-row-bold.js
 * In .component-icon-row .icon-row-item .text p, wraps any text written between
 * {{ and }} in a <b> tag, and removes the braces:
 *
 *   <p>Join us {{every Tuesday}} at noon</p>  ->  <p>Join us <b>every Tuesday</b> at noon</p>
 *
 * Spaces just inside the braces are trimmed ("{{ text }}" works too).
 */
(function () {
  var SELECTOR = '.component-icon-row .icon-row-item .text p';
  var PATTERN = /\{\{([\s\S]*?)\}\}/g;

  function run() {
    Array.prototype.forEach.call(document.querySelectorAll(SELECTOR), function (p) {
      var html = p.innerHTML;
      if (html.indexOf('{{') === -1) return;
      var next = html.replace(PATTERN, function (all, inner) {
        inner = inner.replace(/^(\s|&nbsp;)+|(\s|&nbsp;)+$/g, '');
        return inner ? '<b>' + inner + '</b>' : '';
      });
      if (next !== html) p.innerHTML = next;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  window.addEventListener('load', run);   // catches content the CMS renders late
})();
