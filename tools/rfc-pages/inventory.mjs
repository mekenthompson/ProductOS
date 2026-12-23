#!/usr/bin/env node
/**
 * Rewriting an RFC that exists: what the old one carries, and what the new one hasn't accounted for.
 *
 *   node tools/rfc-pages/inventory.mjs <old-dir>             before you write: everything the old RFC carries
 *   node tools/rfc-pages/inventory.mjs <old-dir> <new-src>   after: what is neither carried over nor explained
 *
 * <old-dir> holds the old pages (.html or .md, folders included) with their pictures. It lists pictures (and drawings
 * inside the HTML), links that leave the RFC, table rows and columns, IDs, and dates and figures.
 *
 * With <new-src> each one is "carried" (found on a page), "explained" (named only on changelog.md) or listed. A picture
 * matches by name or by content, a drawing by its labels, a table row when most of the words in its first cell sit on one line.
 * It matches words, not meaning: a reworded row can be listed though it is there, and a listed item may be right to
 * drop. Go through the list, carry what readers used, and name the rest on the Changelog. No dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const [oldDir, newDir] = process.argv.slice(2);
if (!oldDir || !fs.existsSync(oldDir) || (newDir && !fs.existsSync(newDir))) {
  console.error('Usage: inventory.mjs <old-dir> [<new-src>]');
  process.exit(2);
}
const PIC = /\.(svg|png|jpe?g|gif|webp)$/i;
const walk = (dir) => fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(dir, f)).isFile());
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&rsquo;|&#39;|&apos;/g, "'").replace(/&middot;/g, '·').replace(/&amp;/g, '&');
const plain = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`\\]/g, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
const words = (s) => [...new Set((plain(s).toLowerCase().match(/[a-z]{4,}|\d[\d.,]*\d|\d/g) || []))];
const hash = (f) => createHash('sha1').update(fs.readFileSync(f)).digest('hex');
const labels = (svg) => [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map((m) => plain(m[1]).toLowerCase()).filter((t) => t.length > 2);

function read(dir) {
  const files = walk(dir);
  const out = { pictures: new Map(), drawings: [], links: new Map(), tables: [], ids: new Map(), figures: new Map(), files: files.filter((f) => PIC.test(f)) };
  const add = (map, key, page) => { if (!map.has(key)) map.set(key, new Set()); map.get(key).add(page); };
  for (const f of files.filter((x) => /\.(html?|md)$/i.test(x))) {
    const page = f.split(path.sep).join('/');
    let s = fs.readFileSync(path.join(dir, f), 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, '');
    for (const m of s.matchAll(/<svg\b[\s\S]*?<\/svg>/g)) { const l = labels(m[0]); if (l.length > 2) out.drawings.push({ name: (m[0].match(/aria-label="([^"]*)"/) || [])[1] || l.slice(0, 4).join(', '), labels: l, page }); }
    s = s.replace(/<svg\b[\s\S]*?<\/svg>/g, ' ');
    for (const m of s.matchAll(/<img\b[^>]*\bsrc="([^"]+)"|!\[[^\]]*\]\(([^)\s]+)/g)) { const src = decode(m[1] || m[2]); if (!src.startsWith('data:')) add(out.pictures, src.split(/[?#]/)[0], page); }
    for (const m of s.matchAll(/<a\b[^>]*\bhref="(https?:[^"]+)"|\]\((https?:[^)\s]+)/g)) add(out.links, decode(m[1] || m[2]).replace(/\/$/, ''), page);
    const tables = [];
    for (const t of s.matchAll(/<table\b[\s\S]*?<\/table>/gi)) tables.push([...t[0].matchAll(/<tr\b[\s\S]*?<\/tr>/gi)].map((r) => [...r[0].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => plain(c[1]))));
    for (const t of s.matchAll(/(?:^[ \t>]*\|.*\|[ \t]*\r?\n?){3,}/gm)) tables.push(t[0].trim().split(/\r?\n/).filter((r) => !/^[ \t>]*\|[\s:|-]+\|\s*$/.test(r)).map((r) => r.replace(/^[ \t>]*\||\|\s*$/g, '').split(/(?<!\\)\|/).map(plain)));
    for (const rows of tables) if (rows.length > 1) { out.tables.push({ page, head: rows[0], rows: rows.slice(1).filter((r) => r[0]) }); for (const r of rows.slice(1)) { const id = (r[0] || '').match(/^([A-Z]{1,2}\d{1,3}(?:\.\d+)?)\b/); if (id) add(out.ids, id[1], page); } }
    for (const m of plain(s).matchAll(/\b\d{1,2}\/\d{1,2}\/\d{4}\b|\b\d{4}-\d{2}-\d{2}\b|[$€£]\d[\d,.]*\d?[kKmM]?|\b\d{1,3}(?:,\d{3})+\b|\b\d+(?:\.\d+)?%/g)) add(out.figures, m[0].replace(/[.,]$/, ''), page);
  }
  // A picture on every page is the site's own (a logo), not the RFC's.
  const count = files.filter((x) => /\.(html?|md)$/i.test(x)).length;
  if (count > 2) for (const [p, at] of out.pictures) if (at.size === count) out.pictures.delete(p);
  return out;
}

const old = read(oldDir);
const where = (pages) => `(${[...pages].slice(0, 3).join(', ')}${pages.size > 3 ? '…' : ''})`;
const list = (title, items, show = 60) => { if (!items.length) return; console.log(`\n${title}`); for (const i of items.slice(0, show)) console.log(`  ${i}`); if (items.length > show) console.log(`  … and ${items.length - show} more`); };

// Copies of one picture, and pictures no old page shows, are worth knowing before anyone carries them over.
const byHash = new Map();
for (const f of old.files) { const h = hash(path.join(oldDir, f)); byHash.set(h, [...(byHash.get(h) || []), f]); }
const twins = [...byHash.values()].filter((v) => v.length > 1);
const shownNames = [...old.pictures.keys()].map((p) => path.posix.basename(p));
const unshown = old.files.filter((f) => !shownNames.includes(path.basename(f)));
const rowsIn = (r) => r.tables.reduce((n, t) => n + t.rows.length, 0);
console.log(`old RFC: ${old.pictures.size} picture(s), ${old.drawings.length} drawing(s) inside the pages, ${old.links.size} link(s) out, ${old.tables.length} table(s) with ${rowsIn(old)} rows, ${old.ids.size} ID(s), ${old.figures.size} date(s) and figure(s)`);
if (twins.length) list('The same picture under two names:', twins.map((v) => v.join(' = ')));
const absent = shownNames.filter((n) => !old.files.some((f) => path.basename(f) === n));
if (absent.length) console.log(`\n${absent.length} picture(s) the old pages show aren't in ${oldDir}, so they can only be matched by name. Save them beside the pages to match by content too.`);
if (unshown.length) list('Picture files no old page shows:', unshown);

if (!newDir) {
  list('Pictures:', [...old.pictures].map(([p, at]) => `${p} ${where(at)}`), 200);
  list('Drawings inside the pages:', old.drawings.map((d) => `${d.name.slice(0, 90)} (${d.page})`), 200);
  list('Links out:', [...old.links].map(([l, at]) => `${l} ${where(at)}`), 200);
  list('Tables:', old.tables.map((t) => `${t.page}: ${t.head.join(' | ').slice(0, 90)} (${t.rows.length} rows)`), 200);
  list('IDs:', [[...old.ids.keys()].join(', ')]);
  process.exit(0);
}

const pages = walk(newDir).filter((f) => f.endsWith('.md'));
const body = (f) => fs.readFileSync(path.join(newDir, f), 'utf8');
const isLog = (f) => path.basename(f) === 'changelog.md';
const text = { page: pages.filter((f) => !isLog(f)).map(body).join('\n'), log: pages.filter(isLog).map(body).join('\n') };
const flat = { page: plain(text.page), log: plain(text.log) };
const lines = { page: text.page.split(/\r?\n/).map((l) => new Set(words(l))), log: text.log.split(/\r?\n/).map((l) => new Set(words(l))) };
const newPics = walk(newDir).filter((f) => PIC.test(f));
const newHash = new Map(newPics.map((f) => [hash(path.join(newDir, f)), path.basename(f)]));
const newLabels = newPics.filter((f) => f.endsWith('.svg')).map((f) => new Set(labels(fs.readFileSync(path.join(newDir, f), 'utf8'))));
const oldFile = new Map(old.files.map((f) => [path.basename(f), path.join(oldDir, f)]));
const drawnAgain = (l) => newLabels.some((n) => l.filter((x) => n.has(x)).length >= l.length * 0.6);

function sort(title, entries, find) {
  const n = { carried: 0, explained: 0 };
  const left = [];
  for (const e of entries) { const r = find(e); if (r) n[r]++; else left.push(e); }
  console.log(`${title}: ${n.carried} carried, ${n.explained} explained on the Changelog, ${left.length} to account for`);
  return left;
}
const inText = (x) => (text.page.includes(x) ? 'carried' : text.log.includes(x) ? 'explained' : '');
const inWords = (x) => { const re = new RegExp(`(?<![\\w,.])${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w]|[.,]\\d)`); return re.test(flat.page) ? 'carried' : re.test(flat.log) ? 'explained' : ''; };
const inLine = (w, need = 0.7) => { const hit = (ls) => ls.some((l) => w.filter((x) => l.has(x)).length >= w.length * need); return !w.length || hit(lines.page) ? 'carried' : hit(lines.log) ? 'explained' : ''; };

console.log('');
const pics = sort('Pictures', [...old.pictures], ([p]) => {
  const base = path.posix.basename(p), f = oldFile.get(base);
  const twin = f && newHash.get(hash(f));
  if (twin && text.page.includes(twin)) return 'carried';
  if (f && f.endsWith('.svg')) { const l = labels(fs.readFileSync(f, 'utf8')); if (l.length > 2 && drawnAgain(l)) return 'carried'; }
  return inText(base);
});
const drawn = sort('Drawings', old.drawings, (d) => (drawnAgain(d.labels) ? 'carried' : ''));
const links = sort('Links out', [...old.links], ([l]) => inText(l));
const ids = sort('IDs', [...old.ids], ([i]) => inWords(i));
const rows = sort('Table rows', old.tables.flatMap((t) => t.rows.map((r) => ({ t, r }))), ({ r }) => inLine(words(r[0]).length > 1 ? words(r[0]) : words(r.slice(0, 2).join(' '))));
const heads = new Set(read(newDir).tables.flatMap((t) => t.head.map((h) => h.toLowerCase())));
const cols = sort('Table columns', old.tables.flatMap((t) => t.head.filter((h) => h).map((h) => ({ t, h }))), ({ h }) => ([...heads].some((x) => x === h.toLowerCase() || (words(h).length && words(h).every((w) => x.includes(w)))) ? 'carried' : ''));
const figs = sort('Dates and figures', [...old.figures], ([f]) => inWords(f));

list('Pictures to account for:', pics.map(([p, at]) => `${p} ${where(at)}`));
list('Drawings to account for:', drawn.map((d) => `${d.name.slice(0, 90)} (${d.page})`));
list('Links to account for:', links.map(([l, at]) => `${l} ${where(at)}${flat.page.includes(l.split('/').pop()) ? ' named on a page, not linked' : ''}`));
list('IDs to account for (a renamed ID needs its old name on the Changelog):', ids.length ? [ids.map(([i]) => i).join(', ')] : []);
const byTable = new Map();
for (const { t, r } of rows) byTable.set(t, [...(byTable.get(t) || []), r[0].slice(0, 50)]);
list('Table rows to account for:', [...byTable].map(([t, r]) => `${t.page}, "${t.head.filter(Boolean).slice(0, 3).join(' | ')}": ${r.length} of ${t.rows.length}: ${r.slice(0, 5).join('; ')}${r.length > 5 ? '; …' : ''}`));
const byHead = new Map();
for (const { t, h } of cols) byHead.set(h, [...(byHead.get(h) || []), t.page]);
list('Table columns with no match:', [...byHead].map(([h, at]) => `${h} ${where(new Set(at))}`));
list('Dates and figures to account for:', figs.length ? [figs.map(([f]) => f).join(', ')] : []);
