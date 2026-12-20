/*
 * accordion-single.js
 * Keeps the platform's own accordion behavior and adds two rules for accordions
 * inside .event-details:
 *   1. The first accordion opens automatically on load.
 *   2. Opening one header closes the others (only one open at a time).
 *   3. The open header can't be clicked closed, so one panel is always open.
 *   5. While the tabs are pinned to the top, the accordion gets the class .is-stuck
 *      (custom.css uses it to give the tabs a background).
 *   4. The sticky tab headings sit just below any fixed/sticky site header or
 *      page nav at the top of the screen, so they never cover it (see
 *      keepTabsBelowHeader below; sets --tabs-sticky-top for custom.css).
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

  // Block closing: a click on the already-open header is stopped before the
  // platform's handler sees it (capture phase), so nothing toggles.
  document.addEventListener('click', function (e) {
    if (busy) return;
    var h = e.target.closest && e.target.closest(CONTAINER + ' ' + HEADING);
    if (h && h.classList.contains(ACTIVE)) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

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
      // Skip if anything is already open (e.g. the platform opened it, or the
      // visitor clicked another header in the meantime).
      if (headingsOf(container).some(function (x) { return x.classList.contains(ACTIVE); })) return;
      var panel = (first.parentElement || container).querySelector(PANEL);
      first.classList.add(ACTIVE);
      if (panel) panel.style.maxHeight = panel.scrollHeight + 'px';
    }, 400);
  }

  function run() {
    Array.prototype.forEach.call(document.querySelectorAll(CONTAINER), openFirst);
  }

  // Keep the sticky tabs below whatever fixed/sticky header is at the top of the
  // screen (site navbar, in-page nav, ...). Looks at what is painted along the top
  // edge, ignores the tabs themselves, and uses the lowest edge of a
  // fixed/sticky element it finds. Re-checked on scroll and resize.
  var ticking = false;
  function headerBottom() {
    var x = Math.round(window.innerWidth / 2), best = 0;
    var stack = document.elementsFromPoint ? document.elementsFromPoint(x, 2) : [];
    for (var i = 0; i < stack.length; i++) {
      var el = stack[i];
      if (el.closest(CONTAINER + ' ' + HEADING)) continue;      // not the tabs
      for (var n = el; n && n !== document.documentElement; n = n.parentElement) {
        var pos = window.getComputedStyle(n).position;
        if (pos === 'fixed' || pos === 'sticky') {
          if (n.closest(CONTAINER)) break;                      // anything inside the accordion
          var r = n.getBoundingClientRect();
          if (r.top <= 2 && r.bottom > best) best = r.bottom;
          break;
        }
      }
    }
    return Math.round(best);
  }
  // When the tabs wrap onto more than one line, each line gets its own sticky offset so the lines
  // stack neatly under each other instead of piling up in one spot. Row numbers come from the
  // tabs' left edges (a new line starts when a tab's left edge is not further right than the
  // previous one's). The sticky offset itself is in custom.css: top = base + --tab-row * --tab-stride.
  function layoutRows(container, list) {
    var row = 0, prevLeft = -1, tallest = 0, stride = 0;
    list.forEach(function (x, i) {
      var left = x.offsetLeft;
      if (i > 0 && left <= prevLeft) row++;
      prevLeft = left;
      if (x.dataset.tabRow !== String(row)) {
        x.dataset.tabRow = String(row);
        x.style.setProperty('--tab-row', row);
      }
      if (x.offsetHeight > tallest) tallest = x.offsetHeight;
    });
    var mb = parseFloat(window.getComputedStyle(list[0]).marginBottom) || 0;
    stride = tallest + mb;                                          // one line of tabs, margin included
    container.style.setProperty('--tab-stride', stride + 'px');
    return { rows: row + 1, tallest: tallest, stride: stride };
  }

  // Adds .is-stuck to an accordion while its tabs are pinned to the top (CSS gives them a bar behind
  // them then). --tabs-bar-h is the height of all the stuck lines of tabs together.
  function updateStuck() {
    Array.prototype.forEach.call(document.querySelectorAll(CONTAINER), function (container) {
      var list = headingsOf(container);
      if (!list.length) return;
      var h = list[0];
      var info = layoutRows(container, list);
      var top = parseFloat(window.getComputedStyle(h).top) || 0;      // where the first line stops
      var hr = h.getBoundingClientRect();
      var cr = container.getBoundingClientRect();
      var pinned = hr.top <= top + 1 && cr.top < top - 1 && cr.bottom > top + hr.height;
      container.classList.toggle('is-stuck', pinned);
      if (pinned) {
        var total = (info.rows - 1) * info.stride + info.tallest;
        document.documentElement.style.setProperty('--tabs-bar-h', total + 'px');
      }
    });
  }

  function keepTabsBelowHeader() {
    ticking = false;
    var cs = document.documentElement.style;
    cs.setProperty('--tabs-sticky-top', headerBottom() + 'px');
    updateStuck();
  }
  function schedule() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(keepTabsBelowHeader); }
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  keepTabsBelowHeader();

  // Wait for the full page, so hr-groups.js and the platform's script are ready.
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run);
})();
