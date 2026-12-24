"""One diagram kit for every RFC: same canvas, type scale, colours, arrows and proof tags.

The shared set, on every RFC's Design page, in this order:
  1. system today      lanes('today', ...)      the parts and what flows between them, problems numbered in red
  2. system proposed   lanes('proposed', ...)   the same parts in the same places, each change in the accent colour
  3. journey           journey(mode, ...)       one person, one real record: what they do, what the screen shows, what runs behind it
  4. what we store     data('proposed', ...)    the records and the links between them, new ones in the accent, unbuilt ones dashed
  5. states            states('proposed', ...)  the states a record moves through, and what moves it

Leave a picture out only when the RFC has nothing to show for it, and say so on the page.
Each function returns an SVG string 960 wide; save(dir, name, svg) writes it beside the markdown.
theme(accent, soft, font) applies your brand. Call it before `from kit import *`, so the colour
names you import are your brand's:  import kit; kit.theme('#7C3AED', '#F3EEFD'); from kit import *
Type scale: 16 title, 14 box heading, 13 body, 12 secondary, 11 tags. Weights: 400, 600, 700 only.

Needs Python 3. With Pillow and Segoe UI (Windows), text is measured; anywhere else widths are
estimated. Either way, check the fit before you share:
    node tools/rfc-pages/browser-test.mjs labels <rfc-folder>
A worked set: examples/tempo/rfc-pages/diagrams.py."""
import html, os
try:
    from PIL import ImageFont
except ImportError:  # no Pillow: widths are estimated
    ImageFont = None
e = html.escape
INK, MUT, LN, RED, BLU = '#18181B', '#52525B', '#D4D4D8', '#9B2C2C', '#1466F8'   # BLU is the accent: see theme()
TR, TB, PAN, GRN, TG = '#FFF5F5', '#EAF1FE', '#F7F8FA', '#1C4532', '#F0FFF4'       # TB is the accent's soft tint
W = 960
F1, F2, F3, F4, F5 = 16, 14, 13, 12, 11
PAD = 14
FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
MONO = "'Cascadia Mono', Consolas, ui-monospace, Menlo, monospace"
_FILES = {400: 'segoeui.ttf', 600: 'seguisb.ttf', 700: 'segoeuib.ttf'}
_fc = {}

def tw(s, sz, wt=400):
    """Measured width in px (Segoe UI, the font these render in when shown as an image)."""
    if wt not in _fc:
        try: _fc[wt] = ImageFont.truetype('C:/Windows/Fonts/' + _FILES[wt], 200)
        except Exception: _fc[wt] = None  # no Segoe UI here, or no Pillow
    f = _fc[wt]
    if f is None: return len(s) * sz * (0.56 if wt == 400 else 0.59)
    return f.getlength(s) * sz / 200

def T(x, y, s, sz=F3, w=400, f=INK, a='start', fam=None):
    assert w in _FILES, w
    fa = f' font-family="{fam}"' if fam else ''
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{sz}" font-weight="{w}" fill="{f}" text-anchor="{a}"{fa}>{e(s)}</text>'

def R(x, y, w, h, fl='#FFFFFF', st=LN, rx=8, sw=1, dash=False):
    d = ' stroke-dasharray="5 4"' if dash else ''
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{fl}" stroke="{st}" stroke-width="{sw}"{d}/>'

def P(x, y, n, c=RED, r=10):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" stroke="#FFFFFF" stroke-width="2"/>' + T(x, y + 4.2, str(n), F4, 700, '#FFFFFF', 'middle')

def _path(pts, r=8):
    d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(1, len(pts) - 1):
        (x0, y0), (x, y), (x2, y2) = pts[i - 1], pts[i], pts[i + 1]
        l1 = abs(x - x0) + abs(y - y0); l2 = abs(x2 - x) + abs(y2 - y); q = min(r, l1 / 2, l2 / 2)
        sx = x - (q if x > x0 else -q if x < x0 else 0); sy = y - (q if y > y0 else -q if y < y0 else 0)
        ex = x + (q if x2 > x else -q if x2 < x else 0); ey = y + (q if y2 > y else -q if y2 < y else 0)
        d += f' L{sx:.1f} {sy:.1f} Q{x:.1f} {y:.1f} {ex:.1f} {ey:.1f}'
    return d + f' L{pts[-1][0]:.1f} {pts[-1][1]:.1f}'

def L(pts, c=MUT, head=True, dash=False, sw=1.5):
    """Right-angled line with rounded corners. The head's tip lands exactly on the last point."""
    pts = [tuple(p) for p in pts]; o = ''
    for (ax, ay), (bx, by) in zip(pts, pts[1:]): assert ax == bx or ay == by, ('diagonal', pts)
    if head:
        (x0, y0), (x, y) = pts[-2], pts[-1]; h, w = 8, 4.5
        if x > x0: tri = [(x, y), (x - h, y - w), (x - h, y + w)]; b = (x - h + 1, y)
        elif x < x0: tri = [(x, y), (x + h, y - w), (x + h, y + w)]; b = (x + h - 1, y)
        elif y > y0: tri = [(x, y), (x - w, y - h), (x + w, y - h)]; b = (x, y - h + 1)
        else: tri = [(x, y), (x - w, y + h), (x + w, y + h)]; b = (x, y + h - 1)
        o = '<path d="M' + ' L'.join(f'{a:.1f} {c_:.1f}' for a, c_ in tri) + f' Z" fill="{c}"/>'; pts = pts[:-1] + [b]
    d = ' stroke-dasharray="4 5"' if dash else ''
    return f'<path d="{_path(pts)}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"{d}/>' + o

def _greedy(s, wpx, sz, wt):
    out = []; line = ''
    for w in s.split(' '):
        t = (line + ' ' + w).strip()
        if not line or tw(t, sz, wt) * 1.03 <= wpx: line = t
        else: out.append(line); line = w
    if line: out.append(line)
    return out

def wrap(s, wpx, sz=F3, wt=400):
    """Fewest lines that fit, then balanced so no line is left with one stray word."""
    out = _greedy(s, wpx, sz, wt)
    if len(out) > 1:
        lo, hi = max(tw(w, sz, wt) for w in s.split(' ')) * 1.03, wpx
        for _ in range(12):
            m = (lo + hi) / 2
            if len(_greedy(s, m, sz, wt)) == len(out): hi = m
            else: lo = m
        out = _greedy(s, hi, sz, wt)
    for l in out: assert tw(l, sz, wt) <= wpx + 2, ('too wide', l, wpx)
    return out

def para(x, y, s, wpx, sz=F3, wt=400, f=INK, lh=18, a='start'):
    ls = wrap(s, wpx, sz, wt)
    return ''.join(T(x, y + i * lh, l, sz, wt, f, a) for i, l in enumerate(ls)), len(ls) * lh

KIND = {'n': ('#FFFFFF', LN, INK), 'r': (TR, RED, RED), 'b': (TB, BLU, BLU), 'g': (TG, '#2F855A', GRN), 'q': (PAN, LN, MUT)}

def theme(accent=None, soft=None, font=None):
    """Your brand: the accent for what changes, its soft tint for fills, and the font stack. Call once, before drawing."""
    global BLU, TB, FONT
    if accent: BLU = accent
    if soft: TB = soft
    if font: FONT = font
    KIND['b'] = (TB, BLU, BLU)

def box_h(w, t, sub=''):
    return len(wrap(t, w - 2 * PAD, F2, 600)) * 19 + (len(wrap(sub, w - 2 * PAD, F4)) * 17 if sub else 0) + 26

def box(x, y, w, h, t, sub='', k='n', dash=False, top=False):
    """Heading (14/600) and an optional secondary line (12). Centred vertically unless top=True."""
    fl, st, c = KIND[k]
    o = R(x, y, w, h, fl, st, dash=dash)
    tl = wrap(t, w - 2 * PAD, F2, 600); sl = wrap(sub, w - 2 * PAD, F4) if sub else []
    th = len(tl) * 19 + len(sl) * 17; ty = y + (13 if top else (h - th) / 2) + 14
    assert th + 20 <= h + 0.5, ('box too short', t, h, th)
    for i, l in enumerate(tl): o += T(x + PAD, ty + i * 19, l, F2, 600, c)
    for i, l in enumerate(sl): o += T(x + PAD, ty + len(tl) * 19 + i * 17 - 1, l, F4, 400, MUT)
    return o

def panel(x, y, w, h, t):
    return R(x, y, w, h, PAN, 'none', 12) + T(x + PAD, y + 25, t, F4, 600, MUT)

def head(mode, title, pills):
    """Chip, one-sentence title, then one row of proof tags. Returns (svg, height)."""
    lab = {'today': 'Today', 'proposed': 'Proposed'}[mode]
    fl, c = (TR, RED) if mode == 'today' else (TB, BLU)
    cw = tw(lab, F4, 700) + 28
    assert cw + 14 + tw(title, F1, 700) <= W, ('title too long', title)
    o = R(0, 0, cw, 26, fl, 'none', 13) + T(cw / 2, 17.2, lab, F4, 700, c, 'middle') + T(cw + 14, 18.6, title, F1, 700)
    x = 0; y = 40
    for kind, txt in pills:
        wt = 600 if kind == 'u' else 400; pw = tw(txt, F5, wt) + 24
        if x + pw > W: x = 0; y += 30
        o += R(x, y, pw, 22, '#FFFFFF', MUT if kind == 'u' else LN, 11, 1, kind == 'u') + T(x + pw / 2, y + 14.8, txt, F5, wt, INK, 'middle')
        x += pw + 8
    return o, y + 40

def legend(y, items, cols=3):
    """items: (mark, colour, text, small). One rule, then marks with their meaning. Returns (svg, height)."""
    cw = W / cols; o = f'<path d="M0 {y:.1f}H{W}" stroke="{LN}"/>'; y += 30; rowh = 0; top = y
    for i, (n, c, t, small) in enumerate(items):
        cx = (i % cols) * cw
        if i % cols == 0 and i: y += rowh + 14; rowh = 0
        ls = wrap(t, cw - 54, F3); ss = wrap(small, cw - 54, F4) if small else []
        o += P(cx + 10, y - 4.5, n, c)
        for j, l in enumerate(ls): o += T(cx + 30, y + j * 18, l, F3)
        for j, l in enumerate(ss): o += T(cx + 30, y + len(ls) * 18 + j * 16, l, F4, 400, MUT)
        rowh = max(rowh, len(ls) * 18 + len(ss) * 16)
    return o, (y - top) + rowh + 24

def S(h, body, label):
    return (f'<svg viewBox="-1 -1 {W + 2} {h + 2:.0f}" width="{W + 2}" height="{h + 2:.0f}" role="img" aria-label="{e(label)}" xmlns="http://www.w3.org/2000/svg" '
            f'style="font-family:{FONT}" fill="{INK}"><rect x="-1" y="-1" width="{W + 2}" height="{h + 2:.0f}" fill="#FFFFFF"/>{body}</svg>')

def note_(y, note, x=0):
    if not note: return '', 0
    p, ph = para(x, y + 22, note, W - x, F4, 400, MUT, 17)
    return p, ph + 14

# ---------------------------------------------------------------- journey
def journey(mode, title, pills, who, steps, outcome, label, note='', empty='Nothing yet'):
    """steps: dict(name, do, see, ref, sys, k=(kdo, ksee, ksys)). Rows: the person, the screen, behind it."""
    o, y = head(mode, title, pills)
    gut = 124; n = len(steps); gap = 12; cw = (W - gut - (n - 1) * gap) / n; tx = cw - 2 * PAD
    for i, s in enumerate(steps):                      # numbered step names, joined by arrows
        x = gut + i * (cw + gap); ax = x + 32 + tw(s['name'], F3, 600) + 10; bx = x + cw + gap - 5
        o += P(x + 11, y + 11, i + 1, INK, 11) + T(x + 32, y + 15.5, s['name'], F3, 600)
        assert ax <= x + cw, ('step name too long', s['name'])
        if i < n - 1 and bx - ax >= 18: o += L([(ax, y + 11), (bx, y + 11)], LN)
    y += 36
    for r, (rl, key) in enumerate([(who, 'do'), ('The screen', 'see'), ('Behind it', 'sys')]):
        see = key == 'see'
        def need(s):
            if not s[key]: return 0
            return len(wrap(s[key], tx, F2 if see else F3, 600 if see else 400)) * (19 if see else 18) + 26 + (17 * len(wrap(s['ref'], tx, F4)) if see and s.get('ref') else 0)
        h = max(need(s) for s in steps)
        assert tw(rl, F4, 600) <= gut - 10, rl
        o += T(0, y + 27, rl, F4, 600, MUT)
        for i, s in enumerate(steps):
            x = gut + i * (cw + gap); k = s['k'][r]; fl, st, tc = KIND[k]
            if not s[key]:
                o += R(x, y, cw, h, PAN, 'none') + T(x + PAD, y + 27, empty, F3, 400, MUT); continue
            o += R(x, y, cw, h, fl, st, dash=s.get('dash', (0, 0, 0))[r])
            if see:
                p, ph = para(x + PAD, y + 27, s[key], tx, F2, 600, tc if k != 'n' else INK, 19); o += p
                if s.get('ref'): o += para(x + PAD, y + 27 + ph - 1, s['ref'], tx, F4, 400, MUT, 17)[0]
            else:
                p, ph = para(x + PAD, y + 27, s[key], tx, F3, 400, INK if key == 'do' or k == 'n' else tc, 18); o += p
        y += h + 10
    y += 2
    fl, st, tc = KIND['r' if mode == 'today' else 'b']
    o += T(0, y + 27, 'So', F4, 600, MUT) + R(gut, y, W - gut, 44, fl, st) + T(gut + PAD, y + 27, outcome, F2, 600, tc)
    assert tw(outcome, F2, 600) <= W - gut - 2 * PAD, outcome
    y += 44
    p, ph = note_(y, note, gut)
    return S(y + ph + 2, o + p, label)

# ---------------------------------------------------------------- states
def states(mode, title, pills, chain, moves, sides, label, side_title='Side states', note='', gap=110):
    """chain: list of state or [state, state] (a split). state = (name, sub, kind, dash). All boxes share one height."""
    o, y = head(mode, title, pills)
    n = len(chain); gaps = gap if isinstance(gap, list) else [gap] * (n - 1); bw = (W - sum(gaps)) / n; sg = 12; xs = [i * bw + sum(gaps[:i]) for i in range(n)]
    sh = lambda st: box_h(bw, st[0], st[1])
    H = 0
    for c in chain:
        H = max(H, (max(sh(s) for s in c) * len(c) + sg * (len(c) - 1)) if isinstance(c, list) else sh(c))
    mid = y + H / 2
    for i, c in enumerate(chain):
        x = xs[i]; gap = gaps[min(i, n - 2)]
        if isinstance(c, list):
            h = (H - sg * (len(c) - 1)) / len(c)
            for j, s in enumerate(c):
                yy = y + j * (h + sg); o += box(x, yy, bw, h, s[0], s[1], s[2], s[3], True)
                o += L([(x - 20, mid), (x - 20, yy + h / 2), (x - 3, yy + h / 2)], MUT)
        else:
            o += box(x, y, bw, H, c[0], c[1], c[2], c[3], True)
        if i < n - 1:
            sp = isinstance(chain[i + 1], list); x1 = x + bw + 3; x2 = x + bw + gap - 3
            lw = gap - (28 if sp else 16); lx = x + bw + (gap - 20) / 2 if sp else x + bw + gap / 2
            o += L([(x1, mid), (x2 - 17, mid)], MUT, False) if sp else L([(x1, mid), (x2, mid)], MUT)
            ls = wrap(moves[i], lw, F4)
            assert len(ls) <= 2, ('label too long', moves[i], ls)
            for j, l in enumerate(ls): o += T(lx, mid - 9 - (len(ls) - 1 - j) * 15, l, F4, 400, INK, 'middle')
    y += H + 24
    if sides:
        o += T(0, y + 12, side_title, F4, 600, MUT); y += 24
        sw = (W - (len(sides) - 1) * 14) / len(sides); hh = max(box_h(sw, s[0], s[1]) for s in sides)
        for i, s in enumerate(sides): o += box(i * (sw + 14), y, sw, hh, s[0], s[1], s[2], s[3], True)
        y += hh
    p, ph = note_(y, note)
    return S(y + ph + 2, o + p, label)

# ---------------------------------------------------------------- data
def data(mode, title, pills, cols, links, label, note=''):
    """cols: columns of entities dict(name, tag, note, fields=[(text, new)]). links: (a, b, label, dash, colour)."""
    o, y = head(mode, title, pills)
    n = len(cols); gap = 72; cw = (W - (n - 1) * gap) / n; pos = {}; maxy = y; eg = 28
    for ci, col in enumerate(cols):
        x = ci * (cw + gap); yy = y
        for ei, en in enumerate(col):
            nl = wrap(en['note'], cw - 2 * PAD, F4) if en.get('note') else []
            pr = en.get('prose'); fl_ = [wrap(f, cw - 2 * PAD - 12, F4) if pr else [f] for f, _ in en['fields']]
            assert tw(en['name'], F2, 600) <= cw - 2 * PAD, ('entity name too long', en['name'])
            h = 58 + len(nl) * 16 + (8 if nl and en['fields'] else 0) + (sum(len(l) * 16 + 5 for l in fl_) if pr else len(en['fields']) * 19) + 8
            new = en['tag'] == 'New'; live = en['tag'] != 'As today'; fl, st, tc = KIND['b' if new else 'n']
            o += R(x, yy, cw, h, fl, st) + T(x + PAD, yy + 27, en['name'], F2, 600, tc)
            t_w = tw(en['tag'], F5, 600) + 16
            o += R(x + PAD, yy + 36, t_w, 18, '#FFFFFF' if live else PAN, BLU if live else LN, 9) + T(x + PAD + t_w / 2, yy + 48.8, en['tag'], F5, 600, BLU if live else MUT, 'middle')
            fy = yy + 72
            for l in nl: o += T(x + PAD, fy, l, F4, 400, MUT); fy += 16
            if nl and en['fields']: fy += 8
            for (f, isnew), ls in zip(en['fields'], fl_):
                if pr:
                    o += f'<circle cx="{x + PAD + 3:.1f}" cy="{fy - 4:.1f}" r="2" fill="{BLU if isnew else MUT}"/>'
                    for l in ls: o += T(x + PAD + 12, fy, l, F4, 400, INK if isnew else MUT); fy += 16
                    fy += 5
                else:
                    o += T(x + PAD, fy, f, F4, 600 if isnew else 400, BLU if isnew else MUT, 'start', MONO); fy += 19
            pos[(ci, ei)] = (x, yy, cw, h); yy += h + eg
        maxy = max(maxy, yy - eg)
    for a, b, lab, dash, lc, *rv in links:
        rv = bool(rv and rv[0])
        ax, ay, aw, ah = pos[a]; bx, by, bw_, bh = pos[b]
        assert tw(lab, F4) <= (gap if a[0] != b[0] else cw / 2) - 8, ('link label too long', lab)
        if a[0] == b[0]:                                  # same column: straight down
            o += L([(ax + aw / 2, ay + ah + 3), (bx + bw_ / 2, by - 3)], lc, True, bool(dash))
            o += T(ax + aw / 2 + 10, (ay + ah + by) / 2 + 4, lab, F4, 400, INK)
        else:                                             # across columns: straight wherever the boxes overlap
            x1 = ax + aw + 3; x2 = bx - 3; mx = (x1 + x2) / 2; lo = max(ay, by) + 22; hi = min(ay + ah, by + bh) - 22
            if lo <= hi:
                y1 = min(max(ay + 45, lo), hi); o += L([(x1, y1), (x2, y1)][::-1 if rv else 1], lc, True, bool(dash)); ly = y1
            else:
                y1 = ay + min(ah / 2, 45); y2 = by + min(bh / 2, 45); o += L([(x1, y1), (mx, y1), (mx, y2), (x2, y2)][::-1 if rv else 1], lc, True, bool(dash)); ly = min(y1, y2)
            o += T(mx, ly - 8, lab, F4, 400, INK, 'middle')
    p, ph = note_(maxy, note)
    return S(maxy + ph + 2, o + p, label)

# ---------------------------------------------------------------- lanes (system pictures)
def lanes(mode, title, pills, cols, links, leg, label, rows=3, g=22, note='', legcols=3):
    """cols: [(lane title, width, [dict(r, span, t, sub, k, dash, pin, pc)])]. links: ((col, i), (col, i), colour, dash).
    Every lane shares one row grid, so links between lanes run straight wherever the boxes line up."""
    o, y = head(mode, title, pills); lg = 20
    assert abs(sum(w for _, w, _ in cols) + lg * (len(cols) - 1) - W) < 1, 'lane widths'
    h = 0
    for _, w, bs in cols:
        for b in bs:
            sp = b.get('span', 1); h = max(h, (box_h(w - 2 * PAD, b['t'], b.get('sub', '')) - g * (sp - 1)) / sp)
    ph = 42 + rows * h + (rows - 1) * g + 20; ys = [y + 42 + i * (h + g) for i in range(rows)]
    x = 0; pos = {}; pins = ''
    for ci, (t, w, bs) in enumerate(cols):
        o += panel(x, y, w, ph, t)
        for bi, b in enumerate(bs):
            sp = b.get('span', 1); by = ys[b['r']]; bh = sp * h + (sp - 1) * g
            o += box(x + PAD, by, w - 2 * PAD, bh, b['t'], b.get('sub', ''), b.get('k', 'n'), b.get('dash', False))
            pos[(ci, bi)] = (x + PAD, by, w - 2 * PAD, bh)
            if b.get('pin') is not None: pins += P(x + w - PAD, by, b['pin'], b.get('pc', RED))
        x += w + lg
    for a, b, c, dash in links:
        ax, ay, aw, ah = pos[a]; bx, by, bw_, bh = pos[b]
        if a[0] == b[0]:
            o += L([(ax + aw / 2, ay + ah + 3), (ax + aw / 2, by - 3)], c, True, dash)
        else:
            x1 = ax + aw + 3; x2 = bx - 3; mx = (x1 + x2) / 2; y1 = ay + ah / 2; y2 = by + bh / 2
            if by + 18 <= y1 <= by + bh - 18: o += L([(x1, y1), (x2, y1)], c, True, dash)
            elif ay + 18 <= y2 <= ay + ah - 18: o += L([(x1, y2), (x2, y2)], c, True, dash)
            else: o += L([(x1, y1), (mx, y1), (mx, y2), (x2, y2)], c, True, dash)
    o += pins; y += ph
    lgd, lh = legend(y + 24, leg, legcols)
    p, pp = note_(y + 24 + lh - 10, note)
    return S(y + 24 + lh + (pp - 10 if note else 0), o + lgd + p, label)

def save(d, name, svg):
    os.makedirs(d, exist_ok=True); open(os.path.join(d, name + '.svg'), 'w', encoding='utf8', newline='\n').write(svg)
