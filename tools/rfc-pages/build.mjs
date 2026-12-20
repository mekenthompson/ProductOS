#!/usr/bin/env node
/**
 * RFC page set: markdown for agents, HTML for humans.
 *
 * Renders a folder of RFC pages written in markdown (index.md, customers.md,
 * design.md, screens.md, plan.md, decisions.md, evidence.md) into a linked,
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
 *     exactly "build", "preview" or "live" become coloured bars.
 *   - A table whose first header cell is "Flow" (Flow | Today | After) renders as the user flow,
 *     today and after, side by side: one step per row, steps that change are highlighted. A last
 *     row labelled "Result" becomes each side's outcome line.
 *   - A table whose first header cell is "Stat" (Stat | Meaning) renders as number cards.
 *   - A table whose first header cell is "Role" (Role | Confirm | Where) renders as cards, one
 *     per role, saying what that reader confirms and where.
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

// ---------------------------------------------------------------------------
// The page-set contract: page order, labels and the headings each page needs.
// ---------------------------------------------------------------------------
export const PAGES = [
  { file: 'index', label: 'Overview', required: true, headings: [
    'Summary', 'The job this serves', 'Today and after', 'What changes', 'When, and what each step unlocks',
    'Decisions we need', 'Doors and risks', 'Next steps, and what each role checks'] },
  { file: 'customers', label: 'Customers', required: true, headings: [
    'The problem in one real example', 'Who asked, and how strongly', "How many, and what's at stake",
    'What customers need', 'Asked for, but not in this work'] },
  { file: 'design', label: 'Design', required: true, headings: [
    'How it works, today and proposed', 'Decisions to challenge', 'How it fails for the user', 'Lines we hold',
    'Risks', 'Spec', "What we deliberately don't build"] },
  { file: 'screens', label: 'Screens', required: false, headings: ['How to read these screens'] },
  { file: 'plan', label: 'Plan', required: true, headings: [
    'Phases and dates', 'Acceptance criteria', 'What customers see', 'The working example', 'What could move the dates'] },
  { file: 'decisions', label: 'Decisions', required: true, headings: [
    'Decision log', 'Success measures', "Who's told what, and when"] },
  { file: 'evidence', label: 'Evidence', required: true, headings: [
    'Key numbers', 'Assumptions and gaps', 'Sources', 'Related'] },
];
const STATUS_FIELDS = ['status', 'owner', 'approver', 'advances', 'serves', 'tracker'];
const BADGES = {
  'live': 'live', 'in testing': 'test', 'built, off': 'off', 'working example': 'example',
  'mock-up': 'mock', 'proposed': 'proposed', 'decided': 'live', 'open': 'open', 'waiting': 'off',
  'one-way': 'oneway', 'two-way': 'twoway',
};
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
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, alt, src) => `<img src="${link(src)}" alt="${alt}">`);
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
    const timeline = kind === 'timeline';
    const th = head.map((c) => `<th>${inline(c)}</th>`).join('');
    const tr = body.map((r) => `<tr>${head.map((_, i) => {
      const c = r[i] ?? '';
      const bar = timeline && /^(build|preview|live)$/i.test(c);
      return bar ? `<td class="bar bar-${c.toLowerCase()}"><span>${esc(c)}</span></td>` : `<td>${badge(c)}</td>`;
    }).join('')}</tr>`).join('');
    const thead = head.every((c) => !c) ? '' : `<thead><tr>${th}</tr></thead>`;
    return `<div class="table-wrap"><table class="${timeline ? 'timeline' : ''}">${thead}<tbody>${tr}</tbody></table></div>`;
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
          figs.push(`<figure><img src="${link(m[2])}" alt="${esc(m[1])}">${m[3] ? `<figcaption>${inline(m[3])}</figcaption>` : ''}</figure>`);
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
  const files = new Set(fs.readdirSync(srcDir));
  for (const p of PAGES) {
    if (!files.has(`${p.file}.md`)) {
      if (p.required) errors.push(`${p.file}.md is missing (the ${p.label} page).`);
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
      const href = m[1].split('#')[0];
      if (!href || /^(https?:|mailto:|\/)/.test(href)) continue;
      if (!fs.existsSync(path.resolve(srcDir, href))) errors.push(`${p.file}.md: link target not found: ${m[1]}`);
    }
    const tables = tablesIn(body);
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
    const open = body.replace(/^>\s*\[!DETAIL\][\s\S]*?(?=\n(?!>)|$)/gm, '').replace(/^\|.*$/gm, '');
    const words = open.split(/\s+/).filter(Boolean).length;
    const budget = BUDGETS[p.file];
    if (budget && words > budget) warn.push(`${p.file}.md: about ${words} words outside tables and Detail blocks (budget ${budget}). Fold detail into "> [!DETAIL]" blocks or move it to its home page.`);
    if (p.file === 'index') {
      for (const f of STATUS_FIELDS) if (!data[f]) errors.push(`index.md: frontmatter needs the Status field "${f}".`);
      if (!data.headline) errors.push('index.md: frontmatter needs a one-sentence "headline" on what changes for the customer.');
      if (data.status && !/^draft$/i.test(data.status) && !data.approval_date) errors.push('index.md: past Draft, "approval_date" is required.');
      if (!tables.some((t) => t.head[0] === 'tile')) errors.push('index.md: the Summary needs a tiles table (Tile | Answer | Detail).');
      const flow = tables.find((t) => t.head[0] === 'flow');
      if (!flow) errors.push('index.md: "Today and after" needs a Flow table (Flow | Today | After), one row per step.');
      else if (!flow.body.some((r) => (r[1] || '') !== (r[2] || ''))) errors.push('index.md: the Flow table shows no step that changes.');
      const unlock = tables.find((t) => t.head.some((c) => c.includes('who it unlocks')));
      if (!unlock) errors.push('index.md: "What each step unlocks" needs a table with a "Who it unlocks" column, one row per step.');
      if (!/serves|job[ -]spec/i.test((body.split(/^## The job this serves/m)[1] || '').split(/^## /m)[0])) errors.push('index.md: "The job this serves" should link the Job Spec it serves.');
      if (!/^!\[/m.test((body.split(/^## Today and after/m)[1] || '').split(/^## /m)[0])) warn.push('index.md: "Today and after" has no diagram. Draw the mechanism today and after (see Writing an RFC, "Diagrams").');
      if (!tables.some((t) => t.head[0] === 'role')) errors.push('index.md: "Check it by role" needs a Role table (Role | Confirm | Where).');
      if (!/\[(one-way|two-way)\]/i.test(body)) errors.push('index.md: "Doors and risks" needs at least one choice marked [one-way] or [two-way].');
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
        if (ac.body.length < 4) warn.push(`plan.md: only ${ac.body.length} acceptance criteria; most projects need 8 to 12.`);
        if (ac.body.length > 16) warn.push(`plan.md: ${ac.body.length} acceptance criteria; rows may be too granular.`);
      }
      const phases = tables.find((t) => t.head.includes('exit criteria') && t.head.includes('rollback'));
      if (!phases) errors.push('plan.md: "What customers see" needs the phase table with Exit criteria and Rollback columns.');
    }
    if (p.file === 'decisions') {
      const log = tables.find((t) => t.head.some((c) => c.includes('owner')) && t.head.some((c) => c.includes('due') || c.includes('by when')));
      if (!log) errors.push('decisions.md: the decision log needs Owner and Due columns.');
    }
    if (p.file === 'screens') {
      const cards = [...body.matchAll(/^###\s+(.*)$/gm)];
      if (!cards.length) warn.push('screens.md: no screen cards (### headings) yet.');
      for (const c of cards) if (!/^\s*\[(live|in testing|built, off|working example|mock-up|proposed)\]/i.test(c[1])) errors.push(`screens.md: card "${c[1]}" needs a status: [live], [working example], [mock-up] or [proposed].`);
    }
  }
  return { errors, warn };
}

// ---------------------------------------------------------------------------
// Build.
// ---------------------------------------------------------------------------
const BUDGETS = { index: 900, customers: 1200, design: 1500, plan: 1200, decisions: 800, evidence: 400 };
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

  const statusLine = () => {
    const f = (k, label, href) => index[k] ? `<span><b>${label}</b> ${href && index[href] ? `<a href="${esc(r.link(index[href]))}">${esc(index[k])}</a>` : esc(index[k])}</span>` : '';
    return `<div class="status">${f('status', 'Status')}${f('owner', 'Owner')}${f('approver', 'Approver')}${f('approval_date', 'Approved')}${f('advances', 'Advances')}${f('serves', 'Serves', 'serves_link')}${f('tracker', 'Tracker', 'tracker_link')}</div>`;
  };

  for (const p of all) {
    const src = fs.readFileSync(path.join(srcDir, `${p.file}.md`), 'utf8');
    const { data, body } = parseFrontmatter(src);
    const { html, toc } = r.blocks(stripComments(body).replace(/^\s*#\s+.*\r?\n/, ''));
    const nav = all.map((q) => `<a href="${q.file}.html"${q.file === p.file ? ' aria-current="page"' : ''}>${esc(q.label)}</a>`).join('');
    const isIndex = p.file === 'index';
    const header = isIndex
      ? `<header class="hero"><div class="wrap"><div class="kicker">RFC · ${esc(index.status || 'Draft')}</div><h1>${esc(index.title || data.title)}</h1>${index.headline ? `<p class="headline">${esc(index.headline)}</p>` : ''}${statusLine()}</div></header>`
      : `<header class="hero small"><div class="wrap"><div class="kicker">${esc(index.title || '')} · RFC · ${esc(index.status || 'Draft')}</div><h1>${esc(data.title || p.label)}</h1></div></header>`;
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
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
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
  const { errors, warn } = opts.noCheck ? { errors: [], warn: [] } : check(srcDir);
  for (const w of warn) console.warn(`warn  ${w}`);
  for (const e of errors) console.error(`fail  ${e}`);
  if (errors.length) { console.error(`\n${errors.length} rule(s) failed. Fix the markdown, then run again.`); process.exit(1); }
  if (opts.checkOnly) { console.log(`ok    ${path.relative(process.cwd(), srcDir) || '.'} passes the page-set checks.`); process.exit(0); }
  const n = build(srcDir, path.resolve(out), opts);
  console.log(`ok    ${n} page(s) written to ${path.relative(process.cwd(), path.resolve(out)) || '.'}`);
}
