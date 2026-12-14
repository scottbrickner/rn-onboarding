"""Build pacer.html (temporary pacing primer) from the PCO shell.

    python3 tools/make_pacer.py <crowd-warmup.html> tools/pacer-deck.json pacer.html [--offline]

Forked from crowd-warmup's make_pac.py: copies the PCO deck's shell, menu, keys and live layer,
restyles to Swiss Grid (KECK mode) via tools/pacer/pacer.css, swaps in tools/pacer/controller.js
(adds the pacer-strip, device and circuit slide types and the pacing patient strip) and inlines
tools/pacer/engine.js. --offline drops the live layer (for previews with no voting).
Don't hand-edit pacer.html; edit these files and regenerate.
"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
src = open(sys.argv[1], encoding='utf-8').read()
deck = json.load(open(sys.argv[2], encoding='utf-8'))
if '--offline' in sys.argv and deck.get('sim'):
    deck['sim']['off'] = True   # previews can't frame another site; show the generic face
out = sys.argv[3]
offline = '--offline' in sys.argv
import base64
_HEART = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(here, 'pacer', 'heart.webp'), 'rb').read()).decode()
_DEVICE = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(here, 'pacer', 'device.webp'), 'rb').read()).decode()
rd = lambda n: open(os.path.join(here, 'pacer', n), encoding='utf-8').read().replace('__HEART_URI__', _HEART).replace('__DEVICE_URI__', _DEVICE)
s = src
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep('<title>Crowd Warm-Up</title>', '<title>Temporary Pacing Primer · Keck Critical Care</title>'
    '<meta name="claude:search" content="A 45-minute live onboarding deck on temporary cardiac pacing for new-hire ICU nurses. A presenter clicks through one mock patient, with animated rhythm strips, a simulated pacemaker panel and a clickable circuit diagram, and the room votes on each decision. Swiss-grid slides in deep red and white, like a classroom response-system deck.">'
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700;900&family=Montserrat:wght@700;800&family=Oswald:wght@700&display=swap" rel="stylesheet">')
rep('<div class="kick">🩺 Emergency Response</div>', '<div class="kick">%s</div>' % deck['kick'])
rep('<span class="pill">Keck · PCO</span>', '<span class="pill tpill">CORE</span>')
rep('Content: Keck Emergency Response (PCO) — activation per Keck policy; AHA BLS.',
    'Keck Medicine of USC · Critical Care Education · Temporary pacing primer · Keck NA10-155, NA10-154A, NASP03 · mock patient · simulated rhythms · not a skill validation')
rep('<div class="card"></div>', '<div class="rail"><div class="eb"></div><div class="ix"></div><div class="tk"></div></div><div class="rdiv"></div><div class="topbar"></div><div class="pstrip"></div><div class="card"></div>')
rep('<div class="hint">Space/→ reveal · ← back · M menu · A all · P phones · S score</div>',
    '<div class="hint">Space/→ reveal · ← back · M menu · A all' + ('' if offline else ' · P phones') + '</div>')
rep('</style></head>', rd('pacer.css') + '</style></head>')

start = s.index('<script>window.DECK=')
end = s.index('</script>', start)
s = s[:start] + '<script>' + rd('engine.js') + rd('gen.js') + rd('genimg.js') + rd('path.js') + rd('task.js') + '</script><script>window.DECK=' + json.dumps(deck, ensure_ascii=False) + ';' + s[end:]

a = s.index('  function max(s){'); b = s.index('  function go(k,toEnd)')
s = s[:a] + rd('controller.js') + s[b:]
rep("b.innerHTML='<span class=\"n\">'+(k+1)+' · '+(s.sec||'')+'</span><span class=\"l\">'+s.e+' '+label(s)+'</span>';",
    "b.innerHTML='<span class=\"n\">'+(k+1)+' · '+(s.sec||'')+'</span><span class=\"l\">'+label(s)+'</span>';")
if offline:
    rep('<script src="vendor/qrcode.js"></script><script src="live.js"></script>', '')
    rep('</style></head>', '.pbtn,.bbtn{display:none!important}</style></head>')
else:
    # Live layer: the one canonical copy lives in crowd-work (same origin, so rooms carry across repos).
    CW = 'https://scottbrickner.github.io/crowd-work/'
    rep('<script src="vendor/qrcode.js"></script><script src="live.js"></script>',
        '<script>window.CW_JOIN=%r;</script><script src="%svendor/qrcode.js"></script><script src="%slive.js?v=4"></script>' % (CW + 'join.html', CW, CW))
open(out, 'w', encoding='utf-8').write(s)
print('wrote', out, len(s), 'bytes')
