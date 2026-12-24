/* RFC page sets: the section you're in stays highlighted while you scroll, the page tabs wrap on a desktop and become one
   "All pages" button on a phone, and on phones the section list becomes a
   "you are here" menu under them. */
(function () {
  var tabs = document.querySelector('.tabs'), toc = document.querySelector('.toc');
  var cur = tabs && tabs.querySelector('[aria-current=page]');
  function setVar() { document.documentElement.style.setProperty('--tabsh', Math.round(tabs ? tabs.getBoundingClientRect().height : 0) + 'px'); }
  var pages = tabs ? [].slice.call(tabs.querySelectorAll('a')) : [], list = null, pbtn = null;
  function setPages(o) { if (!pbtn) return; tabs.classList.toggle('open', o); pbtn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  // Tabs that don't fit would scroll out of sight, so measure whether they do.
  function fitPages() {
    if (!pbtn) return;
    tabs.classList.remove('compact', 'short-name', 'no-name', 'tight', 'wraps');
    // Only a phone gets the button. On a desktop, however narrow the window, every page link stays in view:
    // shorten the RFC's name, drop it, tighten the links, then wrap them onto a second row.
    var small = innerWidth <= 480 || (innerWidth <= 760 && matchMedia('(pointer: coarse)').matches);
    var over = function () { return list.scrollWidth > list.clientWidth + 1; };
    if (!small) ['short-name', 'no-name', 'tight', 'wraps'].forEach(function (c) { if (over()) tabs.classList.add(c); });
    tabs.classList.toggle('compact', small);
    if (!small) setPages(false);
  }
  if (pages.length > 1) {
    var at = pages.indexOf(cur), row = pages[0].parentElement;
    list = document.createElement('div'); list.className = 'tabs-list';
    pages.forEach(function (a) { list.appendChild(a); });
    pbtn = document.createElement('button');
    pbtn.type = 'button'; pbtn.className = 'tabs-cur'; pbtn.setAttribute('aria-expanded', 'false');
    pbtn.innerHTML = '<span class="pw"><small></small><b></b></span><span class="pb">All pages<i aria-hidden="true"></i></span>';
    pbtn.querySelector('small').textContent = at < 0 ? pages.length + ' pages' : 'Page ' + (at + 1) + ' of ' + pages.length;
    pbtn.querySelector('b').textContent = cur ? cur.textContent : '';
    row.appendChild(pbtn); row.appendChild(list);
    pbtn.onclick = function () { setPages(!tabs.classList.contains('open')); };
    document.addEventListener('click', function (e) { if (!tabs.contains(e.target)) setPages(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tabs.classList.contains('open')) { setPages(false); pbtn.focus(); } });
    fitPages();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitPages(); setVar(); });
  }
  setVar();
  addEventListener('resize', function () { fitPages(); setVar(); });
  if (!toc) return;
  var links = [].slice.call(toc.querySelectorAll('a[href^="#"]'));
  var targets = links.map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); });
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'toc-cur'; btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span><small></small><b></b></span><i aria-hidden="true"></i>';
  btn.querySelector('small').textContent = 'On this page';
  var count = document.createElement('div'); count.className = 'toc-count'; toc.insertBefore(count, toc.firstChild);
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
    var lab = idx >= 0 ? (idx + 1) + ' of ' + links.length : ''; btn.querySelector('small').textContent = 'On this page' + (lab ? ' · ' + lab : ''); count.textContent = lab ? 'Section ' + lab : links.length + ' sections';
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  document.addEventListener('toggle', onScroll, true);
  spy();
})();

/* Click any screenshot or diagram to see it larger. Esc, the close button or the backdrop closes it. */
(function () {
  var main = document.querySelector('main') || document.body;
  var hasOwnViewer = !!document.getElementById('lb');
  function eligible(el) {
    if (el.closest('nav, button, .zl, header .rfc-name')) return false;
    if (hasOwnViewer && el.closest('.shot, .cv-shot, #lb')) return false;
    var a = el.closest('a');
    if (a && el.tagName === 'IMG' && a.getAttribute('href') && a.href.split('#')[0] !== el.currentSrc && a.getAttribute('href') !== el.getAttribute('src')) return false;
    var r = el.getBoundingClientRect();
    if (el.tagName === 'IMG') return (el.naturalWidth || r.width) >= 240;
    return r.width >= 240 || (el.viewBox && el.viewBox.baseVal && el.viewBox.baseVal.width >= 240);
  }
  var box = document.createElement('div');
  box.className = 'zl'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Enlarged image');
  box.innerHTML = '<button type="button" class="zl-x" aria-label="Close">×</button><div class="zl-in"><div class="zl-media"></div><p class="zl-cap"></p></div>';
  document.body.appendChild(box);
  var media = box.querySelector('.zl-media'), cap = box.querySelector('.zl-cap'), last = null;
  function close() { box.classList.remove('open'); media.innerHTML = ''; document.documentElement.classList.remove('zl-lock'); if (last) last.focus && last.focus(); }
  function open(el) {
    last = el;
    var node;
    if (el.tagName === 'IMG') { node = new Image(); node.src = el.currentSrc || el.src; node.alt = el.alt || ''; }
    else { node = el.cloneNode(true); node.removeAttribute('width'); node.removeAttribute('height'); node.style.cssText = ''; }
    media.innerHTML = ''; media.appendChild(node); media.classList.remove('full');
    fit(node, el);
    var fig = el.closest('figure'), fc = fig && fig.querySelector('figcaption');
    cap.textContent = fc ? fc.textContent.trim() : (el.getAttribute('alt') || el.getAttribute('aria-label') || '');
    box.classList.add('open'); document.documentElement.classList.add('zl-lock');
    box.querySelector('.zl-x').focus();
  }
  // Fit to the screen, scaling up to twice the original so small shots get bigger.
  function fit(node, el) {
    var w, h;
    if (el.tagName === 'IMG') { w = el.naturalWidth || el.width; h = el.naturalHeight || el.height; }
    else { var vb = el.viewBox && el.viewBox.baseVal; w = vb && vb.width || el.getBoundingClientRect().width; h = vb && vb.height || el.getBoundingClientRect().height; }
    if (!w || !h) return;
    var small = innerWidth <= 760, maxW = innerWidth - (small ? 32 : 96), maxH = innerHeight - (small ? 120 : 170);
    var scale = Math.min(maxW / w, maxH / h, el.tagName === 'IMG' ? 2 : 2.5);
    node.style.width = Math.round(w * scale) + 'px'; node.style.height = Math.round(h * scale) + 'px';
    node.style.maxWidth = 'none'; node.style.maxHeight = 'none';
    node.dataset.fitW = node.style.width; node.dataset.fitH = node.style.height; node.dataset.natW = w; node.dataset.natH = h;
  }
  function mark() {
    main.querySelectorAll('img, figure svg, svg[role="img"]').forEach(function (el) {
      if (el.dataset.zl) return;
      if (!eligible(el)) return;
      el.dataset.zl = '1'; el.classList.add('zl-t');
      if (el.tagName === 'IMG') el.setAttribute('title', el.getAttribute('title') || 'Click to enlarge');
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.zl-t');
    if (t && !box.contains(t)) { e.preventDefault(); open(t); return; }
    if (!box.classList.contains('open')) return;
    if (e.target === box || e.target.closest('.zl-x')) { close(); return; }
    var m = e.target.closest('.zl-media img');
    if (m && +m.dataset.natW > parseFloat(m.dataset.fitW)) {
      var full = media.classList.toggle('full');
      m.style.width = full ? m.dataset.natW + 'px' : m.dataset.fitW; m.style.height = full ? m.dataset.natH + 'px' : m.dataset.fitH;
    }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
  if (document.readyState === 'complete') mark(); else addEventListener('load', mark);
  document.addEventListener('toggle', function () { setTimeout(mark, 50); }, true);
})();

/* rfc-nav2: a link to anything inside a closed Detail block opens it, and one button opens or closes them all. */
(function () {
  function reveal(id) {
    var t = id && document.getElementById(id), opened = false; if (!t) return false;
    for (var e = t; e; e = e.parentElement) if (e.tagName === 'DETAILS' && !e.open) { e.open = true; opened = true; }
    return opened;
  }
  function fromHash() { var id = decodeURIComponent(location.hash.slice(1)); if (reveal(id)) document.getElementById(id).scrollIntoView(); }
  addEventListener('hashchange', fromHash); fromHash();
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href*="#"]'); if (!a || a.pathname !== location.pathname || !a.hash) return;
    var id = decodeURIComponent(a.hash.slice(1));
    if (reveal(id)) requestAnimationFrame(function () { document.getElementById(id).scrollIntoView(); });
  });
  var all = [].slice.call(document.querySelectorAll('details')), box = document.querySelector('.page-summary');
  if (all.length < 2 || !box) return;
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ps-all';
  function label() { var open = all.every(function (d) { return d.open; }); btn.textContent = open ? 'Close all detail' : 'Open all ' + all.length + ' detail sections'; btn.setAttribute('aria-pressed', open ? 'true' : 'false'); return open; }
  btn.onclick = function () { var to = !label(); all.forEach(function (d) { d.open = to; }); label(); };
  document.addEventListener('toggle', label, true);
  label(); box.appendChild(btn);
})();
