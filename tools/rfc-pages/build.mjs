#!/usr/bin/env node
/**
 * RFC page set: markdown for agents, HTML for humans.
 *
 * Renders a folder of RFC pages written in markdown (index.md, customers.md, mvp.md,
 * design.md, screens.md, example.md, plan.md, decisions.md, evidence.md, changelog.md) into a linked,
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
 *     status is Research, Draft, In review, Approved, Building, Shipped or Archived. Research is early thinking: every page
 *     must say nothing is locked in, and the renderer says so in each page's header and footer.
 *     Other pages need only `title`.
 *   - A table whose first header cell is "Tile" renders as summary tiles (Tile | Answer | Detail).
 *   - A table whose first header cell is "Timeline" renders as a timeline: cells reading
 *     exactly "build", "preview" or "live" become coloured bars, "wait" a dashed one for time
 *     spent waiting on someone outside the team, and "gate" a solid one for the decision that
 *     releases the next phase.
 *   - A table headed exactly Flow | Today… | After… renders as the user flow, today and after,
 *     side by side: one step per row, steps that change are highlighted. A last row labelled
 *     "Result" becomes each side's outcome line.
 *   - A table headed Stat | Meaning renders as number cards.
 *   - A table headed Role | Confirm… | Where renders as cards, one per role, saying what that
 *     reader confirms and where.
 *   - A table that starts with one of these words but has other columns ("Flow | Starts when |
 *     Ships") is an ordinary table: every column prints.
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
  // The working example: the code behind the screens, on working branches in the product's own repos.
  // It settles the experience; it is not the build. `label` is the tab, kept short so every tab fits; `name` is the page.
  { file: 'example', label: 'Example', name: 'Working example', required: true, headings: [
    "What it is, and what it isn't", 'Where it stands', 'From screen to code', 'Behind the screens',
    'What engineering should challenge', "What's missing"] },
  { file: 'plan', label: 'Plan', required: true, headings: [
    'Phases and dates', 'Phases on their own', 'Acceptance criteria', 'What customers see', 'The working example', 'What could move the dates'] },
  { file: 'decisions', label: 'Decisions', required: true, headings: [
    'Decision log', 'Success measures', "Who's told what, and when"] },
  { file: 'evidence', label: 'Evidence', required: true, headings: [
    'Key numbers', 'Assumptions and gaps', 'Sources', 'Related'] },
  // References holds every link out of the set: earlier plans, research, what customers were shown, the tracker,
  // code and the product record. When it exists, "Sources" and "Related" live there, not on Evidence.
  { file: 'references', label: 'References', required: false, headings: [
    'Earlier plans and artifacts', 'Research and what customers saw', 'Tracker', 'Code and the product record', 'Sources', 'Related'] },
  { file: 'changelog', label: 'Changelog', required: false, headings: ['Versions', 'Where the detail lives'] },
];
const STATUS_FIELDS = ['status', 'owner', 'approver', 'advances', 'serves', 'tracker'];
const BADGES = {
  'live': 'live', 'in testing': 'test', 'built, off': 'off', 'working example': 'example',
  'mock-up': 'mock', 'proposed': 'proposed', 'decided': 'live', 'open': 'open', 'waiting': 'off',
  'one-way': 'oneway', 'two-way': 'twoway', 'not proven': 'unproven',
};
// A path for a message: relative when it sits under the current folder, whole when it doesn't.
const shown = (abs) => { const r = path.relative(process.cwd(), abs) || '.'; return r.startsWith('..') ? abs : r; };
// A cell or owner that says nobody has been named yet, wherever the words sit: "Product (not stated)" is unset too.
const UNSET = /\b(not (yet )?(set|named|stated|dated|known|recorded)|unknown|tbc|tbd)\b|^none\b|^[?–—-]?$/i;
// Research: the stage before Draft. Nothing is defined, approved, sized or scheduled yet.
const isResearch = (status) => /^research$/i.test(String(status || '').trim());
const STATUSES = ['Research', 'Draft', 'In review', 'Approved', 'Building', 'Shipped', 'Archived'];
// The line under a table's header: one or more dashes per column, as GitHub reads it. One test for the renderer and the checker.
const isTableSep = (s) => /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(s || '');
// The tables the renderer draws as something else. Matched on their columns, so an ordinary table that happens to
// start with "Flow" or "Role" keeps every column.
const isFlow = (head) => head.length === 3 && /^flow$/i.test(head[0]) && /^today\b/i.test(head[1]) && /^after\b/i.test(head[2]);
const isTiles = (head) => /^tile$/i.test(head[0]) && head.length <= 3;
const isStats = (head) => /^stat$/i.test(head[0]) && head.length <= 2;
const isRoles = (head) => /^role$/i.test(head[0]) && head.length === 3 && /^confirm/i.test(head[1]);
const splitRow = (line) => line.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
const AC_COLUMNS = ['#', 'who', 'does this', 'sees this', 'where to look', 'ships'];
const FAILURE_TYPES = ['hard', 'soft', 'silent', 'adoption'];

// ---------------------------------------------------------------------------
// Frontmatter: a small YAML subset (key: value, quoted or bare strings).
// ---------------------------------------------------------------------------
const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');

function parseFrontmatter(text) {
  text = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'); // a BOM or Windows line ends change no rule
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
    // Only a top-level .md is a page. A .md inside a folder is a reference file and keeps its name.
    if (inside) return (path.relative(ctx.srcDir, abs).includes(path.sep) ? p : p.replace(/\.md$/, '.html')) + h;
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

  function table(rows) {
    const head = splitRow(rows[0]);
    const body = rows.slice(2).map(splitRow);
    const kind = head[0].toLowerCase();
    if (isTiles(head)) {
      return `<div class="tiles">${body.map((r) => `<div class="tile"><div class="tile-label">${inline(r[0] || '')}</div><div class="tile-answer">${inline(r[1] || '')}</div><div class="tile-detail">${inline(r[2] || '')}</div></div>`).join('')}</div>`;
    }
    if (isFlow(head)) {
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
    if (isStats(head)) {
      return `<div class="stats">${body.map((r) => `<div class="stat"><span>${inline(r[0] || '')}</span>${inline(r[1] || '')}</div>`).join('')}</div>`;
    }
    if (isRoles(head)) {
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
    let html = '';
    while (i < lines.length) html += walk(lines[i].indent); // a first item indented more than the rest starts its own list; nothing is dropped
    return html;
  }

  function blocks(md) {
    const L = md.split(/\r?\n/);
    const out = [];
    const toc = [];
    let i = 0;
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
      if (!buf.length) buf.push(L[i++].trim()); // a line no block took (a "|" line that isn't a table): keep it as text and move on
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
// Captions count on the Overview only. Elsewhere a budget would squeeze out what a caption is for: what to notice, and how the picture was made.
function surfaceWords(body, captions = false) {
  return withoutDetail(body)
    .replace(/!\[[^\]]*\]\([^)"]*(?:"([^"]*)")?\)/g, captions ? '$1' : '').replace(/\]\([^)]*\)/g, ']')
    .replace(/^\|[\s:|-]+\|\s*$/gm, '').replace(/[|>#*`\[\]]/g, ' ')
    .split(/\s+/).filter(Boolean).length;
}

// The Important callouts a reader sees without opening anything: each starts its own blockquote, outside code fences.
// Read as the renderer reads them, so a callout glued under the summary box, folded in a Detail block or shown as code doesn't count.
function importantCallouts(body) {
  const L = body.split(/\r?\n/);
  const found = [];
  let fence = '';
  for (let i = 0; i < L.length; i++) {
    const f = L[i].match(/^(```|~~~)/);
    if (f && (!fence || f[1] === fence)) { fence = fence ? '' : f[1]; continue; } // an unclosed fence runs to the end of the page
    if (fence || !/^>/.test(L[i])) continue; // indented under a list item, it prints as the item's text
    const buf = [];
    while (i < L.length && /^>/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, ''));
    i--;
    if (/^\[!IMPORTANT\]/i.test(buf[0])) found.push(buf.join(' ').replace(/[*_`]/g, '').replace(/\s+/g, ' '));
  }
  return found;
}
const LOCKED = /nothing (here )?is locked in/i;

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
    if (/^\s*\|/.test(L[i]) && isTableSep(L[i + 1])) {
      const rows = [];
      while (i < L.length && /^\s*\|/.test(L[i])) rows.push(splitRow(L[i++]));
      res.push({ head: rows[0].map((c) => c.toLowerCase()), body: rows.slice(2) });
    }
  }
  return res;
}

// Who "What we need" asks for: an owner, an approver, and the decisions whose owners it asks for ("owners for D8 to D11, D14").
function asksIn(body) {
  const found = { owner: false, approver: false, ids: new Set() };
  const need = (body.split(/^## What we need\s*$/m)[1] || '').split(/^## /m)[0];
  for (const t of tablesIn(need)) {
    const o = t.head.findIndex((c) => c.includes('owner'));
    for (const r of t.body) {
      const text = r.filter((_, i) => i !== o).join(' ');
      if (/\bapprovers?\b/i.test(text)) found.approver = true;
      if (!/\b(owners?|deciders?|approvers?)\b/i.test(text)) continue;
      if (/\bowners?\b/i.test(text)) found.owner = true;
      for (const m of text.matchAll(/\bD(\d{1,3})(?:\s*(?:to|–|-)\s*D?(\d{1,3}))?\b/g)) for (let k = Number(m[1]); k <= Number(m[2] || m[1]); k++) found.ids.add(`D${k}`);
    }
  }
  return found;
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
  let decidedRows = null;
  // What "What we need" asks people for. An honest "not set" that is asked for there is waiting on a person, not on the
  // writer, so it is reported once as info. The same gap asked for nowhere is a warning.
  const asks = asksIn(files.has('index.md') ? stripComments(parseFrontmatter(fs.readFileSync(path.join(srcDir, 'index.md'), 'utf8')).body) : '');
  // Research is the stage before Draft: early thinking that others can already open.
  const research = files.has('index.md') && isResearch(parseFrontmatter(fs.readFileSync(path.join(srcDir, 'index.md'), 'utf8')).data.status);
  const waiting = new Set();
  // A reader can land on any page of a research-stage RFC, so every page says how far along it is, extra pages too.
  if (research) for (const f of [...files].filter((x) => x.endsWith('.md')).sort()) {
    const said = importantCallouts(stripComments(parseFrontmatter(fs.readFileSync(path.join(srcDir, f), 'utf8')).body));
    if (!said.some((c) => LOCKED.test(c))) errors.push(`${f}: the RFC's status is Research, so this page needs a "> [!IMPORTANT]" callout that says nothing is locked in, for example "**Research: nothing is locked in.** This is early thinking, not a proposal ready for review." Start it on its own line after a blank line, outside any Detail block or code fence. A reader can land on any page.`);
  }
  let acRows = null;
  let outside = 0;
  for (const p of PAGES) {
    if (!files.has(`${p.file}.md`)) {
      if (p.required) errors.push(`${p.file}.md is missing (the ${p.name || p.label} page).${p.file === 'example' ? ' Every RFC has one: with no working example yet, the page says so and what one would need to show.' : ''}`);
      else if (p.file === 'references') warn.push('references.md is missing. Add it so a reader can open the earlier plans, research, tracker and code this RFC builds on, and see which of them it replaces.');
      else if (p.file === 'changelog') warn.push('changelog.md is missing. Add it before the second shared version, so returning readers can see what changed.');
      continue;
    }
    const text = fs.readFileSync(path.join(srcDir, `${p.file}.md`), 'utf8');
    const parsed = parseFrontmatter(text);
    const data = parsed.data;
    const body = stripComments(parsed.body);
    if (!data.title) errors.push(`${p.file}.md: frontmatter needs a title.`);
    const h2 = [...body.matchAll(/^##\s+(.*?)\s*$/gm)].map((m) => m[1].replace(/^\[[^\]]+\]\s*/, '').toLowerCase());
    const moved = p.file === 'evidence' && files.has('references.md') ? ['sources', 'related'] : [];
    for (const need of p.headings) if (!moved.includes(need.toLowerCase()) && !h2.includes(need.toLowerCase())) errors.push(`${p.file}.md: missing the "## ${need}" section.`);
    if (/\{\{[^}]*\}\}/.test(body) || Object.values(data).some((v) => /\{\{[^}]*\}\}/.test(String(v)))) errors.push(`${p.file}.md: a {{placeholder}} is still unfilled.`);
    for (const m of body.matchAll(/\]\(([^)\s]+)/g)) {
      const [href, hash] = m[1].split('#');
      if (/^(https?:|mailto:|\/)/.test(href)) { if (/^https?:/.test(href)) outside++; continue; }
      if (href && (!fs.existsSync(path.resolve(srcDir, href)) || (!/[\\/]/.test(href) && !/^\.+$/.test(href) && !files.has(href)))) { errors.push(`${p.file}.md: link target not found: ${m[1]}${!/[\\/]/.test(href) && fs.existsSync(path.resolve(srcDir, href)) ? ' (the file name differs in upper and lower case)' : ''}`); continue; }
      if (href && !/[\\/]/.test(href) && /\.py$/i.test(href)) errors.push(`${p.file}.md: ${m[1]} is a Python file beside the pages, and those aren't published. Link it where it lives in the repo, or put it in a folder such as code/.`);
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
        if (!UNSET.test((r[o] || '').replace(/[*_]/g, '').trim())) continue;
        const ids = [...r.join(' ').matchAll(/\bD\d{1,3}\b/g)].map((m) => m[0]);
        const own = /^D\d{1,3}$/.test(first) ? [first] : ids;
        if (own.length && own.every((id) => asks.ids.has(id))) { own.forEach((id) => waiting.add(id)); continue; }
        ownerless.push(first.split(/\s+/).slice(0, 4).join(' ') || '(blank)');
      }
    }
    if (ownerless.length) warn.push(`${p.file}.md: ${ownerless.length} row(s) have no owner: ${ownerless.slice(0, 8).join('; ')}${ownerless.length > 8 ? `; and ${ownerless.length - 8} more` : ''}. A decision with no owner can't close. Name a role where a source gives one. Where none does, leave "not set" and ask for its owner by ID in one "What we need" row ("Owners for D8 to D11"), which clears this. Never guess a role.`);
    // Counts a reader will check: open decisions and acceptance tests, said in prose against the rows.
    said[p.file] = prose(body);
    if (p.file === 'decisions') {
      const marked = (word) => allTables.reduce((n, t) => n + t.body.filter((r) => r.some((c) => new RegExp(`^\\s*\\[${word}\\]`, 'i').test(c || ''))).length, 0);
      openRows = marked('open');
      decidedRows = marked('decided');
    }
    // A row with more cells than its header loses the extra ones, with nothing on the page to show it.
    for (const t of allTables) for (const r of t.body) if (r.length > t.head.length) warn.push(`${p.file}.md: the row "${r.join(' | ').slice(0, 60)}…" has ${r.length} cells under ${t.head.length} columns, so the last ${r.length - t.head.length} won't print. Add the column, or write a pipe inside a cell as \\|.`);
    // Numbered captions tell a story in order, so a moved picture shows up as a gap.
    const nums = [...body.matchAll(/!\[[^\]]*\]\([^)\s]+\s+"(\d{1,3})(?:[.:)]| ·)\s/g)].map((m) => Number(m[1]));
    const slip = nums.findIndex((n, k) => n !== k + 1);
    if (nums.length > 1 && slip >= 0) warn.push(`${p.file}.md: caption numbers run ${nums.slice(0, slip + 1).join(', ')}, so number ${slip + 1} is out of order. Number a page's pictures from 1, in the order a reader meets them.`);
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
    // "In the draft" on the Changelog lists what was skipped or left unfixed. Saying it must never cost words, so it isn't counted either.
    const n = surfaceWords(dropSection(body, p.file === 'index' ? 'Go deeper' : p.file === 'changelog' ? 'In the draft' : ' '), p.file === 'index');
    const budget = BUDGETS[p.file];
    surface.push(`${p.file} ${n}${budget ? ` of ${budget}` : ''}`);
    if (p.file === 'index') {
      if (n > budget * SLACK) warn.push(`index.md: about ${n} words on the surface, tables included, "Go deeper" left out (budget ${budget}). Cut in this order: clauses in table cells, then "Beyond this RFC" rows into a Detail block, then captions. Keep the diagrams, the Stat tiles, the MVP tiles and the timeline on the surface.`);
      if (allTables.some((t) => isStats(t.head)) && !tablesIn(withoutDetail(body)).some((t) => isStats(t.head))) warn.push('index.md: the Stat tiles sit inside a Detail block, so a reader no longer sees the headline numbers. Keep them on the surface and cut elsewhere first.');
      const long = tablesIn(withoutDetail(body)).flatMap((t) => t.body.flat())
        .filter((c) => c.replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter(Boolean).length > 22).length;
      if (long) warn.push(`index.md: ${long} table cell(s) on the Overview run past about 22 words. Say it in one line and move the rest to a Detail block or the page it belongs on.`);
    } else if (budget && n > budget * SLACK) warn.push(`${p.file}.md: about ${n} words on the surface, tables included (budget ${budget}). Fold the working into "> [!DETAIL]" blocks or move it to its home page.`);
    if (budget && n > budget * 0.95) {
      const parts = body.split(/^(?=##\s)/m).filter((x) => /^##\s/.test(x)).map((x) => [x.match(/^##\s+(.*)$/m)[1].replace(/^\[[^\]]+\]\s*/, ''), surfaceWords(x, p.file === 'index')]).sort((a, b) => b[1] - a[1]).slice(0, 3);
      if (parts.length) info.push(`${p.file}.md is ${n > budget ? 'past' : 'within 5% of'} its budget. Its heaviest sections: ${parts.map(([h, w]) => `${h} ${w}`).join(' · ')}.`);
    }
    // The summary box says who the page is for, and (off the Overview) which Overview step it details.
    if (/^>\s*\[!SUMMARY\]/i.test(firstBlock)) {
      const box = firstBlock.split(/\n(?!>)/)[0];
      if (!/read this if/i.test(box)) warn.push(`${p.file}.md: the summary box has no "Read this if you're:" line saying who the page is for.`);
      if (!['index', 'evidence', 'references', 'changelog'].includes(p.file) && !/details overview step/i.test(box)) warn.push(`${p.file}.md: the summary box has no "Details Overview step" line (for example "**Details Overview step 3:** the MVP"), so a reader can't tell which part of the Overview this page expands.`);
    }
    if (p.file === 'index') {
      for (const f of STATUS_FIELDS) if (!data[f]) errors.push(`index.md: frontmatter needs the Status field "${f}".`);
      if (!data.headline) errors.push('index.md: frontmatter needs a one-sentence "headline" on what changes for the customer.');
      const dated = data.approval_date && !UNSET.test(data.approval_date); // "not set" is no date
      if (data.status && !STATUSES.some((x) => x.toLowerCase() === data.status.trim().toLowerCase())) errors.push(`index.md: "status" is "${data.status}". Use one of ${STATUSES.join(', ')}, with nothing after it.`);
      else if (data.status && !/^(research|draft|in review)$/i.test(data.status.trim()) && !dated) errors.push('index.md: once approved, "approval_date" is required.');
      if (isResearch(data.status) && dated) errors.push('index.md: a Research RFC has no "approval_date", because nothing in it is approved. Remove the date, or move the status on.');
      for (const f of ['owner', 'approver']) if (UNSET.test(data[f] || 'x') && asks[f]) waiting.add(`an ${f}`);
      else if (UNSET.test(data[f] || 'x')) warn.push(`index.md: "${f}" is "${data[f]}". The RFC can be drafted and reviewed, but it cannot be approved until a role is named: ask for it in "What we need".`);
      if (data.tracker && !UNSET.test(data.tracker) && !data.tracker_link) warn.push('index.md: frontmatter has "tracker" but no "tracker_link". Link the project or parent issue so a reader can open it.');
      const sec = (name) => (body.split(new RegExp(`^## ${name}\\s*$`, 'm'))[1] || '').split(/^## /m)[0];
      // The Flow table may sit in a Detail block when the diagrams carry today beside after.
      const flow = tablesIn(body.replace(/^>[ \t]?/gm, '')).find((t) => isFlow(t.head));
      if (!flow) errors.push('index.md: "The problem" needs a Flow table (headed exactly Flow | Today | After) on one real example, one row per step. With a today and after diagram above it, it can sit in a Detail block.');
      else if (!flow.body.some((r) => (r[1] || '') !== (r[2] || ''))) errors.push('index.md: the Flow table shows no step that changes.');
      if (!/^!\[/m.test(sec('The problem'))) warn.push('index.md: "The problem" has no diagram. Draw the mechanism today and after, in the shape of this problem (see Writing an RFC, "Diagrams").');
      if (!/serves|job[ -]spec/i.test(sec('The job'))) errors.push('index.md: "The job" should link the Job Spec it serves.');
      // The Job Spec must be real, or its absence said plainly. Never a slug that points at nothing.
      const noSpec = /^(none( yet)?|not set|missing)\b/i.test(data.serves || '');
      if (noSpec) {
        const ev = files.has('evidence.md') ? fs.readFileSync(path.join(srcDir, 'evidence.md'), 'utf8') : '';
        if (!/job spec/i.test(ev)) errors.push('evidence.md: "serves" says there is no Job Spec yet, so list the missing Job Spec under "Assumptions and gaps".');
        if (/job spec/i.test(sec('What we need'))) waiting.add('a Job Spec, or the approver accepting the gap');
        else warn.push('index.md: no Job Spec yet ("serves" says so), and "What we need" doesn\'t ask who writes it. Ask there. The RFC can be reviewed, but not approved, until the Job Spec exists or the approver accepts the gap as a decision.');
      } else if (data.serves && !data.serves_link) warn.push('index.md: frontmatter has "serves" but no "serves_link". Link the Job Spec so a reviewer can open it; if none exists, set serves to "none yet".');
      else if (data.serves_link && !/^(https?:|\/)/.test(data.serves_link) && !fs.existsSync(path.resolve(srcDir, data.serves_link.split('#')[0]))) warn.push(`index.md: "serves_link" does not resolve from this folder: ${data.serves_link}`);
      if (!/blocks/i.test(sec('The job'))) warn.push('index.md: "The job" has no "What blocks it today" line. Say in one line what stops people doing the job now.');
      if (!/\]\(/.test(sec('The job'))) warn.push('index.md: "The job" names no link. Link the Job Spec, or the vision section that defines the job when no Job Spec exists.');
      const mvp = tablesIn(sec('The MVP')).find((t) => isTiles(t.head));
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
      // The front page says what the working example is for, before the first section.
      if (files.has('example.md') && !body.split(/^## /m)[0].includes('(example.md')) errors.push('index.md: before "The problem", add a "> [!TIP]" callout saying the RFC comes with a working example on the production codebases (or has none yet), that it is not the build, and linking example.md.');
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
        const open = tablesIn(withoutDetail(body)).filter((t) => AC_COLUMNS.every((c) => t.head.includes(c))).reduce((n, t) => n + t.body.length, 0);
        if (open > 16) warn.push(`plan.md: ${open} acceptance criteria on the surface (${rows} in all); most readers need 8 to 12. Keep the MVP's on the surface and fold each later phase's into its own Detail block.`);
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
    if (p.file === 'example') {
      const map = tables.find((t) => t.head.some((c) => c.includes('screen')) && t.head.some((c) => c.includes('branch')));
      if (!map) errors.push('example.md: "From screen to code" needs a table with Screen and Branch columns, one row per card on UI/UX, saying what ran.');
      // The branch is the deliverable. A working example needs no pull request, so a missing one is not a gap.
      if (/\b(has|have|with) no (draft )?pull requests?\b|\bno (draft )?pull requests? (yet|opened)\b/i.test(prose(body))) warn.push('example.md: a missing pull request is written up as a gap. A working example lives on working branches, pushed so others can pull and run them; engineering may throw the code away. Say which code is not on a pushed branch instead.');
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
  // A count in prose must match the rows it counts. Only the ones a reader checks first, on the pages that own or summarise them.
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20 };
  for (const [i, tens] of ['twenty', 'thirty', 'forty', 'fifty'].entries()) for (const [k, unit] of ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'].entries()) NUM[unit ? `${tens}-${unit}` : tens] = (i + 2) * 10 + k;
  // Longest first, so "twenty-three" isn't read as "three".
  const N = '(\\d{1,3}|' + Object.keys(NUM).sort((a, b) => b.length - a.length).join('|') + ')';
  const counts = (text, re) => [...new Set([...(text || '').matchAll(new RegExp('(?<![\\w-])' + re, 'gi'))].map((m) => NUM[m[1].toLowerCase()] ?? Number(m[1])))];
  if (openRows !== null) for (const f of ['index', 'decisions']) {
    const off = counts(said[f], N + '\\s+(?:(?:decisions?\\s+)?(?:are|is|still)\\s+open\\b|open\\s+decisions?\\b|open(?=[*]*[.;,)]))').filter((n) => n !== openRows);
    if (off.length) warn.push(`${f}.md says ${off.join(' and ')} open decision(s); decisions.md has ${openRows} row(s) marked [open]. Fix the count, or say which subset it counts.`);
  }
  if (decidedRows !== null) for (const f of ['index', 'decisions']) {
    const off = counts(said[f], N + '\\s+(?:(?:decisions?|calls?)\\s+)?(?:are|is|already)\\s+decided\\b').filter((n) => n !== decidedRows);
    if (off.length) warn.push(`${f}.md says ${off.join(' and ')} decided; decisions.md has ${decidedRows} row(s) marked [decided]. Fix the count, or say which subset it counts.`);
  }
  if (acRows !== null) for (const f of ['index', 'plan']) {
    const off = counts(said[f], N + '\\s+acceptance\\s+(?:criteria|criterion|tests?|rows?)\\b').filter((n) => n !== acRows);
    if (off.length) warn.push(`${f}.md says ${off.join(' and ')} acceptance criteria; plan.md has ${acRows} row(s). Fix the count, or say which subset it counts.`);
  }
  // Pictures no page shows are still published with the pages: an old mock-up or a sample-data shot stays readable by URL.
  const everything = [...files].filter((f) => f.endsWith('.md')).map((f) => fs.readFileSync(path.join(srcDir, f), 'utf8')).join('\n');
  const pictures = fs.readdirSync(srcDir, { recursive: true }).map((f) => String(f).split(path.sep).join('/')).filter((f) => /\.(svg|png|jpe?g|gif|webp)$/i.test(f));
  const unused = pictures.filter((f) => !everything.includes(f) && !everything.includes(f.replace(/\.phone\.svg$/i, '.svg')));
  if (unused.length) warn.push(`${unused.length} picture file(s) no page shows, which would still be published with the pages: ${unused.slice(0, 6).join(', ')}${unused.length > 6 ? ` and ${unused.length - 6} more` : ''}. Show each one, or take it out of the folder.`);
  const ds = [...waiting].filter((w) => /^D\d/.test(w)).sort((a, b) => a.slice(1) - b.slice(1));
  if (waiting.size) info.push(`waiting on people, and asked for in "What we need": ${[...[...waiting].filter((w) => !/^D\d/.test(w)), ...(ds.length ? [`owners for ${ds.join(', ')}`] : [])].join('; ')}. The RFC can be reviewed; it can't be approved until these are answered.`);
  info.push(`words on the surface (tables counted, Detail closed; "Go deeper", "In the draft" and captions off the Overview left out): ${surface.join(' · ')}`);
  if (outside) info.push(`${outside} link(s) leave the set by URL and aren't checked here. Open each one once.`);
  return { errors, warn, info };
}

// ---------------------------------------------------------------------------
// Build.
// ---------------------------------------------------------------------------
// Words on the surface of each page: what a reader sees before opening anything, tables included.
// A budget is a guide to length, not a target to land on: up to 5% over is noise, so the warning starts past that.
const SLACK = 1.05;
const BUDGETS = { index: 1000, mvp: 900, customers: 1500, design: 1800, screens: 2000, example: 900, plan: 2000, decisions: 1400, evidence: 800, references: 800, changelog: 600 };
const BASE_CSS = fs.readFileSync(new URL('./rfc-pages.css', import.meta.url), 'utf8');
const NAV_JS = fs.readFileSync(new URL('./rfc-pages.js', import.meta.url), 'utf8');

// On every page of a set, for a hub: a page that shows the set inside it as a Claude artifact. The hub can send
// input { page, id, fit, menu }; the comment in the script says what each does. The styles it switches on are at the
// end of rfc-pages.css. On its own link the Overview also opens a page from index.html#page-plan.
const hubScript = (files, here) => `<script type="module" id="rfc-hub">
/* A hub is a page that shows this set inside it as a Claude artifact. It can send input { page, id, fit, menu }:
   page  open that page of the set. Each id counts once, so the Overview tab still opens the Overview.
   fit   the hub does the scrolling, so follow this page's height and drop what needs this page to scroll.
   menu  the hub shows the page menu, so hide this one.
   Every page tells the hub which page it is, and the part of it a link asked for.
   On its own link, index.html#page-plan opens a page too. */
const PAGES = [${files.map((f) => `'${f}'`).join(', ')}], HERE = '${here}';
const go = (page) => PAGES.includes(page) && page !== HERE && (location.replace(page + '.html'), true);
const linked = HERE === 'index' && /^#page-([\\w-]+)$/.exec(location.hash);
if (!(linked && go(linked[1]))) {
  const embed = await window.claude?.use?.('embed');
  const request = embed?.input?.();
  const fresh = request && HERE === 'index' && request.page && sessionStorage.getItem('hub-request') !== String(request.id);
  if (fresh) sessionStorage.setItem('hub-request', String(request.id));
  if (request && !(fresh && go(request.page))) {
    const root = document.documentElement;
    if (request.fit) {
      embed.fit?.(true);
      root.classList.add('hub-scrolls');
      addEventListener('click', (e) => { if (e.target.closest?.('.zl-t')) e.stopImmediatePropagation(); }, true);
    }
    if (request.menu) root.classList.add('hub-menu');
    embed.emit?.({ page: HERE, anchor: location.hash.slice(1) });
  }
}
</script>
`;

function build(srcDir, outDir, opts) {
  const ctx = { srcDir, repoRoot: path.resolve(opts.repoRoot || process.cwd()), outsideBase: opts.outsideBase, routes: opts.routes, servedAt: opts.servedAt };
  const r = makeRenderer(ctx);
  const index = parseFrontmatter(fs.readFileSync(path.join(srcDir, 'index.md'), 'utf8')).data;
  const research = isResearch(index.status);
  const stage = research ? 'Research · nothing locked in' : (index.status || 'Draft');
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
<p class="pg-here">You've reached the end of <b>${esc(p.name || p.label)}</b>, page ${at + 1} of ${all.length}.</p>
<div class="pg-two">${prevP ? `<a class="pg-prev" href="${prevP.file}.html" rel="prev"><small>Previous · page ${at} of ${all.length}</small><b>${esc(prevP.name || prevP.label)}</b></a>` : `<span class="pg-prev pg-none"><small>Page 1 of ${all.length}</small><b>Start of the RFC</b></span>`}${nextP
  ? `<a class="pg-next" href="${nextP.file}.html" rel="next"><small>Next · page ${at + 2} of ${all.length}</small><b>${esc(nextP.name || nextP.label)}</b><span>${esc(answers[nextP.file])}</span></a>`
  : `<a class="pg-next" href="${all[0].file}.html"><small>End of the RFC · back to page 1</small><b>${esc(all[0].label)}</b><span>${esc(answers[all[0].file])}</span></a>`}</div>
<ol class="pg-all" aria-label="All pages">${all.map((q, k) => `<li><a href="${q.file}.html"${q.file === p.file ? ' aria-current="page"' : ''}><i>${k + 1}</i>${esc(q.name || q.label)}</a></li>`).join('')}</ol>
</div></nav>`;
    const isIndex = p.file === 'index';
    const header = isIndex
      ? `<header class="hero"><div class="wrap"><div class="kicker">RFC · ${esc(stage)}${pos}</div><h1>${esc(index.title || data.title)}</h1>${index.headline ? `<p class="headline">${esc(index.headline)}</p>` : ''}${statusLine()}</div></header>`
      : `<header class="hero small"><div class="wrap"><div class="kicker">${esc(index.title || '')} · RFC · ${esc(stage)}${pos}</div><h1>${esc(data.title || p.name || p.label)}</h1></div></header>`;
    const tocHtml = toc.length > 2 ? `<nav class="toc" aria-label="On this page">${toc.map((t) => `<a href="#${t.id}">${esc(t.text)}</a>`).join('')}</nav>` : '';
    // Said plainly for search and link previews: what the set is, and which page this is.
    const about = `${index.title || 'This'} is a ${research ? 'research-stage product RFC (a request for comments, or product spec): early thinking, nothing locked in' : 'product RFC (a request for comments, or product spec)'}. This is its ${p.name || p.label} page${answers[p.file] ? `: ${answers[p.file].replace(/[.?!]+$/, '')}` : ''}. One of ${all.length} linked pages with diagrams, tables and sections that open for detail.`.slice(0, 590);
    const page = `<!DOCTYPE html>
<html lang="${esc(index.lang || 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${all.length > 1 ? hubScript(all.filter((q) => q.file !== 'index').map((q) => q.file), p.file) : ''}<title>${isIndex ? esc(index.title || data.title || 'RFC') : `${esc(data.title || p.name || p.label)} · ${esc(index.title || 'RFC')}`}</title>
<meta name="description" content="${esc(about)}">
<meta name="claude:search" content="${esc(about)}">
<style>${BASE_CSS}\n${theme}</style>
</head>
<body>
<nav class="tabs" aria-label="RFC pages"><div class="wrap"><span class="rfc-name">${esc(index.title || 'RFC')}</span>${nav}</div></nav>
${header}
<main class="wrap">${tocHtml}<article>${html}</article></main>
${pager}
<footer class="wrap"><p>${index.footer ? esc(index.footer) + ' · ' : ''}${research && !/nothing (is )?locked in/i.test(index.footer || '') ? 'Research: early thinking, nothing locked in · ' : ''}Rendered from <code>${esc(p.file)}.md</code>. Edit the markdown, not this page.</p></footer>
<script>${NAV_JS}</script>
</body>
</html>
`;
    fs.writeFileSync(path.join(outDir, `${p.file}.html`), page);
  }
  for (const f of fs.readdirSync(srcDir)) {
    if (f.endsWith('.md') || f.startsWith('.') || f === 'diagrams.json' || f.endsWith('.py') || f === '__pycache__') continue; // diagrams.json and the Python that draws the pictures are their source, not page assets
    const from = path.join(srcDir, f);
    if (fs.statSync(from).isFile()) fs.copyFileSync(from, path.join(outDir, f));
    // A folder beside the pages holds reference files (a branch's diff): copied as it is.
    else fs.cpSync(from, path.join(outDir, f), { recursive: true });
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
