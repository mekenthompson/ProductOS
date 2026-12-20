/* RFC page sets: the section you're in stays highlighted while you scroll, the page tab stays in view,
   and on phones the section list becomes a "you are here" menu under the sticky page tabs. */
(function () {
  var tabs = document.querySelector('.tabs'), toc = document.querySelector('.toc');
  var cur = tabs && tabs.querySelector('[aria-current=page]');
  if (cur) { var w = cur.parentElement; w.scrollLeft = cur.offsetLeft - w.clientWidth / 2 + cur.clientWidth / 2; }
  function setVar() { document.documentElement.style.setProperty('--tabsh', Math.round(tabs ? tabs.getBoundingClientRect().height : 0) + 'px'); }
  setVar();
  if (!toc) return;
  var links = [].slice.call(toc.querySelectorAll('a[href^="#"]'));
  var targets = links.map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); });
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'toc-cur'; btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span><small></small><b></b></span><i aria-hidden="true"></i>';
  btn.querySelector('small').textContent = cur ? cur.textContent : '';
  toc.insertBefore(btn, toc.firstChild);
  function setOpen(o) { toc.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  btn.onclick = function () { setOpen(!toc.classList.contains('open')); };
  document.addEventListener('click', function (e) { if (!toc.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  links.forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  function topOf(el) { for (var p = el; p; p = p.parentElement) if (p.tagName === 'DETAILS' && !p.open && p !== el) el = p; return el.getBoundingClientRect().top; }
  var current = null, ticking = false, picked = -1;
  ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { picked = -1; }, { passive: true }); });
  links.forEach(function (a, k) { a.addEventListener('click', function () { picked = k; }); });
  function spy() {
    ticking = false;
    var line = (tabs ? tabs.getBoundingClientRect().height : 0) + (getComputedStyle(toc).position === 'sticky' && window.innerWidth <= 860 ? toc.getBoundingClientRect().height : 0) + Math.min(180, innerHeight * 0.25), idx = -1;
    if (picked >= 0 && targets[picked] && Math.abs(topOf(targets[picked])) < innerHeight) { idx = picked; } else
    for (var i = 0; i < targets.length; i++) if (targets[i] && topOf(targets[i]) <= line) idx = i;
    var h = document.documentElement;
    if (picked < 0 && h.scrollTop >= h.scrollHeight - h.clientHeight - 4) for (var j = targets.length - 1; j >= 0; j--) if (targets[j]) { if (topOf(targets[j]) < h.clientHeight) idx = Math.max(idx, j); break; }
    if (idx === current) return;
    current = idx;
    links.forEach(function (a, k) { var on = k === idx; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    btn.querySelector('b').textContent = idx >= 0 ? links[idx].textContent : 'Jump to a section';
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', function () { setVar(); onScroll(); });
  document.addEventListener('toggle', onScroll, true);
  spy();
})();
