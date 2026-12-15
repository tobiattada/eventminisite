/*
 * hr-groups.js
 * Inside .event-details accordion panels, treats each <hr> as a divider and wraps the content
 * between dividers in <div class="hr-group">, so each group can be styled.
 *
 * Before:  <div class="panel rich-text"><hr><p>A</p><p>B</p><hr><p>C</p></div>
 * After:   <div class="panel rich-text">
 *            <div class="hr-group"><p>A</p><p>B</p></div>
 *            <div class="hr-group"><p>C</p></div>
 *          </div>
 *
 * The <hr> tags are removed (style the groups with border/padding instead).
 * Safe to run more than once: a panel is only processed one time.
 */
(function () {
  // Which containers to process. Add selectors here if needed.
  var PANEL_SELECTOR = '.event-details .panel.rich-text';
  var GROUP_TAG = 'div';            // change to 'li' only if you also wrap groups in a <ul>
  var GROUP_CLASS = 'hr-group';

  function isBlank(node) {
    return node.nodeType === 3 && !node.textContent.replace(/ /g, ' ').trim();
  }

  function build(panel) {
    if (panel.dataset.hrGroups === 'done' || !panel.querySelector(':scope > hr')) return;

    var groups = [[]];
    Array.prototype.slice.call(panel.childNodes).forEach(function (node) {
      if (node.nodeType === 1 && node.tagName === 'HR') {
        groups.push([]);
      } else {
        groups[groups.length - 1].push(node);
      }
    });

    var frag = document.createDocumentFragment();
    groups.forEach(function (nodes, i) {
      var content = nodes.filter(function (n) { return !isBlank(n); });
      if (!content.length) return;               // skip empty groups
      var wrap = document.createElement(GROUP_TAG);
      wrap.className = GROUP_CLASS + ' ' + GROUP_CLASS + '-' + (frag.childNodes.length + 1);
      content.forEach(function (n) { wrap.appendChild(n); });
      frag.appendChild(wrap);
    });

    panel.textContent = '';
    panel.appendChild(frag);
    panel.dataset.hrGroups = 'done';

    // The accordion sets an inline max-height. If it was measured before the
    // groups existed and the open panel now looks clipped, refresh it.
    if (panel.style.maxHeight && panel.style.maxHeight !== '0px') {
      panel.style.maxHeight = panel.scrollHeight + 'px';
    }
  }

  function run() {
    Array.prototype.forEach.call(document.querySelectorAll(PANEL_SELECTOR), build);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
  window.addEventListener('load', run);   // catches content the CMS renders late
})();
