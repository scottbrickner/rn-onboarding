"""Shared build steps for every deck generated from the PCO shell (tools/shell.html).

Each tools/make_<deck>.py is now just that deck's settings plus its own one-off edits.
Rebuild everything, or check that the committed HTML matches a rebuild:

    python3 tools/deckkit.py all            # rebuild pac, pacer, zoll, glycemic, pco, lab
    python3 tools/deckkit.py check          # rebuild to a temp folder and compare, no writes

Merged 2026-12-15 from the copy-pasted code in make_pac / make_pacer / make_zoll / make_glycemic.
"""
import base64, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SHELL = os.path.join(HERE, 'shell.html')
CW = 'https://scottbrickner.github.io/crowd-work/'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700;900&family=Montserrat:wght@700;800&family=Oswald:wght@700&display=swap" rel="stylesheet">')
LIVE_TAGS = '<script src="vendor/qrcode.js"></script><script src="live.js"></script>'
OLD_HINT = '<div class="hint">Space/→ reveal · ← back · M menu · A all · P phones · S score</div>'


def webp_uri(*p):
    return 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(HERE, *p), 'rb').read()).decode()


class Deck:
    """The shell as a string, with checked one-shot replacements."""

    def __init__(self, shell, subs=None, encoding='utf-8'):
        self.s = open(shell, encoding=encoding).read()
        self.subs = subs or {}          # placeholder -> value, applied to every file read with rd()
        self.encoding = encoding

    def rep(self, a, b, n=1):
        assert self.s.count(a) == n, (a[:80], self.s.count(a))
        self.s = self.s.replace(a, b)

    def rd(self, *p):
        t = open(os.path.join(HERE, *p), encoding='utf-8').read()
        for k, v in self.subs.items():
            t = t.replace(k, v)
        return t

    # --- the steps the Swiss Grid primers share -------------------------------------------
    def title(self, text, search=None, fonts=True):
        meta = '<meta name="claude:search" content="%s">' % search if search else ''
        self.rep('<title>Crowd Warm-Up</title>', '<title>%s</title>' % text + meta + (FONTS if fonts else ''))

    def kick(self, deck):
        self.rep('<div class="kick">🩺 Emergency Response</div>', '<div class="kick">%s</div>' % deck['kick'])

    def pill(self, html):
        self.rep('<span class="pill">Keck · PCO</span>', html)

    def footer(self, text):
        self.rep('Content: Keck Emergency Response (PCO) — activation per Keck policy; AHA BLS.', text)

    def swiss_rail(self):
        self.rep('<div class="card"></div>', '<div class="rail"><div class="eb"></div><div class="ix"></div><div class="tk"></div></div>'
                 '<div class="rdiv"></div><div class="topbar"></div><div class="pstrip"></div><div class="card"></div>')

    def hint(self, keys, offline=False, phones=True):
        self.rep(OLD_HINT, '<div class="hint">%s%s</div>' % (keys, '' if offline or not phones else ' · P phones'))

    def css(self, text):
        self.rep('</style></head>', text + '</style></head>')

    def deck_json(self, deck, pre_js=''):
        a = self.s.index('<script>window.DECK=')
        b = self.s.index('</script>', a)
        pre = '<script>' + pre_js + '</script>' if pre_js else ''
        self.s = self.s[:a] + pre + '<script>window.DECK=' + json.dumps(deck, ensure_ascii=False) + ';' + self.s[b:]

    def controller(self, js):
        a = self.s.index('  function max(s){'); b = self.s.index('  function go(k,toEnd)')
        self.s = self.s[:a] + js + self.s[b:]

    def plain_menu_labels(self):
        """Menu buttons show the label only (the slide's emoji is dropped)."""
        self.rep("b.innerHTML='<span class=\"n\">'+(k+1)+' · '+(s.sec||'')+'</span><span class=\"l\">'+s.e+' '+label(s)+'</span>';",
                 "b.innerHTML='<span class=\"n\">'+(k+1)+' · '+(s.sec||'')+'</span><span class=\"l\">'+label(s)+'</span>';")

    def live(self, offline=False):
        """The one canonical live layer lives in crowd-work (same origin, so rooms carry across repos)."""
        if offline:
            self.rep(LIVE_TAGS, '')
            self.css('.pbtn,.bbtn{display:none!important}')
        else:
            self.rep(LIVE_TAGS, '<script>window.CW_JOIN=%r;</script><script src="%svendor/qrcode.js"></script><script src="%slive.js?v=4"></script>'
                     % (CW + 'join.html', CW, CW))

    def write(self, out):
        open(out, 'w', encoding=self.encoding).write(self.s)
        print('wrote', out, len(self.s), 'bytes')


def args(argv, n_in):
    """make_<deck>.py CLI: <shell> [deck.json] <out> [--offline]"""
    pos = [a for a in argv if not a.startswith('--')]
    if len(pos) != n_in + 1:
        sys.exit('usage: <shell.html>%s <out.html> [--offline]' % (' <deck.json>' if n_in == 2 else ''))
    return pos, '--offline' in argv


# Every generated page, with the exact command that builds it.
BUILDS = [
    ('pac.html', ['make_pac.py', 'shell.html', 'pac-deck.json']),
    ('pacer.html', ['make_pacer.py', 'shell.html', 'pacer-deck.json']),
    ('zoll.html', ['make_zoll.py', 'shell.html', 'zoll-deck.json']),
    ('glycemic.html', ['make_glycemic.py', 'shell.html', 'glycemic-deck.json']),
    ('pco.html', ['make_pco.py', 'shell.html']),
    ('lab.html', ['make_lab.py']),
]


def build_all(outdir):
    for page, cmd in BUILDS:
        full = [sys.executable, os.path.join(HERE, cmd[0])] + [os.path.join(HERE, c) for c in cmd[1:]] + [os.path.join(outdir, page)]
        subprocess.run(full, check=True, stdout=subprocess.DEVNULL)


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else ''
    if what == 'all':
        build_all(ROOT)
        print('rebuilt', ', '.join(p for p, _ in BUILDS))
    elif what == 'check':
        with tempfile.TemporaryDirectory() as t:
            build_all(t)
            bad = [p for p, _ in BUILDS if open(os.path.join(t, p), 'rb').read() != open(os.path.join(ROOT, p), 'rb').read()]
        print('all match' if not bad else 'differ from a rebuild: ' + ', '.join(bad))
        sys.exit(1 if bad else 0)
    else:
        sys.exit(__doc__)
