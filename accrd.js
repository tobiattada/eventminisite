/*
 * accrd.js
 * Slide toggle inside .hr-group: clicking an element with class "accrd" opens or
 * closes the <blockquote> that immediately follows it. All blockquotes inside
 * .hr-group start closed (see custom.css). The arrow is drawn in custom.css.
 *
 * Works when the blockquote is the next sibling of .accrd, or the next sibling
 * of the block that contains .accrd, for example:
 *   <p class="accrd">Details</p><blockquote>...</blockquote>
 *   <h6><span class="accrd">Details</span></h6><blockquote>...</blockquote>
 */
(function () {
  var GROUP = '.event-details .hr-group';
  var TRIGGER = GROUP + ' .accrd';
  var DURATION = 300; // ms, keep in step with the transition in custom.css

  function findTarget(trigger) {
    var group = trigger.closest(GROUP);
    var el = trigger;
    while (el && el !== group) {
      var next = el.nextElementSibling;
      if (next) return next.tagName === 'BLOCKQUOTE' ? next : null;
      el = el.parentElement;
    }
    return null;
  }

  function prepare(trigger) {
    if (trigger.dataset.accrd) return;
    var bq = findTarget(trigger);
    if (!bq) return;
    trigger.dataset.accrd = 'closed';
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('tabindex', '0');
    trigger.setAttribute('aria-expanded', 'false');
  }

  // If the platform's accordion panel has a fixed max-height, grow/shrink it so the
  // blockquote isn't cut off.
  function fitPanel(trigger, extra) {
    var panel = trigger.closest('.panel');
    if (!panel || !panel.style.maxHeight || panel.style.maxHeight === '0px') return;
    panel.style.maxHeight = (panel.scrollHeight + (extra || 0)) + 'px';
  }

  function toggle(trigger) {
    var bq = findTarget(trigger);
    if (!bq) return;
    var opening = trigger.dataset.accrd !== 'open';

    trigger.dataset.accrd = opening ? 'open' : 'closed';
    trigger.setAttribute('aria-expanded', opening ? 'true' : 'false');

    if (opening) {
      bq.classList.add('is-open');
      bq.style.maxHeight = bq.scrollHeight + 'px';
      fitPanel(trigger, bq.scrollHeight + 80);
    } else {
      bq.style.maxHeight = bq.scrollHeight + 'px';   // start the collapse from the real height
      void bq.offsetHeight;                          // force a reflow
      bq.style.maxHeight = '0px';
      bq.classList.remove('is-open');
    }

    setTimeout(function () {
      if (opening) bq.style.maxHeight = 'none';      // let it resize with the page
      fitPanel(trigger, 0);
    }, DURATION + 50);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest(TRIGGER);
    if (!t) return;
    prepare(t);
    if (t.dataset.accrd) toggle(t);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target.closest && e.target.closest(TRIGGER);
    if (!t || !t.dataset.accrd) return;
    e.preventDefault();
    toggle(t);
  });

  function run() {
    Array.prototype.forEach.call(document.querySelectorAll(TRIGGER), prepare);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  window.addEventListener('load', run);
})();
