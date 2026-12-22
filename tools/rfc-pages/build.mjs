#!/usr/bin/env node
/**
 * RFC page set: markdown for agents, HTML for humans.
 *
 * Renders a folder of RFC pages written in markdown (index.md, customers.md, mvp.md,
 * design.md, screens.md, plan.md, decisions.md, evidence.md, changelog.md) into a linked,
 * styled HTML page set people can review, and checks the markdown against the
 * page-set rules. No dependencies: Node 18 or later.
 *
 *   node tools/rfc-pages/build.mjs <src-dir> <out-dir> [options]
 *   node tools/rfc-pages/build.mjs --check <src-dir>
 *
 * Options:
 *   --theme <file.css>      Extra CSS appended after the base styles (your brand).
 *   --outside-base <url>    Rewrite relative links that leave <src-dir> to this base URL,
 *                           resolved against --repo-root (default: the current directory).
 *   --routes                With --outside-base, link to extensionless routes
 *                           (guide.md -> guide/, README.md -> folder/), as docs sites serve them.
 *   --served-at <route>     Where the output is served on a docs site that routes repo files
 *                           (e.g. examples/tempo/rfc/). Links that leave <src-dir> become relative
 *                           routes, so they work under any base path. Implies --routes.
 *   --check                 Check only; exit 1 if any rule fails. The build also runs the check
 *                           and stops on failures unless --no-check is given.
 *
 * Conventions on top of plain markdown (all still read as plain markdown):
 *   - Frontmatter on index.md carries the RFC Status fields: title, headline, status, owner,
 *     approver, approval_date, advances, serves, serves_link, tracker, tracker_link, footer.
 *     Other pages need only `title`.
 *   - A table whose first header cell is "Tile" renders as summary tiles (Tile | Answer | Detail).
 *   - A table whose first header cell is "Timeline" renders as a timeline: cells reading
 *     exactly "build", "preview" or "live" become coloured bars, "wait" a dashed one for time
 *     spent waiting on someone outside the team, and "gate" a solid one for the decision that
 *     releases the next phase.
 *   - A table whose first header cell is "Flow" (Flow | Today | After) renders as the user flow,
 *     today and after, side by side: one step per row, steps that change are highlighted. A last
 *     row labelled "Result" becomes each side's outcome line.
 *   - A table whose first header cell is "Stat" (Stat | Meaning) renders as number cards.
 *   - A table whose first header cell is "Role" (Role | Confirm | Where) renders as cards, one
 *     per role, saying what that reader confirms and where.
 *   - "## Beyond this RFC" on the Overview marks where the RFC stops: a table whose first header cell is
 *     "Beyond this RFC", with what this RFC leaves ready, where each item lives and what would start it.
 *   - A table whose first header cell is "Stop after" is the stop-points table: one row per phase,
 *     with its build time and what stays manual or unsolved if we stop there.
 *   - A table whose first header cell is "Phase" and that has a "Needs first" column renders as
 *     cards, one per phase (Phase | Build time | Delivers | Done when | Needs first | If we pause here).
 *   - Every page ends with where you are, the previous and next page (with what the next page
 *     answers) and all pages. rfc-nav2.
 *   - A status in square brackets at the start of a heading or table cell renders as a badge:
 *     [live] [in testing] [built, off] [working example] [mock-up] [proposed]
 *     [decided] [open] [waiting] [one-way] [two-way].
 *   - GitHub callouts: > [!NOTE], > [!TIP], > [!IMPORTANT], > [!WARNING], > [!CAUTION].
 *   - > [!SUMMARY] opens every page: the "On this page" box (what it answers, who reads it, key points).
 *   - > [!DETAIL] Title folds detail into a collapsible block, closed by default.
 *   - Images on consecutive lines sit side by side (a diagram's Today and After), stacking on phones.
 *   - An image on its own line becomes a figure; its title becomes the caption:
 *     ![Alt text](screen.png "Caption")
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// The page-set contract: page order, labels and the headings each page needs.
// ---------------------------------------------------------------------------
export const PAGES = [
  { file: 'index', label: 'Overview', required: true, headings: [
    'The problem', 'The job', 'The MVP', 'After the MVP', 'What we need', 'Go deeper'] },
  { file: 'customers', label: 'Customers', required: true, headings: [
    'The problem in one real example', 'Who asked, and how strongly', "How many, and what's at stake",
    'What customers need', 'Asked for, but not in this work'] },
  { file: 'mvp', label: 'MVP', required: false, headings: ['What they need', 'The minimum', 'What it leaves out'] },
  { file: 'design', label: 'Design', required: true, headings: [
    'How it works, today and proposed', 'Decisions to challenge', 'How it fails for the user', 'Lines we hold',
    'Risks', 'Spec', "What we deliberately don't build"] },
  { file: 'screens', label: 'UI/UX', required: false, headings: ['How to read these screens'] },
  { file: 'plan', label: 'Plan', required: true, headings: [
    'Phases and dates', 'Phases on their own', 'Acceptance criteria', 'What customers see', 'The working example', 'What could move the dates'] },
  { file: 'decisions', label: 'Decisions', required: true, headings: [
    'Decision log', 'Success measures', "Who's told what, and when"] },
  { file: 'evidence', label: 'Evidence', required: true, headings: [
    'Key numbers', 'Assumptions and gaps', 'Sources', 'Related'] },
  { file: 'changelog', label: 'Changelog', required: false, headings: ['Versions', 'Where the detail lives'] },
];
const STATUS_FIELDS = ['status', 'owner', 'approver', 'advances', 'serves', 'tracker'];
const BADGES = {
  'live': 'live', 'in testing': 'test', 'built, off': 'off', 'working example': 'example',
  'mock-up': 'mock', 'proposed': 'proposed', 'decided': 'live', 'open': 'open', 'waiting': 'off',
  'one-way': 'oneway', 'two-way': 'twoway', 'not proven': 'unproven',
};
// A cell or owner that says nobody has been named yet.
// A path for a message: relative when it sits under the current folder, whole when it doesn't.
const shown = (abs) => { const r = path.relative(process.cwd(), abs) || '.'; return r.startsWith('..') ? abs : r; };
const UNSET = /^(not set|not named|not dated|unknown|tbc|tbd|none)\b|^[?–—-]?$/i;
const AC_COLUMNS = ['#', 'who', 'does this', 'sees this', 'where to look', 'ships'];
const FAILURE_TYPES = ['hard', 'soft', 'silent', 'adoption'];

// ---------------------------------------------------------------------------
// Frontmatter: a small YAML subset (key: value, quoted or bare strings).
// ---------------------------------------------------------------------------
const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    data[kv[1]] = v;
  }
  return { data, body: text.slice(m[0].length) };
}

// ---------------------------------------------------------------------------
// Markdown subset -> HTML. Headings, paragraphs, nested lists, tables, quotes and
// callouts, fenced code, images, links, bold, italic, inline code, hr.
// ---------------------------------------------------------------------------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

function makeRenderer(ctx) {
  // A diagram too wide to read on a phone can have a phone drawing beside it: "name.phone.svg" next
  // to "name.svg". The page then serves the phone drawing under 640px, so nothing scrolls sideways.
  function phoneOf(src) {
    if (/^(https?:|\/)/.test(src) || !/\.svg$/i.test(src)) return null;
    const alt = src.replace(/\.svg$/i, '.phone.svg');
    return fs.existsSync(path.resolve(ctx.srcDir, alt)) ? alt : null;
  }
  function picture(src, alt) {
    const img = `<img src="${link(src)}" alt="${alt}">`;
    const phone = phoneOf(src);
    return phone ? `<picture><source media="(max-width: 640px)" srcset="${link(phone)}">${img}</picture>` : img;
  }
  function link(href) {
    if (/^(https?:|mailto:|#|\/)/.test(href)) return href;
    const [p, hash = ''] = href.split('#');
    const h = hash ? `#${hash}` : '';
    const abs = path.resolve(ctx.srcDir, p);
    const inside = abs.startsWith(path.resolve(ctx.srcDir) + path.sep);
    if (inside) return p.replace(/\.md$/, '.html') + h;
    if (!ctx.outsideBase && !ctx.servedAt) return href;
    let rel = path.relative(ctx.repoRoot, abs).split(path.sep).join('/');
    if (ctx.routes || ctx.servedAt) rel = rel.replace(/(^|\/)(README|index)\.mdx?$/, '$1').replace(/\.mdx?$/, '/');
    if (ctx.servedAt) return (path.posix.relative(ctx.servedAt.replace(/\/$/, ''), rel.replace(/\/$/, '')) || '.') + (rel.endsWith('/') ? '/' : '') + h;
    return ctx.outsideBase.replace(/\/$/, '') + '/' + rel + h;
  }

  function inline(raw) {
    const codes = [];
    let s = raw.replace(/`([^`]+)`/g, (_, c) => { codes.push(`<code>${esc(c)}</code>`); return `\u0000${codes.length - 1}\u0000`; });
    s = esc(s).replace(/&lt;br\s*\/?&gt;/g, '<br>');
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, alt, src) => picture(src, alt));
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `<a href="${link(h.replace(/&amp;/g, '&'))}">${t}</a>`);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^\w*])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^\w])_([^_\s][^_]*?)_(?!\w)/g, '$1<em>$2</em>');
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[+i]);
  }

  function badge(text) {
    const m = text.match(/^\s*\[([^\]]+)\]\s*(?!\()/);
    if (!m || !BADGES[m[1].toLowerCase()]) return inline(text);
    return `<span class="badge b-${BADGES[m[1].toLowerCase()]}">${esc(m[1])}</span> ${inline(text.slice(m[0].length))}`;
  }

  const splitRow = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));

  function table(rows) {
    const head = splitRow(rows[0]);
    const body = rows.slice(2).map(splitRow);
    const kind = head[0].toLowerCase();
    if (kind === 'tile') {
      return `<div class="tiles">${body.map((r) => `<div class="tile"><div class="tile-label">${inline(r[0] || '')}</div><div class="tile-answer">${inline(r[1] || '')}</div><div class="tile-detail">${inline(r[2] || '')}</div></div>`).join('')}</div>`;
    }
    if (kind === 'flow') {
      const steps = body.filter((r) => !/^result$/i.test(r[0] || ''));
      const result = body.find((r) => /^result$/i.test(r[0] || ''));
      const side = (col, cls) => {
        const cards = steps.map((r) => {
          const changed = (r[1] || '') !== (r[2] || '');
          return `<div class="flow-step${changed ? ` ${cls}` : ''}"><b>${inline(r[0] || '')}</b>${inline(r[col] || '')}</div>`;
        }).join('<div class="flow-arrow" aria-hidden="true">↓</div>');
        return `<div class="flow-col flow-${cls}"><h3>${inline(head[col] || '')}</h3>${cards}${result ? `<p class="flow-result">${inline(result[col] || '')}</p>` : ''}</div>`;
      };
      return `<div class="flow">${side(1, 'today')}${side(2, 'after')}</div>`;
    }
    if (kind === 'stat') {
      return `<div class="stats">${body.map((r) => `<div class="stat"><span>${inline(r[0] || '')}</span>${inline(r[1] || '')}</div>`).join('')}</div>`;
    }
    if (kind === 'role') {
      return `<div class="roles">${body.map((r) => `<div class="role"><div class="role-name">${inline(r[0] || '')}</div><div class="role-confirm">${inline(r[1] || '')}</div><div class="role-where">${inline(r[2] || '')}</div></div>`).join('')}</div>`;
    }
    if (kind === 'phase' && head.some((c) => /needs first/i.test(c))) {
      // Phases on their own: one card per phase, each a delivery we could stop after.
      return `<div class="phases">${body.map((r) => `<div class="phase"><h4>${inline(r[0] || '')}</h4>${head.slice(1).map((h, k) => `<p><b>${inline(h)}</b>${inline(r[k + 1] || '')}</p>`).join('')}</div>`).join('')}</div>`;
    }
    const stops = kind === 'stop after';
    const timeline = kind === 'timeline';
    const th = head.map((c) => `<th>${inline(c)}</th>`).join('');
    // Each cell carries its column name, so a phone can stack a row as a card instead of scrolling sideways.
    const label = head.map((c, i) => (i && c ? ` data-label="${esc(c.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, ''))}"` : ''));
    const tr = body.map((r) => `<tr>${head.map((_, i) => {
      const c = r[i] ?? '';
      const bar = timeline && /^(build|preview|live|wait|gate)$/i.test(c);
      return bar ? `<td class="bar bar-${c.toLowerCase()}"${label[i]}><span>${esc(c)}</span></td>` : `<td${label[i]}>${badge(c)}</td>`;
    }).join('')}</tr>`).join('');
    const thead = head.every((c) => !c) ? '' : `<thead><tr>${th}</tr></thead>`;
    return `<div class="table-wrap"><table class="${timeline ? 'timeline' : stops ? 'stops' : kind === 'beyond this rfc' ? 'beyond' : ''}">${thead}<tbody>${tr}</tbody></table></div>`;
  }

  function list(lines) {
    // lines: [{indent, ordered, text}] -> nested html
    let i = 0;
    function walk(level) {
      const ordered = lines[i].ordered;
      let html = ordered ? '<ol>' : '<ul>';
      while (i < lines.length && lines[i].indent >= level) {
        if (lines[i].indent > level) { html = html.replace(/<\/li>$/, '') + walk(lines[i].indent) + '</li>'; continue; }
        let t = lines[i].text;
        const task = t.match(/^\[( |x|X)\]\s+/);
        if (task) t = `<input type="checkbox" disabled${task[1] !== ' ' ? ' checked' : ''}> ` + inline(t.slice(task[0].length));
        else t = inline(t);
        html += `<li>${t}</li>`;
        i++;
      }
      return html + (ordered ? '</ol>' : '</ul>');
    }
    return walk(lines[0].indent);
  }

  function blocks(md) {
    const L = md.split(/\r?\n/);
    const out = [];
    const toc = [];
    let i = 0;
    const isTableSep = (s) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(s || '');
    const listRe = /^(\s*)([-*]|\d+[.)])\s+(.*)$/;
    while (i < L.length) {
      const line = L[i];
      if (!line.trim()) { i++; continue; }
      const fence = line.match(/^```(\w*)/);
      if (fence) {
        const buf = []; i++;
        while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]);
        i++;
        out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
        continue;
      }
      const h = line.match(/^(#{1,6})\s+(.*?)\s*#*$/);
      if (h) {
        const level = h[1].length;
        const html = badge(h[2]);
        const id = slug(h[2].replace(/^\[[^\]]+\]\s*/, ''));
        if (level === 2) toc.push({ id, text: h[2].replace(/^\[[^\]]+\]\s*/, '') });
        out.push(`<h${level} id="${id}">${html}</h${level}>`);
        i++; continue;
      }
      if (/^(-{3,}|\*{3,})\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
      if (/^\s*\|/.test(line) && isTableSep(L[i + 1])) {
        const rows = [];
        while (i < L.length && /^\s*\|/.test(L[i])) rows.push(L[i++]);
        out.push(table(rows));
        continue;
      }
      if (/^\s*>/.test(line)) {
        const buf = [];
        while (i < L.length && /^\s*>/.test(L[i])) buf.push(L[i++].replace(/^\s*>\s?/, ''));
        const call = buf[0].match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|SUMMARY|DETAIL)\]\s*(.*)$/i);
        if (call && /summary/i.test(call[1])) {
          // Each line before the key points is its own paragraph ("This page answers", "Read this if").
          const lines = [call[2], ...buf.slice(1)].filter((l, k) => k > 0 || l.trim());
          const sep = lines.flatMap((l, k) => (k && l.trim() && !/^\s*[-*]\s/.test(l) && lines[k - 1].trim() && !/^\s*[-*]\s/.test(lines[k - 1]) ? ['', l] : [l]));
          out.push(`<aside class="page-summary"><div class="ps-label">On this page</div>${blocks(sep.join('\n')).html}</aside>`);
        } else if (call && /detail/i.test(call[1])) {
          out.push(`<details class="detail"><summary>${inline(call[2] || 'Detail')}</summary><div class="detail-body">${blocks(buf.slice(1).join('\n')).html}</div></details>`);
        } else if (call) {
          const rest = [call[2], ...buf.slice(1)].join('\n');
          out.push(`<aside class="callout c-${call[1].toLowerCase()}"><div class="callout-title">${call[1][0]}${call[1].slice(1).toLowerCase()}</div>${blocks(rest).html}</aside>`);
        } else out.push(`<blockquote>${blocks(buf.join('\n')).html}</blockquote>`);
        continue;
      }
      if (listRe.test(line)) {
        const items = [];
        while (i < L.length) {
          const m = L[i].match(listRe);
          if (m) { items.push({ indent: m[1].length, ordered: /\d/.test(m[2]), text: m[3] }); i++; continue; }
          if (L[i].trim() && /^\s{2,}/.test(L[i]) && items.length) { items[items.length - 1].text += ' ' + L[i].trim(); i++; continue; }
          break;
        }
        out.push(list(items));
        continue;
      }
      const imgRe = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/;
      const img = line.match(imgRe);
      if (img) {
        // Images on consecutive lines sit side by side (a diagram's Today and After), stacking on phones.
        const figs = [];
        while (i < L.length && imgRe.test(L[i])) {
          const m = L[i++].match(imgRe);
          figs.push(`<figure${phoneOf(m[2]) ? ' class="has-phone"' : ''}>${picture(m[2], esc(m[1]))}${m[3] ? `<figcaption>${inline(m[3])}</figcaption>` : ''}</figure>`);
        }
        out.push(figs.length > 1 ? `<div class="fig-row">${figs.join('')}</div>` : figs[0]);
        continue;
      }
      const buf = [];
      while (i < L.length && L[i].trim() && !/^(#{1,6}\s|```|\s*>|\s*\|)/.test(L[i]) && !listRe.test(L[i])) buf.push(L[i++].trim());
      out.push(`<p>${inline(buf.join(' '))}</p>`);
    }
    return { html: out.join('\n'), toc };
  }

  return { blocks, link };
}

// ---------------------------------------------------------------------------
// Checks: the page-set rules, mechanically. Judgement stays with the reviewer.
// ---------------------------------------------------------------------------
// A page with its Detail blocks closed. Line by line: a regex with the m flag stops at the first line end.
function withoutDetail(body) {
  const out = [];
  let inDetail = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^>\s*\[!DETAIL\]/.test(line)) { inDetail = true; continue; }
    if (inDetail && /^>/.test(line)) continue;
    inDetail = false;
    out.push(line);
  }
  return out.join('\n');
}

// Words a reader sees before opening anything: tables counted, Detail blocks closed, link targets and table rules left out.
function surfaceWords(body) {
  return withoutDetail(body)
    .replace(/!\[[^\]]*\]\([^)"]*(?:"([^"]*)")?\)/g, '$1').replace(/\]\([^)]*\)/g, ']')
    .replace(/^\|[\s:|-]+\|\s*$/gm, '').replace(/[|>#*`\[\]]/g, ' ')
    .split(/\s+/).filter(Boolean).length;
}

// The anchors a page offers: one per heading, built as the renderer builds them (status badge left out).
function anchorsIn(body) {
  const ids = new Set();
  for (const m of body.matchAll(/^(?:>[ \t]?)*#{1,6}[ \t]+(.*?)[ \t]*#*$/gm)) ids.add(slug(m[1].replace(/^\[[^\]]+\]\s*/, '')));
  return ids;
}

// A page with one "## Name" section taken out.
function dropSection(body, name) {
  const parts = body.split(new RegExp(`^## ${name}\\s*$`, 'm'));
  if (parts.length < 2) return body;
  const rest = parts[1].split(/^## /m);
  return parts[0] + (rest.length > 1 ? `## ${rest.slice(1).join('## ')}` : '');
}

// IDs a set gives its rows (D4, A12, S7, W2): defined where a table row starts with one, cited anywhere else.
const ID = /\b([A-Z]{1,2})(\d{1,3})\b/g;
const prose = (body) => body.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ').replace(/\]\([^)]*\)/g, ']');

function tablesIn(body) {
  const L = body.split(/\r?\n/);
  const res = [];
  for (let i = 0; i < L.length; i++) {
    if (/^\s*\|/.test(L[i]) && /^\s*\|?\s*:?-{3,}/.test(L[i + 1] || '')) {
      const rows = [];
      while (i < L.length && /^\s*\|/.test(L[i])) rows.push(L[i++].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
      res.push({ head: rows[0].map((c) => c.toLowerCase()), body: rows.slice(2) });
    }
  }
  return res;
}

export function check(srcDir) {
  const errors = [];
  const warn = [];
  const info = [];
  const files = new Set(fs.readdirSync(srcDir));
  const anchors = {};
  for (const f of files) if (f.endsWith('.md')) anchors[f] = anchorsIn(stripComments(parseFrontmatter(fs.readFileSync(path.join(srcDir, f), 'utf8')).body));
  const surface = [];
  const defined = new Set();
  const cited = {};
  const said = {};
  let openRows = null;
  let acRows = null;
  let outside = 0;
  for (const p of PAGES) {
    if (!files.has(`${p.file}.md`)) {
      if (p.required) errors.push(`${p.file}.md is missing (the ${p.label} page).`);
      else if (p.file === 'changelog') warn.push('changelog.md is missing. Add it before the second shared version, so returning readers can see what changed.');
      continue;
    }
    const text = fs.readFileSync(path.join(srcDir, `${p.file}.md`), 'utf8');
    const parsed = parseFrontmatter(text);
    const data = parsed.data;
    const body = stripComments(parsed.body);
    if (!data.title) errors.push(`${p.file}.md: frontmatter needs a title.`);
    const h2 = [...body.matchAll(/^##\s+(.*?)\s*$/gm)].map((m) => m[1].replace(/^\[[^\]]+\]\s*/, '').toLowerCase());
    for (const need of p.headings) if (!h2.includes(need.toLowerCase())) errors.push(`${p.file}.md: missing the "## ${need}" section.`);
    if (/\{\{[^}]*\}\}/.test(body)) errors.push(`${p.file}.md: a {{placeholder}} is still unfilled.`);
    for (const m of body.matchAll(/\]\(([^)\s]+)/g)) {
      const [href, hash] = m[1].split('#');
      if (/^(https?:|mailto:|\/)/.test(href)) { if (/^https?:/.test(href)) outside++; continue; }
      if (href && !fs.existsSync(path.resolve(srcDir, href))) { errors.push(`${p.file}.md: link target not found: ${m[1]}`); continue; }
      // A link to a section must land on a heading. Anchors are the heading in lower case with hyphens, without its status badge.
      const target = href || `${p.file}.md`;
      if (hash && anchors[target] && !anchors[target].has(hash)) errors.push(`${p.file}.md: link anchor not found: ${m[1]}. Anchors come from headings: lower case, hyphens, no punctuation, no status badge ("## [open] Decision log" is #decision-log).`);
    }
    const tables = tablesIn(body);
    const allTables = tablesIn(body.replace(/^>[ \t]?/gm, ''));
    // IDs: a row that starts with one defines it; any other mention cites it. Checked across the set below.
    for (const t of allTables) for (const r of t.body) { const m = (r[0] || '').replace(/[*_]/g, '').match(/^([A-Z]{1,2}\d{1,3})$/); if (m) defined.add(m[1]); }
    cited[p.file] = new Set([...prose(body).matchAll(ID)].map((m) => m[0]));
    // A label in square brackets only renders as a badge when the renderer knows it. Anything else prints as typed.
    const labels = new Set();
    const label = (text) => { const m = (text || '').match(/^\s*\[([^\]!][^\]]*)\]\s*(?![(\[:])/); if (m && !/^[ xX]$/.test(m[1]) && !BADGES[m[1].toLowerCase()]) labels.add(m[1]); };
    for (const t of allTables) for (const r of t.body) r.forEach(label);
    for (const m of body.matchAll(/^(?:>[ \t]?)*#{2,4}[ \t]+(.*)$/gm)) label(m[1]);
    if (labels.size) warn.push(`${p.file}.md: ${[...labels].map((l) => `[${l}]`).join(', ')} will print as typed: it isn't one of the labels the renderer knows (${Object.keys(BADGES).map((b) => `[${b}]`).join(', ')}). Use one of those, or plain words.`);
    // An open decision with no owner can't close. Say so once, with the count.
    const ownerless = [];
    for (const t of allTables) {
      const o = t.head.findIndex((c) => c === 'owner');
      if (o < 0) continue;
      for (const r of t.body) {
        const first = (r[0] || '').replace(/[*_`]/g, '').replace(/\[[^\]]*\]\s*/, '').trim();
        // The row that asks who the owners are can't have one yet: it is the fix, not the gap.
        if (/\b(owners?|owns|approvers?|approves|deciders?|decides)\b/i.test(r.filter((_, i) => i !== o).join(' ')) && /\b(name|who|needs?|missing|not set)\b/i.test(r.join(' '))) continue;
        if (UNSET.test((r[o] || '').replace(/[*_]/g, '').trim())) ownerless.push(first.split(/\s+/).slice(0, 4).join(' ') || '(blank)');
      }
    }
    if (ownerless.length) warn.push(`${p.file}.md: ${ownerless.length} row(s) have no owner: ${ownerless.slice(0, 8).join('; ')}${ownerless.length > 8 ? `; and ${ownerless.length - 8} more` : ''}. A decision with no owner can't close. Name a role where a source gives one; where none does, leave "not set" and ask for owners in one "What we need" row. Never guess a role to clear this.`);
    // Counts a reader will check: open decisions and acceptance tests, said in prose against the rows.
    said[p.file] = prose(body);
    if (p.file === 'decisions') openRows = allTables.reduce((n, t) => n + t.body.filter((r) => r.some((c) => /^\s*\[open\]/i.test(c || ''))).length, 0);
    // A timeline wider than the page scrolls sideways on a desktop.
    for (const t of allTables) if (t.head[0] === 'timeline' && t.head.length > 8) warn.push(`${p.file}.md: the timeline has ${t.head.length - 1} time columns; more than seven scrolls sideways on a desktop. Group weeks ("Weeks 5 to 8") until it fits.`);
    // Every page opens with its summary: "This page answers", "Read this if", then 3-5 key points.
    const firstBlock = body.replace(/^#\s.*$/m, '').trim();
    if (!/^>\s*\[!SUMMARY\]/i.test(firstBlock)) errors.push(`${p.file}.md: open the page with a "> [!SUMMARY]" box: what the page answers, who should read it, and 3-5 key points.`);
    else {
      const box = firstBlock.split(/\n(?!>)/)[0];
      if (!/this page answers/i.test(box)) errors.push(`${p.file}.md: the summary box needs a "This page answers:" line.`);
      const points = (box.match(/^>\s*[-*]\s/gm) || []).length;
      if (points < 3 || points > 5) warn.push(`${p.file}.md: the summary box has ${points} key points; aim for 3 to 5, each linking to its section.`);
    }
    // Every section opens with a lede: a sentence before any table, list or detail.
    for (const m of body.matchAll(/^##\s+(.+)\n+(.*)$/gm)) {
      if (/^(\||>\s*\[!DETAIL|[-*]\s|\d+\.\s|!\[)/.test(m[2])) warn.push(`${p.file}.md: "## ${m[1]}" starts with a table or list; open with a one-line lede saying what it shows.`);
    }
    // One measure of length on every page: the words a reader sees before opening anything, tables counted.
    // The Overview's "Go deeper" table is the page map, the same on every RFC, so it isn't counted.
    const n = surfaceWords(p.file === 'index' ? dropSection(body, 'Go deeper') : body);
    const budget = BUDGETS[p.file];
    surface.push(`${p.file} ${n}${budget ? ` of ${budget}` : ''}`);
    if (p.file === 'index') {
      if (n > budget) warn.push(`index.md: about ${n} words on the surface, tables included, "Go deeper" left out (budget ${budget}). Cut in this order: clauses in table cells, then "Beyond this RFC" rows into a Detail block, then captions. Keep the diagrams, the Stat tiles, the MVP tiles and the timeline on the surface.`);
      if (allTables.some((t) => t.head[0] === 'stat') && !tablesIn(withoutDetail(body)).some((t) => t.head[0] === 'stat')) warn.push('index.md: the Stat tiles sit inside a Detail block, so a reader no longer sees the headline numbers. Keep them on the surface and cut elsewhere first.');
      const long = tablesIn(withoutDetail(body)).flatMap((t) => t.body.flat())
        .filter((c) => c.replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter(Boolean).length > 22).length;
      if (long) warn.push(`index.md: ${long} table cell(s) on the Overview run past about 22 words. Say it in one line and move the rest to a Detail block or the page it belongs on.`);
    } else if (budget && n > budget) warn.push(`${p.file}.md: about ${n} words on the surface, tables included (budget ${budget}). Fold the working into "> [!DETAIL]" blocks or move it to its home page.`);
    // The summary box says who the page is for, and (off the Overview) which Overview step it details.
    if (/^>\s*\[!SUMMARY\]/i.test(firstBlock)) {
      const box = firstBlock.split(/\n(?!>)/)[0];
      if (!/read this if/i.test(box)) warn.push(`${p.file}.md: the summary box has no "Read this if you're:" line saying who the page is for.`);
      if (!['index', 'evidence', 'changelog'].includes(p.file) && !/details overview step/i.test(box)) warn.push(`${p.file}.md: the summary box has no "Details Overview step" line (for example "**Details Overview step 3:** the MVP"), so a reader can't tell which part of the Overview this page expands.`);
    }
    if (p.file === 'index') {
      for (const f of STATUS_FIELDS) if (!data[f]) errors.push(`index.md: frontmatter needs the Status field "${f}".`);
      if (!data.headline) errors.push('index.md: frontmatter needs a one-sentence "headline" on what changes for the customer.');
      if (data.status && !/^(draft|in review)$/i.test(data.status) && !data.approval_date) errors.push('index.md: once approved, "approval_date" is required.');
      for (const f of ['owner', 'approver']) if (UNSET.test(data[f] || 'x')) warn.push(`index.md: "${f}" is "${data[f]}". The RFC can be drafted and reviewed, but it cannot be approved until a role is named: ask for it in "What we need".`);
      if (data.tracker && !UNSET.test(data.tracker) && !data.tracker_link) warn.push('index.md: frontmatter has "tracker" but no "tracker_link". Link the project or parent issue so a reader can open it.');
      const sec = (name) => (body.split(new RegExp(`^## ${name}\\s*$`, 'm'))[1] || '').split(/^## /m)[0];
      // The Flow table may sit in a Detail block when the diagrams carry today beside after.
      const flow = tablesIn(body.replace(/^>[ \t]?/gm, '')).find((t) => t.head[0] === 'flow');
      if (!flow) errors.push('index.md: "The problem" needs a Flow table (Flow | Today | After) on one real example, one row per step. With a today and after diagram above it, it can sit in a Detail block.');
      else if (!flow.body.some((r) => (r[1] || '') !== (r[2] || ''))) errors.push('index.md: the Flow table shows no step that changes.');
      if (!/^!\[/m.test(sec('The problem'))) warn.push('index.md: "The problem" has no diagram. Draw the mechanism today and after, in the shape of this problem (see Writing an RFC, "Diagrams").');
      if (!/serves|job[ -]spec/i.test(sec('The job'))) errors.push('index.md: "The job" should link the Job Spec it serves.');
      // The Job Spec must be real, or its absence said plainly. Never a slug that points at nothing.
      const noSpec = /^(none( yet)?|not set|missing)\b/i.test(data.serves || '');
      if (noSpec) {
        warn.push('index.md: no Job Spec yet ("serves" says so). The RFC can be drafted and reviewed, but it cannot be approved until the Job Spec exists or the approver accepts the gap as a decision.');
        const ev = files.has('evidence.md') ? fs.readFileSync(path.join(srcDir, 'evidence.md'), 'utf8') : '';
        if (!/job spec/i.test(ev)) errors.push('evidence.md: "serves" says there is no Job Spec yet, so list the missing Job Spec under "Assumptions and gaps".');
        if (!/job spec/i.test(sec('What we need'))) warn.push('index.md: with no Job Spec, "What we need" should ask who writes it, with an owner.');
      } else if (data.serves && !data.serves_link) warn.push('index.md: frontmatter has "serves" but no "serves_link". Link the Job Spec so a reviewer can open it; if none exists, set serves to "none yet".');
      else if (data.serves_link && !/^(https?:|\/)/.test(data.serves_link) && !fs.existsSync(path.resolve(srcDir, data.serves_link.split('#')[0]))) warn.push(`index.md: "serves_link" does not resolve from this folder: ${data.serves_link}`);
      if (!/blocks/i.test(sec('The job'))) warn.push('index.md: "The job" has no "What blocks it today" line. Say in one line what stops people doing the job now.');
      if (!/\]\(/.test(sec('The job'))) warn.push('index.md: "The job" names no link. Link the Job Spec, or the vision section that defines the job when no Job Spec exists.');
      const mvp = tablesIn(sec('The MVP')).find((t) => t.head[0] === 'tile');
      if (!mvp) errors.push('index.md: "The MVP" needs a tiles table (Tile | Answer | Detail): who gets it, what is in, what is left out, what must be true first, what it takes.');
      else {
        const rows = mvp.body.map((r) => (r[0] || '').toLowerCase());
        if (!rows.some((r) => r.includes('left out'))) errors.push('index.md: the MVP tiles need a "What is left out" row.');
        if (!rows.some((r) => r.includes('first'))) errors.push('index.md: the MVP tiles need a "What must be true first" row.');
      }
      const after = tablesIn(sec('After the MVP'));
      if (!after.some((t) => t.head[0] === 'timeline')) errors.push('index.md: "After the MVP" needs a Timeline table, one row per phase.');
      const stops = after.find((t) => t.head[0] === 'stop after');
      if (!stops) errors.push('index.md: "After the MVP" needs a stop-points table whose first column is "Stop after", one row per phase.');
      else {
        if (!stops.head.some((c) => c.includes('build time'))) errors.push('index.md: the stop-points table needs a "Build time" column.');
        if (!stops.head.some((c) => c.includes('unsolved') || c.includes('if we stop'))) errors.push('index.md: the stop-points table needs a column for what stays manual or unsolved if we stop there.');
      }
      if (!/other products/i.test(sec('After the MVP'))) warn.push('index.md: "After the MVP" has no "How the phases reach other products" line. Name the products each phase reaches, or say none.');
      // Where the RFC stops. An RFC commits to delivery; the vision sets direction. Say what is handed back.
      if (!h2.includes('beyond this rfc')) warn.push('index.md: no "## Beyond this RFC" section. Say where this RFC stops and what it hands to the product vision, unless nothing follows it.');
      else {
        const beyond = tablesIn(sec('Beyond this RFC')).find((t) => t.head[0] === 'beyond this rfc');
        if (!beyond) errors.push('index.md: "Beyond this RFC" needs a table whose first column is "Beyond this RFC", one row per thing the vision holds that this RFC does not commit to.');
        else {
          if (!beyond.head.some((c) => c.includes('lives'))) errors.push('index.md: the "Beyond this RFC" table needs a "Where it lives" column (the vision, Job Spec or decision that owns it).');
          if (!beyond.head.some((c) => c.includes('start'))) errors.push('index.md: the "Beyond this RFC" table needs a column for what would start its own RFC.');
          if (!beyond.head.some((c) => c.includes('ready') || c.includes('leaves'))) warn.push('index.md: the "Beyond this RFC" table should say what this RFC leaves ready for each item.');
        }
      }
      const need = tablesIn(sec('What we need')).find((t) => t.head.some((c) => c.includes('owner')));
      if (!need) errors.push('index.md: "What we need" needs a table with an Owner column.');
      else if (!need.body.some((r) => /how far|commit/i.test(r.join(' ')))) warn.push('index.md: "What we need" does not ask how far to commit now (the MVP only, or further). Add it unless the RFC has one phase.');
      const deeper = sec('Go deeper');
      for (const q of PAGES) if (q.file !== 'index' && files.has(`${q.file}.md`) && !deeper.includes(`(${q.file}.md`)) errors.push(`index.md: "Go deeper" should link ${q.file}.md and say what it answers.`);
    }
    if (p.file === 'design') {
      const ft = tables.find((t) => t.body.some((r) => /silent/i.test(r[0] || '')));
      if (!ft) errors.push('design.md: "How it fails for the user" needs a table with Hard, Soft, Silent and Adoption rows.');
      else for (const f of FAILURE_TYPES) if (!ft.body.some((r) => new RegExp(f, 'i').test(r[0] || ''))) errors.push(`design.md: the failure table has no ${f} row.`);
    }
    if (p.file === 'plan') {
      const ac = tables.find((t) => AC_COLUMNS.every((c) => t.head.includes(c)));
      if (!ac) errors.push('plan.md: the acceptance criteria table needs the columns #, Who, Does this, Sees this, Where to look, Ships.');
      else {
        if (!ac.body.some((r) => /nothing changes/i.test(r.join(' ')))) errors.push('plan.md: acceptance criteria need a "nothing changes" row for people outside the change.');
        const acAll = tablesIn(body.replace(/^>[ \t]?/gm, '')).filter((t) => AC_COLUMNS.every((c) => t.head.includes(c)));
        const rows = acAll.reduce((n, t) => n + t.body.length, 0);
        if (rows < 4) warn.push(`plan.md: only ${rows} acceptance criteria; most plans need 8 to 12.`);
        if (rows > 16) warn.push(`plan.md: ${rows} acceptance criteria across ${acAll.length} table(s); most plans need 8 to 12. Keep them if each phase needs its own, and say so.`);
        acRows = rows;
      }
      const phases = tables.find((t) => t.head.includes('exit criteria') && t.head.includes('rollback'));
      if (!phases) errors.push('plan.md: "What customers see" needs the phase table with Exit criteria and Rollback columns.');
    }
    if (p.file === 'plan') {
      if (!tables.some((t) => t.head[0] === 'timeline')) errors.push('plan.md: "Phases and dates" needs a Timeline table.');
      const own = tables.find((t) => t.head[0] === 'phase' && t.head.some((c) => c.includes('needs first')));
      if (!own) errors.push('plan.md: "Phases on their own" needs a table (Phase | Build time | Delivers | Done when | Needs first | If we pause here), one row per phase.');
      else if (!own.head.some((c) => c.includes('pause') || c.includes('stop'))) errors.push('plan.md: the phases table needs an "If we pause here" column.');
    }
    if (p.file === 'changelog') {
      const log = tables.find((t) => t.head[0] === 'version');
      if (!log) errors.push('changelog.md: "Versions" needs a table whose first column is Version, newest first.');
      else if (!log.head.some((c) => c.includes('decision') || c.includes('scope'))) errors.push('changelog.md: the versions table needs a column saying whether a decision, date or scope changed.');
    }
    if (p.file === 'decisions') {
      const log = tables.find((t) => t.head.some((c) => c.includes('owner')) && t.head.some((c) => c.includes('due') || c.includes('by when')));
      if (!log) errors.push('decisions.md: the decision log needs Owner and Due columns.');
    }
    if (p.file === 'screens') {
      const cards = [...body.matchAll(/^###\s+(.*)$/gm)];
      if (!cards.length) warn.push('screens.md: no screen cards (### headings) yet.');
      for (const c of cards) if (!/^\s*\[(live|in testing|built, off|working example|mock-up|proposed)\]/i.test(c[1])) errors.push(`screens.md: card "${c[1]}" needs a status: [live], [working example], [mock-up] or [proposed].`);
      if (!h2.some((h) => /system/.test(h))) warn.push('screens.md: no "## What each system sees" section. Say what API callers, agent tools and integrations see, or say plainly that nothing changes for them.');
    }
    if (p.file === 'evidence') {
      const nums = tables.find((t) => t.head[0] === 'number' || t.head.includes('number'));
      if (nums && !nums.head.some((c) => c.includes('source'))) warn.push('evidence.md: the "Key numbers" table needs a Source column, so every number can be traced.');
    }
  }
  // An ID cited on one page must be a row somewhere in the set. Only prefixes the set uses for rows are checked.
  const prefixes = {};
  for (const id of defined) prefixes[id.replace(/\d+/, '')] = (prefixes[id.replace(/\d+/, '')] || 0) + 1;
  for (const [file, ids] of Object.entries(cited)) {
    const missing = [...ids].filter((id) => (prefixes[id.replace(/\d+/, '')] || 0) >= 3 && !defined.has(id));
    if (missing.length) warn.push(`${file}.md cites ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? ` and ${missing.length - 8} more` : ''}, but no table row in the set starts with ${missing.length > 1 ? 'those IDs' : 'that ID'}. Fix the number, or add the row.`);
  }
  // A count in prose must match the rows it counts. Only the two a reader checks first, on the pages that own or summarise them.
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20 };
  const N = '(\\d{1,3}|' + Object.keys(NUM).join('|') + ')';
  const counts = (text, re) => [...new Set([...(text || '').matchAll(new RegExp(re, 'gi'))].map((m) => NUM[m[1].toLowerCase()] ?? Number(m[1])))];
  if (openRows !== null) for (const f of ['index', 'decisions']) {
    const off = counts(said[f], '\\b' + N + '\\s+(?:decisions?\\s+(?:are|is|still)\\s+open|open\\s+decisions?)\\b').filter((n) => n !== openRows);
    if (off.length) warn.push(`${f}.md says ${off.join(' and ')} open decision(s); decisions.md has ${openRows} row(s) marked [open]. Fix the count, or say which subset it counts.`);
  }
  if (acRows !== null) for (const f of ['index', 'plan']) {
    const off = counts(said[f], '\\b' + N + '\\s+acceptance\\s+(?:criteria|criterion|tests?|rows?)\\b').filter((n) => n !== acRows);
    if (off.length) warn.push(`${f}.md says ${off.join(' and ')} acceptance criteria; plan.md has ${acRows} row(s). Fix the count, or say which subset it counts.`);
  }
  info.push(`words on the surface (tables counted, Detail closed, the Overview's "Go deeper" left out): ${surface.join(' · ')}`);
  if (outside) info.push(`${outside} link(s) leave the set by URL and aren't checked here. Open each one once.`);
  return { errors, warn, info };
}

// ---------------------------------------------------------------------------
// Build.
// ---------------------------------------------------------------------------
// Words on the surface of each page: what a reader sees before opening anything, tables included.
const BUDGETS = { index: 1000, mvp: 900, customers: 1500, design: 1800, screens: 2000, plan: 2000, decisions: 1400, evidence: 800, changelog: 600 };
const BASE_CSS = fs.readFileSync(new URL('./rfc-pages.css', import.meta.url), 'utf8');
const NAV_JS = fs.readFileSync(new URL('./rfc-pages.js', import.meta.url), 'utf8');

function build(srcDir, outDir, opts) {
  const ctx = { srcDir, repoRoot: path.resolve(opts.repoRoot || process.cwd()), outsideBase: opts.outsideBase, routes: opts.routes, servedAt: opts.servedAt };
  const r = makeRenderer(ctx);
  const index = parseFrontmatter(fs.readFileSync(path.join(srcDir, 'index.md'), 'utf8')).data;
  const present = PAGES.filter((p) => fs.existsSync(path.join(srcDir, `${p.file}.md`)));
  const extra = fs.readdirSync(srcDir).filter((f) => f.endsWith('.md') && !PAGES.some((p) => `${p.file}.md` === f)).sort()
    .map((f) => ({ file: f.replace(/\.md$/, ''), label: parseFrontmatter(fs.readFileSync(path.join(srcDir, f), 'utf8')).data.nav || f.replace(/\.md$/, '') }));
  const all = [...present, ...extra];
  const theme = opts.theme ? fs.readFileSync(opts.theme, 'utf8') : '';
  fs.mkdirSync(outDir, { recursive: true });

  // What each page answers, for the "next page" hint at the end of every page.
  const answers = {};
  for (const q of all) {
    const m = stripComments(fs.readFileSync(path.join(srcDir, `${q.file}.md`), 'utf8')).match(/\*\*This page answers:\*\*\s*(.+)/i);
    answers[q.file] = m ? m[1].trim().replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').replace(/^./, (c) => c.toUpperCase()) : '';
  }

  const statusLine = () => {
    const f = (k, label, href) => index[k] ? `<span><b>${label}</b> ${href && index[href] ? `<a href="${esc(r.link(index[href]))}">${esc(index[k])}</a>` : esc(index[k])}</span>` : '';
    return `<div class="status">${f('status', 'Status')}${f('owner', 'Owner')}${f('approver', 'Approver')}${f('approval_date', 'Approved')}${f('advances', 'Advances')}${f('serves', 'Serves', 'serves_link')}${f('tracker', 'Tracker', 'tracker_link')}</div>`;
  };

  for (const p of all) {
    const src = fs.readFileSync(path.join(srcDir, `${p.file}.md`), 'utf8');
    const { data, body } = parseFrontmatter(src);
    const { html, toc } = r.blocks(stripComments(body).replace(/^\s*#\s+.*\r?\n/, ''));
    const nav = all.map((q) => `<a href="${q.file}.html"${q.file === p.file ? ' aria-current="page"' : ''}>${esc(q.label)}</a>`).join('');
    // Where this page sits, and what to read next. Static HTML, so it works without script.
    const at = all.findIndex((q) => q.file === p.file);
    const pos = all.length > 1 ? ` · page ${at + 1} of ${all.length}` : '';
    const prevP = at > 0 ? all[at - 1] : null;
    const nextP = at < all.length - 1 ? all[at + 1] : null;
    const pager = all.length < 2 ? '' : `<nav class="pager" aria-label="Continue reading"><div class="wrap">
<p class="pg-here">You've reached the end of <b>${esc(p.label)}</b>, page ${at + 1} of ${all.length}.</p>
<div class="pg-two">${prevP ? `<a class="pg-prev" href="${prevP.file}.html" rel="prev"><small>Previous · page ${at} of ${all.length}</small><b>${esc(prevP.label)}</b></a>` : `<span class="pg-prev pg-none"><small>Page 1 of ${all.length}</small><b>Start of the RFC</b></span>`}${nextP
  ? `<a class="pg-next" href="${nextP.file}.html" rel="next"><small>Next · page ${at + 2} of ${all.length}</small><b>${esc(nextP.label)}</b><span>${esc(answers[nextP.file])}</span></a>`
  : `<a class="pg-next" href="${all[0].file}.html"><small>End of the RFC · back to page 1</small><b>${esc(all[0].label)}</b><span>${esc(answers[all[0].file])}</span></a>`}</div>
<ol class="pg-all" aria-label="All pages">${all.map((q, k) => `<li><a href="${q.file}.html"${q.file === p.file ? ' aria-current="page"' : ''}><i>${k + 1}</i>${esc(q.label)}</a></li>`).join('')}</ol>
</div></nav>`;
    const isIndex = p.file === 'index';
    const header = isIndex
      ? `<header class="hero"><div class="wrap"><div class="kicker">RFC · ${esc(index.status || 'Draft')}${pos}</div><h1>${esc(index.title || data.title)}</h1>${index.headline ? `<p class="headline">${esc(index.headline)}</p>` : ''}${statusLine()}</div></header>`
      : `<header class="hero small"><div class="wrap"><div class="kicker">${esc(index.title || '')} · RFC · ${esc(index.status || 'Draft')}${pos}</div><h1>${esc(data.title || p.label)}</h1></div></header>`;
    const tocHtml = toc.length > 2 ? `<nav class="toc" aria-label="On this page">${toc.map((t) => `<a href="#${t.id}">${esc(t.text)}</a>`).join('')}</nav>` : '';
    const page = `<!DOCTYPE html>
<html lang="${esc(index.lang || 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${isIndex ? esc(index.title || data.title || 'RFC') : `${esc(data.title || p.label)} · ${esc(index.title || 'RFC')}`}</title>
<style>${BASE_CSS}\n${theme}</style>
</head>
<body>
<nav class="tabs" aria-label="RFC pages"><div class="wrap"><span class="rfc-name">${esc(index.title || 'RFC')}</span>${nav}</div></nav>
${header}
<main class="wrap">${tocHtml}<article>${html}</article></main>
${pager}
<footer class="wrap"><p>${index.footer ? esc(index.footer) + ' · ' : ''}Rendered from <code>${esc(p.file)}.md</code>. Edit the markdown, not this page.</p></footer>
<script>${NAV_JS}</script>
</body>
</html>
`;
    fs.writeFileSync(path.join(outDir, `${p.file}.html`), page);
  }
  for (const f of fs.readdirSync(srcDir)) {
    if (f.endsWith('.md') || f.startsWith('.')) continue;
    const from = path.join(srcDir, f);
    if (fs.statSync(from).isFile()) fs.copyFileSync(from, path.join(outDir, f));
  }
  return all.length;
}

// ---------------------------------------------------------------------------
// CLI.
// ---------------------------------------------------------------------------
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const args = process.argv.slice(2);
  const opts = {};
  const pos = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--check') opts.checkOnly = true;
    else if (a === '--no-check') opts.noCheck = true;
    else if (a === '--routes') opts.routes = true;
    else if (a === '--theme') opts.theme = args[++i];
    else if (a === '--outside-base') opts.outsideBase = args[++i];
    else if (a === '--served-at') opts.servedAt = args[++i];
    else if (a === '--repo-root') opts.repoRoot = args[++i];
    else pos.push(a);
  }
  const [src, out] = pos;
  if (!src || (!out && !opts.checkOnly)) {
    console.error('Usage: build.mjs <src-dir> <out-dir> [--theme f.css] [--outside-base url] [--routes]\n       build.mjs --check <src-dir>');
    process.exit(2);
  }
  const srcDir = path.resolve(src);
  const { errors, warn, info = [] } = opts.noCheck ? { errors: [], warn: [] } : check(srcDir);
  for (const w of info) console.log(`info  ${w}`);
  for (const w of warn) console.warn(`warn  ${w}`);
  for (const e of errors) console.error(`fail  ${e}`);
  if (errors.length) { console.error(`\n${errors.length} rule(s) failed. Fix the markdown, then run again.`); process.exit(1); }
  if (opts.checkOnly) { console.log(`ok    ${shown(srcDir)} passes the page-set checks${warn.length ? `, with ${warn.length} warning(s). A warning is a prompt, not a failure: fix it, or keep it and say why` : ''}.`); process.exit(0); }
  const n = build(srcDir, path.resolve(out), opts);
  console.log(`ok    ${n} page(s) written to ${shown(path.resolve(out))}`);
}
