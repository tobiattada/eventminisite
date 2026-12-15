/*
 * accordion-tabs.js
 * Turns the accordions inside .event-details into tabs, without changing the HTML:
 *   - each .accordion-heading becomes a tab button
 *   - only one .panel is visible at a time
 *   - the first tab is open on load
 * The look is in custom.css (rules starting with ".component-accordion.is-tabs").
 */
(function () {
  var CONTAINER = '.event-details .component-accordion';
  var BLOCK = '.block';
  var HEADING = '.accordion-heading';
  var PANEL = '.panel';
  var uid = 0;

  function setup(container) {
    if (container.dataset.tabs === 'done') return;
    var blocks = Array.prototype.slice.call(container.querySelectorAll(':scope > ' + BLOCK))
      .filter(function (b) { return b.querySelector(HEADING) && b.querySelector(PANEL); });
    if (!blocks.length) return;

    var tabs = blocks.map(function (b, i) {
      var h = b.querySelector(HEADING), p = b.querySelector(PANEL);
      var id = 'acc-tab-' + (++uid);
      h.id = id;
      p.id = id + '-panel';
      h.setAttribute('role', 'tab');
      h.setAttribute('aria-controls', p.id);
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-labelledby', id);
      h.removeAttribute('aria-expanded');
      return { block: b, heading: h, panel: p };
    });

    container.setAttribute('role', 'tablist');
    container.classList.add('is-tabs');
    container.dataset.tabs = 'done';

    function select(index, focus) {
      tabs.forEach(function (t, i) {
        var on = i === index;
        t.block.classList.toggle('is-active', on);
        t.heading.setAttribute('aria-selected', on ? 'true' : 'false');
        t.heading.setAttribute('tabindex', on ? '0' : '-1');
        t.panel.hidden = !on;
      });
      if (focus) tabs[index].heading.focus();
    }

    function indexOf(target) {
      for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].heading.contains(target)) return i;
      }
      return -1;
    }

    // Capture phase + stopPropagation so the platform's own accordion
    // open/close handler never runs for these headings.
    container.addEventListener('click', function (e) {
      var i = indexOf(e.target);
      if (i < 0) return;
      e.stopPropagation();
      e.preventDefault();
      select(i);
    }, true);

    container.addEventListener('keydown', function (e) {
      var i = indexOf(e.target);
      if (i < 0) return;
      var n = tabs.length, next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = n - 1;
      else if (e.key === 'Enter' || e.key === ' ') next = i;
      if (next === null) return;
      e.stopPropagation();
      e.preventDefault();
      select(next, true);
    }, true);

    select(0);
  }

  function run() {
    Array.prototype.forEach.call(document.querySelectorAll(CONTAINER), setup);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
  window.addEventListener('load', run);
})();
