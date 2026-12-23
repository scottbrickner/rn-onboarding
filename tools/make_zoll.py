"""Build zoll.html (ZOLL R Series + X Series primer) from the PCO shell.

    python3 tools/make_zoll.py <crowd-warmup.html> tools/zoll-deck.json zoll.html [--offline]

Forked from make_pacer.py: same shell, menu, keys and live layer, Swiss Grid (KECK mode) from
tools/pacer/pacer.css plus tools/zoll/zoll.css. Swaps in tools/zoll/controller.js (scenario + race,
debrief, live device and pads slide types) and inlines tools/zoll/monitor.js and tools/zoll/device.js.
?len=full gives the 60-minute run; the default is the 45-minute core. --offline drops the live layer.
Also writes zoll-join.html next to the output (from tools/zoll/join.html + the deck's "team" data): the one
phone page P's QR opens. Everyone votes there; Team R / Team X Leaders also get each run's tasks or locks.
tools/zoll/team.js is the deck side (writes the room state on scenario slides, reads the Leaders' progress).
Don't hand-edit zoll.html; edit these files and regenerate.
"""
import base64, json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
src = open(sys.argv[1], encoding='utf-8').read()
deck = json.load(open(sys.argv[2], encoding='utf-8'))
out = sys.argv[3]
offline = '--offline' in sys.argv
uri = lambda n: 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(here, 'zoll', n), 'rb').read()).decode()
IMG = {'__R_URI__': uri('r.webp'), '__X_URI__': uri('x.webp'), '__ONESTEP_URI__': uri('onestep.webp'), '__PROPADZ_URI__': uri('propadz.webp')}
def rd(*p):
    t = open(os.path.join(here, *p), encoding='utf-8').read()
    for k, v in IMG.items(): t = t.replace(k, v)
    return t
s = src
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep('<title>Crowd Warm-Up</title>', '<title>ZOLL R Series + X Series Primer · Keck Critical Care</title>'
    '<meta name="claude:search" content="A live onboarding deck for new-hire nurses on two defibrillator models. Two teams race on real devices through scenarios on one mock patient while the projector shows a patient monitor, a running clock and milestone lanes, then a debrief compares the teams with split times and a critical-action checklist. Includes interactive drawings of both device faces. Swiss-grid slides in deep red and white.">'
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700;900&family=Montserrat:wght@700;800&family=Oswald:wght@700&display=swap" rel="stylesheet">')
rep('<div class="kick">🩺 Emergency Response</div>', '<div class="kick">%s</div>' % deck['kick'])
rep('<span class="pill">Keck · PCO</span>', '<span class="pill tpill">45 MIN</span>')
rep('Content: Keck Emergency Response (PCO) — activation per Keck policy; AHA BLS.',
    'Keck Medicine of USC · Critical Care Education · ZOLL R + X primer · NASP03, NA10-104A.1, NA10-129B, CP3-114, R + X Operator\'s Guides · mock patient · not a skill validation')
rep('<div class="card"></div>', '<div class="rail"><div class="eb"></div><div class="ix"></div><div class="tk"></div></div><div class="rdiv"></div><div class="topbar"></div><div class="pstrip"></div><div class="card"></div>')
rep('<div class="hint">Space/→ reveal · ← back · M menu · A all · P phones · S score</div>',
    '<div class="hint">F facilitator · G clock · R/X lanes · N cue · V checklist · M menu' + ('' if offline else ' · P phones') + '</div>')
rep('</style></head>', rd('pacer', 'pacer.css') + rd('zoll', 'zoll.css') + '</style></head>')

start = s.index('<script>window.DECK=')
end = s.index('</script>', start)
s = s[:start] + '<script>' + rd('zoll', 'monitor.js') + rd('zoll', 'device.js') + '</script><script>window.DECK=' + json.dumps(deck, ensure_ascii=False) + ';' + s[end:]

a = s.index('  function max(s){'); b = s.index('  function go(k,toEnd)')
s = s[:a] + rd('zoll', 'controller.js') + rd('zoll', 'team.js') + s[b:]
rep("b.innerHTML='<span class=\"n\">'+(k+1)+' · '+(s.sec||'')+'</span><span class=\"l\">'+s.e+' '+label(s)+'</span>';",
    "b.innerHTML='<span class=\"n\">'+(k+1)+' · '+(s.sec||'')+'</span><span class=\"l\">'+label(s)+'</span>';")
if offline:
    rep('<script src="vendor/qrcode.js"></script><script src="live.js"></script>', '')
    rep('</style></head>', '.pbtn,.bbtn{display:none!important}</style></head>')
else:
    CW = 'https://scottbrickner.github.io/crowd-work/'
    JOIN = 'https://scottbrickner.github.io/rn-onboarding/zoll-join.html'  # P's QR opens the ZOLL phone page, not crowd-work's
    rep('<script src="vendor/qrcode.js"></script><script src="live.js"></script>',
        '<script>window.CW_JOIN=%r;window.ZT_ON=true;</script><script src="%svendor/qrcode.js"></script><script src="%slive.js?v=4"></script>' % (JOIN, CW, CW))
open(out, 'w', encoding='utf-8').write(s)
print('wrote', out, len(s), 'bytes')

# Phone page for everyone (P's QR): votes, plus tasks or locks for the two team Leaders. Same data as the deck.
if not offline:
    data = {'who': deck['who'], 'whoSub': deck['whoSub'], 'team': deck['team'],
            'titles': {k: v['title'] for k, v in deck['sc'].items()},
            'pts': {k: {f: v[f] for f in ('t', 'rh', 'hr', 'bp', 'st') if f in v} for k, v in deck['pts'].items()}}
    tp = rd('zoll', 'join.html').replace('__DATA__', json.dumps(data, ensure_ascii=False))
    tout = os.path.join(os.path.dirname(os.path.abspath(out)), 'zoll-join.html')
    open(tout, 'w', encoding='utf-8').write(tp)
    print('wrote', tout, len(tp), 'bytes')
