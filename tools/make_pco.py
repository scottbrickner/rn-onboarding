"""Build pco.html (PCO Day 1 emergency response deck) from the PCO shell.

    python3 tools/make_pco.py tools/shell.html pco.html

Moved from crowd-warmup/crowd-warmup.html 2026-12-15. The deck content lives in the shell
itself; this only swaps in the crowd-work live layer (v4: shared PCO room, teams on).
"""
import sys
s = open(sys.argv[1], encoding='utf-8').read()
out = sys.argv[2]
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
CW = 'https://scottbrickner.github.io/crowd-work/'
rep('<script src="vendor/qrcode.js"></script><script src="live.js"></script>',
    '<script>window.CW_JOIN=%r;</script><script src="%svendor/qrcode.js"></script><script src="%slive.js?v=4"></script>' % (CW + 'join.html', CW, CW))
open(out, 'w', encoding='utf-8').write(s)
print('wrote', out, len(s), 'bytes')
