/*
 * accordion-single.js
 * Keeps the platform's own accordion behavior and adds two rules for accordions
 * inside .event-details:
 *   1. The first accordion opens automatically on load.
 *   2. Opening one header closes the others (only one open at a time).
 *
 * It does not change the HTML or the open/close animation. To open or close a
 * header it clicks it, so the platform's own code does the work
 * (the "active" class on the header and the panel's max-height).
 */
(function () {
  var CONTAINER = '.event-details .component-accordion';
  var HEADING = '.accordion-heading';
  var PANEL = '.panel';
  var ACTIVE = 'active';
  var busy = false;                       // ignores the clicks this script makes itself

  function headingsOf(container) {
    return Array.prototype.slice.call(container.querySelectorAll(HEADING));
  }

  function click(h) {
    busy = true;
    try { h.click(); } finally { busy = false; }
  }

  // Close every other header in the same accordion group.
  document.addEventListener('click', function (e) {
    if (busy) return;
    var h = e.target.closest && e.target.closest(CONTAINER + ' ' + HEADING);
    if (!h) return;
    var container = h.closest(CONTAINER);
    headingsOf(container).forEach(function (other) {
      if (other !== h && other.classList.contains(ACTIVE)) click(other);
    });
  });

  // Open the first header once.
  function openFirst(container) {
    if (container.dataset.singleInit === 'done') return;
    var list = headingsOf(container);
    if (!list.length) return;
    container.dataset.singleInit = 'done';
    var first = list[0];
    if (first.classList.contains(ACTIVE)) return;

    click(first);

    // If the platform's handler wasn't ready yet, open it ourselves.
    setTimeout(function () {
      if (first.classList.contains(ACTIVE)) return;
      var panel = (first.parentElement || container).querySelector(PANEL);
      first.classList.add(ACTIVE);
      if (panel) panel.style.maxHeight = panel.scrollHeight + 'px';
    }, 400);
  }

  function run() {
    Array.prototype.forEach.call(document.querySelectorAll(CONTAINER), openFirst);
  }

  // Wait for the full page, so hr-groups.js and the platform's script are ready.
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run);
})();
