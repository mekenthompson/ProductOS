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
 *                   seen      Seen on a live screen      read off the running product; give "date"
 *                   built     Built in the working example
 *                   unproven  Not proven yet             drawn dashed, always
 *                   vision    No date, size or RFC yet   direction, not a commitment
 *            Every box needs a proof, except the last box of a panel when it states the result.
 *   row      Two to four small boxes side by side, for a fan-out or a fan-in: "row" lists them
 *            (a title, or { "box", "text", "style" }), and one "proof" covers the whole row.
 *   arrow    A downward arrow, with an optional label ("read by", "so").
 *   heading  A small heading that groups the boxes beneath it.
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
};
const STYLES = ['plain', 'problem', 'change', 'good', 'quiet'];
const W = 400, PAD = 20, BW = W - PAD * 2, INNER = BW - 28;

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
  if (d.title) {
    parts.push(`<rect x="${PAD}" y="${y}" width="${Math.min(BW, Math.ceil(width(d.title, 12, true)) + 24)}" height="22" rx="11" fill="#f4f4f5"/><text x="${PAD + 12}" y="${y + 15}" font-size="12" font-weight="600" fill="${C.text}">${esc(d.title)}</text>`);
    y += 36;
  }
  const boxes = d.items.filter((it) => it.box);
  d.items.forEach((it) => {
    if ('arrow' in it) {
      parts.push(`<path d="M${W / 2} ${y - 4} L${W / 2} ${y + 14}" stroke="${C.muted}" stroke-width="1.5" marker-end="url(#${id}-ah)"/>`);
      if (it.arrow) parts.push(`<text x="${W / 2 + 10}" y="${y + 9}" font-size="11" fill="${C.muted}">${esc(it.arrow)}</text>`);
      y += 24;
      return;
    }
    if (it.heading) {
      parts.push(`<text x="${PAD}" y="${y + 12}" font-size="11.5" font-weight="700" fill="${C.muted}">${esc(it.heading)}</text>`);
      y += 22;
      return;
    }
    if (it.row) {
      const cells = it.row.map((c) => (typeof c === 'string' ? { box: c } : c));
      if (cells.length < 2 || cells.length > 4) problems.push(`a row holds two to four boxes; this one has ${cells.length}.`);
      if (it.proof && !PROOF[it.proof]) problems.push(`row "${cells[0].box}…": proof "${it.proof}" is not one of ${Object.keys(PROOF).join(', ')}.`);
      if (!it.proof) problems.push(`row "${cells[0].box}…": needs a proof (${Object.keys(PROOF).join(', ')}).`);
      const gap = 8, bw = (BW - gap * (cells.length - 1)) / cells.length, inner = bw - 20;
      const dashed = it.proof === 'unproven';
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
        const tag = `${PROOF[it.proof] || it.proof}${it.proof === 'seen' && it.date ? `, ${it.date}` : ''}`;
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
    if (it.proof === 'seen' && !it.date) problems.push(`box "${it.box}": proof "seen" needs the "date" it was seen.`);
    const s = C[style] || C.plain;
    const dashed = it.proof === 'unproven';
    const title = wrap(it.box, 13, true);
    const body = it.text ? wrap(it.text, 11.5, false) : [];
    const tag = it.proof ? `${PROOF[it.proof] || it.proof}${it.proof === 'seen' && it.date ? `, ${it.date}` : ''}` : '';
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
    console.error('Usage: diagram.mjs <src-dir> [--accent "#hex"] [--font "family"]\n       <src-dir>/diagrams.json lists the diagrams. See the top of this file for its shape.');
    process.exit(2);
  }
  const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
  const use = { accent: opts.accent || spec.accent, font: opts.font || spec.font };
  for (const k of Object.keys(use)) if (!use[k]) delete use[k];
  let failed = 0;
  for (const d of spec.diagrams || []) {
    const { svg, height, problems } = draw(d, use);
    for (const p of problems) { console.error(`fail  ${d.file}: ${p}`); failed++; }
    if (!problems.length) { fs.writeFileSync(path.join(src, d.file), svg); console.log(`ok    ${d.file} ${W}x${height}`); }
  }
  if (failed) { console.error(`\n${failed} problem(s). Nothing was written for those diagrams.`); process.exit(1); }
}
