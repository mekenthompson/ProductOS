#!/usr/bin/env node
/**
 * RFC diagrams: a short spec in, SVG files out.
 *
 * Draws the diagrams an RFC page set uses (today, after, the system, where the RFC stops, where
 * the vision goes) as SVG files beside the markdown. You say what each box is and how you know
 * it; the tool does the layout, wraps the text and draws the proof tag, so every diagram in every
 * RFC reads the same way and no text runs out of its box. No dependencies: Node 18 or later.
 *
 *   node tools/rfc-pages/diagram.mjs <src-dir> [--accent "#1466f8"] [--font "system-ui, sans-serif"]
 *
 * Reads <src-dir>/diagrams.json:
 *
 *   { "accent": "#1466f8",                      optional, as is "font"
 *     "diagrams": [
 *       { "file": "flow-today.svg",
 *         "title": "Today · filling one shift",
 *         "alt":   "Today: the one claim this panel makes, in a sentence.",
 *         "items": [
 *           { "box": "The scheduler opens each location's calendar", "text": "Three tabs, three logins.", "proof": "code" },
 *           { "arrow": "then" },
 *           { "box": "Phones each location to confirm", "style": "problem", "proof": "seen", "date": "12/02/2026" },
 *           { "heading": "Phase 2: designed, not built" },
 *           { "box": "Still double-books one shift in ten", "style": "problem" } ] } ] }
 *
 * An item is one of:
 *   box      A box: "box" is its title, "text" an optional line or two beneath it.
 *            style  plain (default) · problem (what goes wrong today) · change (what this RFC adds)
 *                   · good (the outcome after) · quiet (out of scope, or direction only)
 *            proof  how you know the box is true. One of:
 *                   code      Checked in code            what runs on the main branch today
 *                   seen      Seen on a live screen      read off the running product; give "date", or
 *                                                        "date": "date not recorded" when a source has none
 *                   built     Built in the working example
 *                   data      Counted in our data        analytics or a query; give "date" and name it under the picture
 *                   public    From a public page         someone else's published page; give "date"
 *                   test      Running in test, not live  deployed where customers can't reach it
 *                   unproven  Not proven yet             drawn dashed, always
 *                   vision    No date, size or RFC yet   direction, not a commitment
 *            "date" prints after any proof, so a check you inherited can say so:
 *            { "proof": "code", "date": "18/12/2026, not re-read" }.
 *            Every box needs a proof, except the last box of a panel when it states the result.
 *   row      Two to four small boxes side by side, for a fan-out or a fan-in: "row" lists them
 *            (a title, or { "box", "text", "style" }), and one "proof" covers the whole row.
 *   arrow    A downward arrow, with an optional label ("read by", "so").
 *   heading  A small heading that groups the boxes beneath it.
 *
 * A picture drawn some other way (an old RFC's, or your own by hand) gets its proof as a strip added
 * beneath it. The drawing itself isn't touched, and running again replaces the strip:
 *
 *   { "stamp": "system-old.svg", "proofs": [
 *       { "proof": "code", "date": "18/12/2026, not re-read", "note": "the routes" },
 *       { "proof": "unproven", "note": "one counter for every route" } ] }
 *
 * Stamp a phone twin (name.phone.svg) with the same proofs: it may not claim more than its desktop twin.
 *
 * Panels are 400 wide so two sit side by side on a desktop and one fills a phone. Draw top to
 * bottom. One claim per panel: say it in "alt", and repeat it as the image's caption on the page.
 *
 * This draws mechanisms that read top to bottom, which is most of them. When the problem has
 * another shape (a loop, two parties passing something back and forth, a queue filling up), draw
 * that shape by hand as an SVG file and keep the same panel width, colours and proof tags.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROOF = {
  code: 'Checked in code', seen: 'Seen on a live screen', built: 'Built in the working example',
  unproven: 'Not proven yet', vision: 'No date, size or RFC yet',
  data: 'Counted in our data', public: 'From a public page', test: 'Running in test, not live',
};
const STYLES = ['plain', 'problem', 'change', 'good', 'quiet'];
const W = 400, PAD = 20, BW = W - PAD * 2, INNER = BW - 28;

const DATED = ['seen', 'data', 'public'];
const tagText = (it) => `${PROOF[it.proof] || it.proof}${it.date ? `, ${it.date}` : ''}`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Text width without a browser: a rough width per character, a little generous, because the font
// a reader's device picks is not known. Generous means a line may wrap early, never overflow.
function width(text, size, bold) {
  let w = 0;
  for (const ch of text) {
    if (/[ilI.,:;'!|]/.test(ch)) w += 0.3;
    else if (/[fjrt()\[\]\/ -]/.test(ch)) w += 0.38;
    else if (/[mwMW@%]/.test(ch)) w += 0.9;
    else if (/[A-Z0-9]/.test(ch)) w += 0.64;
    else w += 0.53;
  }
  return w * size * (bold ? 1.06 : 1);
}

function wrap(text, size, bold, max = INNER) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && width(next, size, bold) > max) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// The first word too long for its box. Wrapping can't help it, so the drawing is refused.
const tooWide = (text, size, bold, max) => String(text).split(/\s+/).find((w) => width(w, size, bold) > max * 1.08);

// A tint of the accent: the accent laid over white at the given strength.
function tint(hex, strength) {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  return `#${c.map((v) => Math.round(255 - (255 - v) * strength).toString(16).padStart(2, '0')).join('')}`;
}

function palette(accent) {
  return {
    text: '#18181b', muted: '#52525b', line: '#e4e4e7',
    plain: { fill: '#ffffff', stroke: '#e4e4e7', title: '#18181b', body: '#52525b' },
    problem: { fill: '#fff5f5', stroke: '#feb2b2', title: '#9b2c2c', body: '#9b2c2c' },
    change: { fill: tint(accent, 0.09), stroke: tint(accent, 0.4), title: accent, body: '#18181b' },
    good: { fill: '#f0fff4', stroke: '#9ae6b4', title: '#1c4532', body: '#1c4532' },
    quiet: { fill: '#fafafa', stroke: '#e4e4e7', title: '#52525b', body: '#52525b' },
  };
}

export function draw(d, { accent = '#1466f8', font = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' } = {}) {
  const C = palette(accent);
  const problems = [];
  const id = d.file.replace(/\W/g, '');
  if (!d.alt) problems.push('needs "alt": the one claim the panel makes, in a sentence.');
  const parts = [];
  let y = 18;
  if (d.title && width(d.title, 12, true) + 24 > BW) problems.push(`the title "${d.title}" is too long for the panel. Shorten it, or move part of it to the caption.`);
  if (d.title) {
    parts.push(`<rect x="${PAD}" y="${y}" width="${Math.min(BW, Math.ceil(width(d.title, 12, true)) + 24)}" height="22" rx="11" fill="#f4f4f5"/><text x="${PAD + 12}" y="${y + 15}" font-size="12" font-weight="600" fill="${C.text}">${esc(d.title)}</text>`);
    y += 36;
  }
  const boxes = d.items.filter((it) => it.box);
  d.items.forEach((it) => {
    if ('arrow' in it) {
      // A long label wraps beside a longer arrow. It never runs off the panel.
      const label = wrap(it.arrow, 11, false, W / 2 - PAD - 10);
      const extra = Math.max(0, label.length - 1) * 13;
      parts.push(`<path d="M${W / 2} ${y - 4} L${W / 2} ${y + 14 + extra}" stroke="${C.muted}" stroke-width="1.5" marker-end="url(#${id}-ah)"/>`);
      label.forEach((l, k) => parts.push(`<text x="${W / 2 + 10}" y="${y + 9 + k * 13}" font-size="11" fill="${C.muted}">${esc(l)}</text>`));
      y += 24 + extra;
      return;
    }
    if (it.heading) {
      const lines = wrap(it.heading, 11.5, true, BW);
      lines.forEach((l, k) => parts.push(`<text x="${PAD}" y="${y + 12 + k * 15}" font-size="11.5" font-weight="700" fill="${C.muted}">${esc(l)}</text>`));
      y += 22 + (lines.length - 1) * 15;
      return;
    }
    if (it.row) {
      const cells = it.row.map((c) => (typeof c === 'string' ? { box: c } : c));
      if (cells.length < 2 || cells.length > 4) problems.push(`a row holds two to four boxes; this one has ${cells.length}.`);
      if (it.proof && !PROOF[it.proof]) problems.push(`row "${cells[0].box}…": proof "${it.proof}" is not one of ${Object.keys(PROOF).join(', ')}.`);
      if (!it.proof) problems.push(`row "${cells[0].box}…": needs a proof (${Object.keys(PROOF).join(', ')}).`);
      const gap = 8, bw = (BW - gap * (cells.length - 1)) / cells.length, inner = bw - 20;
      const dashed = it.proof === 'unproven';
      if (DATED.includes(it.proof) && !it.date) problems.push(`row "${cells[0].box}…": proof "${it.proof}" needs its "date" ("date not recorded" when no source has one).`);
      for (const c of cells) { const w = tooWide(c.box, 12, true, inner) || (c.text && tooWide(c.text, 10.5, false, inner)); if (w) problems.push(`row box "${c.box}": "${w}" is wider than its box. Use fewer boxes in the row, or a shorter word.`); }
      const laid = cells.map((c) => ({ ...c, t: wrap(c.box, 12, true, inner), b: c.text ? wrap(c.text, 10.5, false, inner) : [] }));
      const h = Math.max(...laid.map((c) => 12 + 15 * c.t.length + 13 * c.b.length + 8));
      laid.forEach((c, i) => {
        const s = C[c.style || it.style || 'plain'] || C.plain;
        const x = PAD + i * (bw + gap);
        parts.push(`<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="8" fill="${s.fill}" stroke="${dashed ? C.muted : s.stroke}"${dashed ? ' stroke-dasharray="5 4"' : ''}/>`);
        let ty = y + 19;
        for (const t of c.t) { parts.push(`<text x="${x + 10}" y="${ty}" font-size="12" font-weight="600" fill="${s.title}">${esc(t)}</text>`); ty += 15; }
        for (const l of c.b) { parts.push(`<text x="${x + 10}" y="${ty}" font-size="10.5" fill="${s.body}">${esc(l)}</text>`); ty += 13; }
      });
      y += h;
      if (it.proof) {
        const tag = tagText(it);
        if (width(tag, 10.5, true) + 18 > BW) problems.push(`row "${cells[0].box}…": the proof tag "${tag}" is too long. Put the detail under the picture.`);
        const tw = Math.min(BW, Math.ceil(width(tag, 10.5, true)) + 18);
        parts.push(`<rect x="${PAD}" y="${y + 6}" width="${tw}" height="18" rx="9" fill="#ffffff" stroke="${dashed ? C.muted : C.line}"${dashed ? ' stroke-dasharray="3 3"' : ''}/><text x="${PAD + 9}" y="${y + 19}" font-size="10.5" font-weight="600" fill="${C.muted}">${esc(tag)}</text>`);
        y += 24;
      }
      y += 8;
      return;
    }
    if (!it.box) { problems.push(`an item is not a box, an arrow or a heading: ${JSON.stringify(it)}`); return; }
    const style = it.style || 'plain';
    if (!STYLES.includes(style)) problems.push(`box "${it.box}": style "${style}" is not one of ${STYLES.join(', ')}.`);
    const last = it === boxes[boxes.length - 1];
    if (it.proof && !PROOF[it.proof]) problems.push(`box "${it.box}": proof "${it.proof}" is not one of ${Object.keys(PROOF).join(', ')}.`);
    if (!it.proof && !last) problems.push(`box "${it.box}": needs a proof (${Object.keys(PROOF).join(', ')}). Only a panel's last box, its result, may go without.`);
    if (DATED.includes(it.proof) && !it.date) problems.push(`box "${it.box}": proof "${it.proof}" needs its "date" ("date not recorded" when no source has one).`);
    const wide = tooWide(it.box, 13, true, INNER) || (it.text && tooWide(it.text, 11.5, false, INNER));
    if (wide) problems.push(`box "${it.box}": "${wide}" is wider than the box.`);
    const s = C[style] || C.plain;
    const dashed = it.proof === 'unproven';
    const title = wrap(it.box, 13, true);
    const body = it.text ? wrap(it.text, 11.5, false) : [];
    const tag = it.proof ? tagText(it) : '';
    if (tag && width(tag, 10.5, true) + 18 > INNER) problems.push(`box "${it.box}": the proof tag "${tag}" is too long. Put the detail under the picture.`);
    const h = 14 + 17 * title.length + 15 * body.length + (tag ? 24 : 0) + 8;
    parts.push(`<rect x="${PAD}" y="${y}" width="${BW}" height="${h}" rx="8" fill="${s.fill}" stroke="${dashed ? C.muted : s.stroke}"${dashed ? ' stroke-dasharray="5 4"' : ''}/>`);
    let ty = y + 21;
    for (const t of title) { parts.push(`<text x="${PAD + 14}" y="${ty}" font-size="13" font-weight="600" fill="${s.title}">${esc(t)}</text>`); ty += 17; }
    ty -= 1;
    for (const l of body) { parts.push(`<text x="${PAD + 14}" y="${ty}" font-size="11.5" fill="${s.body}">${esc(l)}</text>`); ty += 15; }
    if (tag) {
      const tw = Math.min(INNER, Math.ceil(width(tag, 10.5, true)) + 18);
      parts.push(`<rect x="${PAD + 14}" y="${ty - 5}" width="${tw}" height="18" rx="9" fill="#ffffff" stroke="${dashed ? C.muted : C.line}"${dashed ? ' stroke-dasharray="3 3"' : ''}/><text x="${PAD + 23}" y="${ty + 8}" font-size="10.5" font-weight="600" fill="${C.muted}">${esc(tag)}</text>`);
    }
    y += h + 8;
  });
  const H = y + 10;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(d.alt || d.title || '')}" font-family="${esc(font)}" fill="none">
<defs><marker id="${id}-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.muted}"/></marker></defs>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="#ffffff" stroke="${C.line}"/>
${parts.join('\n')}
</svg>
`;
  return { svg, height: H, problems };
}

// A proof strip under a picture this tool didn't draw. Only the canvas grows; the drawing stays as it was.
export function stamp(svg, proofs, { font = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' } = {}) {
  const C = palette('#1466f8');
  const problems = [];
  let s = svg.replace(/\n?<g data-proof-strip[\s\S]*?<\/g><!-- \/proof strip -->/, '');
  let root = (s.match(/<svg\b[^>]*>/) || [])[0];
  if (!root) return { svg, problems: ['is not an SVG file.'] };
  const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];
  const was = attr(root, 'data-drawn');
  const [box, h0] = was ? was.split(';') : [attr(root, 'viewBox') || `0 0 ${parseFloat(attr(root, 'width'))} ${parseFloat(attr(root, 'height'))}`, attr(root, 'height') || ''];
  const [x, y, w, h] = box.trim().split(/[\s,]+/).map(Number);
  if (![x, y, w, h].every(Number.isFinite)) return { svg, problems: ['has no viewBox, and no width and height to make one from.'] };
  if (!(proofs || []).length) problems.push('needs "proofs": at least one { "proof", "date", "note" }.');
  const size = w > 640 ? 13 : 10.5, pad = w > 640 ? 20 : 12, lh = size * 1.4;
  let cx = x + pad, cy = y + h + 8, rowH = 0;
  const parts = [];
  for (const it of proofs || []) {
    if (!PROOF[it.proof]) problems.push(`proof "${it.proof}" is not one of ${Object.keys(PROOF).join(', ')}.`);
    if (DATED.includes(it.proof) && !it.date) problems.push(`proof "${it.proof}" needs its "date" ("date not recorded" when no source has one).`);
    const dashed = it.proof === 'unproven';
    const lines = wrap(`${tagText(it)}${it.note ? `: ${it.note}` : ''}`, size, true, w - pad * 2 - 20);
    const tw = Math.min(w - pad * 2, Math.max(...lines.map((l) => width(l, size, true))) + 20), th = lines.length * lh + 8;
    if (cx > x + pad && cx + tw > x + w - pad) { cx = x + pad; cy += rowH + 6; rowH = 0; }
    parts.push(`<rect x="${cx}" y="${cy}" width="${Math.ceil(tw)}" height="${Math.ceil(th)}" rx="${size}" fill="#ffffff" stroke="${dashed ? C.muted : '#d4d4d8'}"${dashed ? ' stroke-dasharray="4 3"' : ''}/>`);
    lines.forEach((l, k) => parts.push(`<text x="${cx + 10}" y="${(cy + 4 + size + k * lh).toFixed(1)}" font-size="${size}" font-weight="600" text-anchor="start" fill="${C.muted}">${esc(l)}</text>`));
    cx += tw + 8; rowH = Math.max(rowH, th);
  }
  const grown = Math.ceil(cy + rowH + 10 - y);
  const set = (tag, name, v) => (attr(tag, name) === undefined ? tag.replace(/^<svg/, `<svg ${name}="${v}"`) : tag.replace(new RegExp(`(\\s${name}=")[^"]*"`), `$1${v}"`));
  let next = set(set(root, 'viewBox', `${x} ${y} ${w} ${grown}`), 'data-drawn', `${box};${h0}`);
  // Keep the picture's scale: its height grows by the same share as its canvas. A percentage or a missing height is left alone.
  if (/^[\d.]+(px)?$/.test(h0)) next = set(next, 'height', `${+(parseFloat(h0) * grown / h).toFixed(2)}`);
  s = s.replace(root, () => next);
  const strip = `\n<g data-proof-strip="1" font-family="${esc(font)}"><rect x="${x}" y="${y + h}" width="${w}" height="${grown - h}" fill="#ffffff"/>${parts.join('')}</g><!-- /proof strip -->`;
  const end = s.lastIndexOf('</svg>');
  return { svg: s.slice(0, end) + strip + s.slice(end), problems, width: w, height: grown };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const args = process.argv.slice(2);
  const opts = {};
  let src;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--accent') opts.accent = args[++i];
    else if (args[i] === '--font') opts.font = args[++i];
    else src = args[i];
  }
  const specFile = src && path.join(src, 'diagrams.json');
  if (!src || !fs.existsSync(specFile)) {
    if (src) console.error(`fail  no diagrams.json in ${src}. Give the folder that holds the markdown pages; nothing was drawn.\n`);
    console.error('Usage: diagram.mjs <src-dir> [--accent "#hex"] [--font "family"]\n       <src-dir>/diagrams.json lists the diagrams. See the top of this file for its shape.');
    process.exit(2);
  }
  const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
  const use = { accent: opts.accent || spec.accent, font: opts.font || spec.font };
  for (const k of Object.keys(use)) if (!use[k]) delete use[k];
  let failed = 0;
  for (const d of spec.diagrams || []) {
    if (d.stamp) {
      const f = path.join(src, d.stamp);
      const out = fs.existsSync(f) ? stamp(fs.readFileSync(f, 'utf8'), d.proofs, use) : { problems: ['is not in this folder.'] };
      for (const p of out.problems) { console.error(`fail  ${d.stamp}: ${p}`); failed++; }
      if (!out.problems.length) { fs.writeFileSync(f, out.svg); console.log(`ok    ${d.stamp} ${out.width}x${out.height}, proof strip added`); }
      continue;
    }
    const { svg, height, problems } = draw(d, use);
    for (const p of problems) { console.error(`fail  ${d.file}: ${p}`); failed++; }
    if (!problems.length) { fs.writeFileSync(path.join(src, d.file), svg); console.log(`ok    ${d.file} ${W}x${height}`); }
  }
  if (failed) { console.error(`\n${failed} problem(s). Nothing was written for those diagrams.`); process.exit(1); }
}
