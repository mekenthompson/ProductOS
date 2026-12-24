#!/usr/bin/env node
/**
 * What the checker can't see, tested in a real browser.
 *
 *   node tools/rfc-pages/browser-test.mjs labels <src-dir>  [--webfont "Family"] [--shots <dir>]
 *   node tools/rfc-pages/browser-test.mjs pages  <out-dir>  [--shots <dir>]
 *
 * labels  Every SVG beside the markdown, drawn by the tool or by hand, in three fonts (as written, Segoe UI
 *         and Arial, because a reader's device picks). Every label must sit inside the box it starts in,
 *         keep clear of other boxes and labels, and stay on the canvas. A <text> can carry data-l and data-r,
 *         the left and right edge it must stay between, when the box around it isn't a <rect>.
 * pages   The rendered pages at 1280 and 390 wide, walked from first to last with only the Next link: page
 *         position, section count, Detail blocks, and anything clipped, stretched, broken or running off the
 *         screen (a wide timeline, for one), with the Detail blocks closed and open. The page menu is checked at
 *         620, 800, 1023 and 1280 too: every page link has to be in view on a desktop.
 *
 * --shots saves a picture of each drawing or page, to look at. A pass here says nothing is broken. It
 * doesn't say the page reads well: that still takes eyes.
 *
 * Needs Playwright and a Chrome or Chromium. It is looked for in the current folder's node_modules, or
 * where --playwright <folder> (or PLAYWRIGHT_DIR) points. Nothing else in this folder needs either.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = {};
const pos = [];
for (let i = 0; i < args.length; i++) if (/^--(webfont|shots|playwright)$/.test(args[i])) opt[args[i].slice(2)] = args[++i]; else pos.push(args[i]);
const [mode, target] = pos;
if (!['labels', 'pages'].includes(mode) || !target || !fs.existsSync(target)) {
  console.error('Usage: browser-test.mjs labels <src-dir> [--webfont "Family"] [--shots dir]\n       browser-test.mjs pages <out-dir> [--shots dir]');
  process.exit(2);
}
if (opt.shots) fs.mkdirSync(opt.shots, { recursive: true });

function playwright() {
  const from = opt.playwright || process.env.PLAYWRIGHT_DIR;
  if (from) return createRequire(import.meta.url)(path.resolve(from));
  return createRequire(path.join(process.cwd(), 'x.js'))('playwright');
}
let browser;
try {
  const { chromium } = playwright();
  browser = await chromium.launch({ headless: true }).catch(() => chromium.launch({ channel: 'chrome', headless: true }));
} catch (e) {
  console.error(`fail  no browser to test with (${e.message.split('\n')[0]}). Nothing was tested.\n      Install Playwright, or point --playwright at a copy: --playwright <repo>/node_modules/playwright`);
  process.exit(2);
}
const failed = await (mode === 'labels' ? labels(path.resolve(target)) : pages(path.resolve(target)));
await browser.close();
process.exit(failed ? 1 : 0);

// ---------------------------------------------------------------------------
async function labels(dir) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg')).sort();
  const looks = [
    ['as written', opt.webfont ? `@import url('https://fonts.googleapis.com/css2?family=${encodeURIComponent(opt.webfont).replace(/%20/g, '+')}:wght@400;600;700&display=block');` : ''],
    ['Segoe UI', "svg, svg * { font-family: 'Segoe UI', system-ui !important }"],
    ['Arial', 'svg, svg * { font-family: Arial, sans-serif !important }'],
  ];
  let checked = 0, bad = 0;
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8').replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[^>]*>/gi, '');
    const found = new Map();
    for (const [look, css] of looks) {
      const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
      await page.setContent(`<style>${css} body { margin: 20px; background: #fff }</style>${src}`);
      if (look === 'as written' && opt.webfont) {
        const loaded = await page.evaluate(async (family) => { for (const w of [400, 600, 700]) await document.fonts.load(`${w} 14px '${family}'`); return [...document.fonts].some((x) => x.family.replace(/['"]/g, '') === family && x.status === 'loaded'); }, opt.webfont).catch(() => false);
        if (!loaded) { found.set(`"${opt.webfont}" didn't load, so it wasn't tested`, ['webfont']); }
      }
      const out = await page.evaluate(() => {
        const svg = document.querySelector('svg');
        const vb = svg.viewBox.baseVal;
        if (vb && vb.width) { svg.style.width = `${vb.width}px`; svg.style.height = `${vb.height}px`; svg.style.maxWidth = 'none'; }
        const at = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
        const canvas = at(svg);
        const drawn = (el) => !el.closest('defs, clipPath, mask, pattern, marker') && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
        // In painting order: a later solid box hides what is under it (a dialog over a grid).
        const order = new Map([...svg.querySelectorAll('*')].map((el, k) => [el, k]));
        const boxes = [...svg.querySelectorAll('rect, circle, ellipse')].filter((r) => { const c = getComputedStyle(r); return drawn(r) && (c.fill !== 'none' || c.stroke !== 'none'); })
          .map((r) => { const c = getComputedStyle(r); return { ...at(r), k: order.get(r), solid: c.fill !== 'none' && +c.fillOpacity > 0.9 && +c.opacity > 0.9 }; }).filter((b) => b.r - b.l > 4 && b.b - b.t > 4);
        const holds = (b, x, y) => x >= b.l && x <= b.r && y >= b.t && y <= b.b;
        const texts = [...svg.querySelectorAll('text')].filter((t) => drawn(t) && t.textContent.trim());
        const say = (t) => `"${t.textContent.trim().replace(/\s+/g, ' ').slice(0, 44)}"`;
        const res = [];
        const marks = texts.map((t) => ({ t, b: at(t), k: order.get(t) }));
        for (const { t, b, k: painted } of marks) {
          const toPage = (x) => { const m = t.getScreenCTM(); return m.a * x + m.e; };
          if (b.l < canvas.l - 1 || b.r > canvas.r + 1 || b.t < canvas.t - 1 || b.b > canvas.b + 1) { res.push(`${say(t)} runs off the canvas`); continue; }
          if (t.dataset.l && t.dataset.r) {
            const l = toPage(+t.dataset.l), r = toPage(+t.dataset.r);
            if (b.l < l - 2 || b.r > r + 2) res.push(`${say(t)} is ${Math.round(Math.max(l - b.l, b.r - r))}px outside its edges`);
            continue;
          }
          // The box a label belongs to: the smallest one in sight around the point the label is anchored at.
          const anchor = getComputedStyle(t).textAnchor;
          const x = anchor === 'middle' ? (b.l + b.r) / 2 : anchor === 'end' ? b.r - 1 : b.l + 1, y = (b.t + b.b) / 2;
          const under = Math.max(-1, ...boxes.filter((k) => k.solid && k.k < painted && holds(k, x, y)).map((k) => k.k));
          const around = boxes.filter((k) => k.k >= under && holds(k, x, y) && k.b - k.t >= (b.b - b.t) * 0.7).sort((p, q) => (p.r - p.l) * (p.b - p.t) - (q.r - q.l) * (q.b - q.t));
          const home = around[0];
          if (home) { const over = Math.max(home.l - b.l, b.r - home.r, (home.t - b.t) - 3, (b.b - home.b) - 3); if (over > 1) { res.push(`${say(t)} is ${Math.ceil(over)}px outside its box`); continue; } }
          const hit = boxes.find((k) => k.k >= under && !around.includes(k) && Math.min(b.r, k.r) - Math.max(b.l, k.l) > 3 && Math.min(b.b, k.b) - Math.max(b.t, k.t) > 4);
          if (hit) res.push(`${say(t)} runs into another box`);
        }
        for (let i = 0; i < marks.length; i++) for (let j = i + 1; j < marks.length; j++) {
          const a = marks[i].b, c = marks[j].b;
          const mx = (Math.max(a.l, c.l) + Math.min(a.r, c.r)) / 2, my = (Math.max(a.t, c.t) + Math.min(a.b, c.b)) / 2;
          if (boxes.some((k) => k.solid && k.k > marks[i].k && k.k < marks[j].k && holds(k, mx, my))) continue;
          if (Math.min(a.r, c.r) - Math.max(a.l, c.l) > 1 && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 4) res.push(`${say(marks[i].t)} and ${say(marks[j].t)} overlap`);
        }
        return { res, n: texts.length };
      });
      checked += out.n;
      for (const r of out.res) found.set(r, [...(found.get(r) || []), look]);
      if (opt.shots && look === 'as written') await page.locator('svg').first().screenshot({ path: path.join(opt.shots, f.replace(/\.svg$/, '.png')) });
      await page.close();
    }
    for (const [what, where] of found) console.error(`fail  ${f}: ${what} (${where.length === looks.length ? 'every font' : where.join(', ')})`);
    bad += found.size;
  }
  console.log(`${bad ? 'fail' : 'ok  '}  ${files.length} drawing(s), ${checked} labels checked across ${looks.length} fonts, ${bad} problem(s)`);
  return bad;
}

// ---------------------------------------------------------------------------
async function pages(dir) {
  let pass = 0;
  const fails = [];
  const ok = (c, m) => { if (c) pass++; else fails.push(m); };
  const first = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const all = [...first.matchAll(/<ol class="pg-all"[^>]*>(.*?)<\/ol>/gs)][0][1].match(/href="([\w-]+)\.html"/g).map((x) => x.slice(6, -6));
  const N = all.length;

  // Nothing wider than the page, clipped, broken or stretched.
  const layout = () => {
    const out = [], W = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > W + 1) out.push(`the page scrolls sideways (${document.documentElement.scrollWidth} in ${W})`);
    document.querySelectorAll('main *, .pager *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || el.closest('.table-wrap, pre, .zl, svg')) return;
      if (r.right > W + 1 || r.left < -1) out.push(`off the screen: ${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`);
      const c = getComputedStyle(el);
      if ((c.overflow === 'hidden' || c.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 1 && !el.children.length) out.push(`clipped: "${el.textContent.slice(0, 30)}"`);
    });
    document.querySelectorAll('.table-wrap').forEach((t) => {
      const tb = t.querySelector('table');
      if (t.scrollWidth > t.clientWidth + 1 || (tb && tb.getBoundingClientRect().right > W + 1)) out.push(`${tb && tb.classList.contains('timeline') ? 'timeline' : 'table'} scrolls sideways by ${t.scrollWidth - t.clientWidth}px: "${tb ? tb.textContent.trim().slice(0, 30) : ''}"`);
    });
    document.querySelectorAll('img').forEach((im) => {
      if (im.complete && !im.naturalWidth) out.push(`broken image ${im.getAttribute('src')}`);
      if (/\.svg$/.test(im.getAttribute('src')) && im.naturalWidth && im.clientWidth > im.naturalWidth * 1.2) out.push(`stretched drawing ${im.getAttribute('src')} (${im.naturalWidth} shown at ${im.clientWidth})`);
    });
    return out.slice(0, 6);
  };

  for (const w of [1280, 390]) {
    const p = await browser.newPage({ viewport: { width: w, height: 860 }, deviceScaleFactor: w < 500 ? 2 : 1.25 });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(pathToFileURL(path.join(dir, 'index.html')).href);
    for (let i = 0; i < N; i++) {
      await p.waitForSelector('.pager');
      const f = all[i], here = `${w} ${f}`;
      ok(p.url().endsWith(`${f}.html`), `${here}: Next led to ${p.url().split('/').pop()}`);
      ok((await p.locator('.pg-here').innerText()).includes(`page ${i + 1} of ${N}`), `${here}: the end of the page doesn't say page ${i + 1} of ${N}`);
      ok((await p.locator('.hero .kicker').first().innerText()).toLowerCase().includes(`page ${i + 1} of ${N}`), `${here}: the header doesn't say page ${i + 1} of ${N}`);
      ok(await p.locator('.pg-all a[aria-current=page]').count() === 1 && await p.locator('.tabs a[aria-current=page]').count() === 1, `${here}: the current page isn't marked once in both menus`);
      ok((await p.locator('.pg-next span').innerText().catch(() => '')).length > 15, `${here}: no hint of what the next page answers`);
      let bad = await p.evaluate(layout);
      ok(!bad.length, `${here}: ${bad.join(' | ')}`);
      if (opt.shots) await p.screenshot({ path: path.join(opt.shots, `${f}-${w}.png`), fullPage: true });

      const links = await p.locator('.toc a[href^="#"]').count();
      if (links > 2) {
        const label = p.locator(w > 860 ? '.toc-count' : '.toc-cur small');
        await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await p.waitForTimeout(600);
        ok(new RegExp(`${links} of ${links}`).test(await label.innerText()), `${here}: the section count at the end reads "${await label.innerText()}"`);
        ok(await p.locator('.toc a.on').count() === 1, `${here}: more or less than one section is highlighted`);
      }

      const details = await p.locator('details').count();
      if (details >= 2) {
        const all2 = p.locator('.ps-all');
        await all2.click();
        ok(await p.locator('details:not([open])').count() === 0, `${here}: "open all" leaves a Detail block closed`);
        bad = await p.evaluate(layout);
        ok(!bad.length, `${here}, Detail open: ${bad.join(' | ')}`);
        await all2.click();
        ok(await p.locator('details[open]').count() === 0, `${here}: "close all" leaves a Detail block open`);
      } else ok(await p.locator('.ps-all').count() === 0, `${here}: "open all" shows with fewer than two Detail blocks`);
      if (details) {
        await p.evaluate(() => {
          const d = document.querySelector('details'), t = d.querySelector('.detail-body *');
          d.open = false; t.id = t.id || 'zz-probe';
          const a = document.createElement('a'); a.href = `#${t.id}`; a.id = 'zz-link'; a.textContent = 'probe';
          document.querySelector('article').prepend(a);
        });
        await p.locator('#zz-link').click();
        await p.waitForTimeout(120);
        ok(await p.evaluate(() => document.querySelector('details').open), `${here}: a link into a closed Detail block doesn't open it`);
      }
      if (i < N - 1) { await p.locator('a.pg-next').click(); await p.waitForLoadState('load'); }
    }
    ok((await p.locator('a.pg-next small').innerText()).startsWith('End of the RFC'), `${w}: the last page doesn't lead back to the start`);
    if (N > 1) { await p.locator('a.pg-prev').click(); await p.waitForLoadState('load'); ok(p.url().endsWith(`${all[N - 2]}.html`), `${w}: Previous doesn't go back a page`); }
    ok(!errs.length, `${w}: script errors: ${errs.slice(0, 3).join(' | ')}`);
    await p.close();
  }
  // The page menu: on a desktop, however narrow the window, every page link is in view; on a phone it is one button.
  for (const w of [620, 800, 1023, 1280]) {
    const p = await browser.newPage({ viewport: { width: w, height: 860 } });
    await p.goto(pathToFileURL(path.join(dir, 'index.html')).href); await p.waitForTimeout(150);
    const m = await p.evaluate(() => { const a = [...document.querySelectorAll('.tabs a')]; return { n: a.length, seen: a.filter((x) => { const r = x.getBoundingClientRect(); return r.width && r.left >= 0 && r.right <= innerWidth + 1; }).length }; });
    ok(m.n === m.seen, `${w}: the page menu shows ${m.seen} of ${m.n} pages`);
    await p.close();
  }
  for (const f of fails) console.error(`fail  ${f}`);
  console.log(`${fails.length ? 'fail' : 'ok  '}  ${pass} pass, ${fails.length} fail (${N} pages: ${all.join(', ')})`);
  return fails.length;
}
