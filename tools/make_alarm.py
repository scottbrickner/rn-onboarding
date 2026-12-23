"""Build alarm.html (alarm management game) from the PCO shell. Same pipeline as make_pac.py / make_pacer.py.

    python3 tools/make_alarm.py <crowd-warmup.html> tools/alarm-deck.json alarm.html [--offline]

--offline drops phone voting: click an answer tile to stand in for the room's vote.
Don't hand-edit alarm.html; edit tools/alarm-deck.json or tools/alarm/* and rebuild.
"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
s = open(sys.argv[1], encoding='utf-8').read()
deck = json.load(open(sys.argv[2], encoding='utf-8'))
out, offline = sys.argv[3], '--offline' in sys.argv
rd = lambda n: open(os.path.join(here, 'alarm', n), encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep('<title>Crowd Warm-Up</title>', '<title>Your limits, your shift: alarm game</title>'
    '<meta name="claude:search" content="A facilitator-led alarm management training game for nurses. The room sets heart rate and MAP alarm limits for a mock patient, plays a compressed four-hour shift on a simulated bedside monitor with sound, then debriefs on a timeline of alarms. White slide-deck layout with a dark monitor screen.">'
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700;900&family=Montserrat:wght@700;800&family=Oswald:wght@700&display=swap" rel="stylesheet">')
rep('<div class="kick">🩺 Emergency Response</div>', '<div class="kick">%s</div>' % deck['kick'])
rep('<span class="pill">Keck · PCO</span>', '<span class="pill tpill">CORE</span>')
rep('Content: Keck Emergency Response (PCO) — activation per Keck policy; AHA BLS.',
    'Keck Medicine of USC · Alarm management · NA 10-129A, CP 3-104 · mock patient · simulated monitor · not a skill validation')
rep('<div class="card"></div>', '<div class="rail"><div class="eb"></div><div class="ix"></div><div class="tk"></div></div><div class="rdiv"></div><div class="topbar"></div><div class="pstrip"></div><div class="card"></div>')
rep('<div class="hint">Space/→ reveal · ← back · M menu · A all · P phones · S score</div>',
    '<div class="hint">Space/→ next · ← back · M menu · in the shift: R run, G go see, Z silence, V sound</div>')
rep('</style></head>', rd('alarm.css') + ('.pbtn,.bbtn{display:none!important}' if offline else '.bbtn{display:none!important}') + '</style></head>')
a = s.index('<script>window.DECK='); b = s.index('</script>', a)
# ?len=short (or #short) = the 18-minute cut: drops slides tagged full.
CUT = "if(/len=short|#short/.test(location.search+location.hash))DECK.slides=DECK.slides.filter(function(x){return !x.full}).map(function(x){if(x.sec==='Patient 3')x.sec='Patient 2';return x});"
s = s[:a] + '<script>' + rd('sim.js') + '</script><script>window.DECK=' + json.dumps(deck, ensure_ascii=False) + ';' + CUT + s[b:]
a = s.index('  function max(s){'); b = s.index('  function go(k,toEnd)')
s = s[:a] + rd('controller.js') + s[b:]
rep("'</span><span class=\"l\">'+s.e+' '+label(s)+'</span>';", "'</span><span class=\"l\">'+label(s)+'</span>';")
CW = 'https://scottbrickner.github.io/crowd-work/'
rep('<script src="vendor/qrcode.js"></script><script src="live.js"></script>', '' if offline else
    '<script>window.CW_JOIN=%r;</script><script src="%svendor/qrcode.js"></script><script src="%slive.js?v=4"></script>' % (CW + 'join.html', CW, CW))
s = s.replace('<!doctype html>', '<!DOCTYPE html>', 1)
open(out, 'w', encoding='utf-8').write(s)
print('wrote', out, len(s), 'bytes')
