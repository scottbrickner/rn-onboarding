"""Build pco.html (PCO Day 1 emergency response deck) from the PCO shell.

    python3 tools/make_pco.py tools/shell.html pco.html

Moved from crowd-warmup/crowd-warmup.html 2026-12-15. The deck content lives in the shell
itself; this only swaps in the crowd-work live layer (v4: shared PCO room, teams on).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from deckkit import Deck, args

(shell, out), _ = args(sys.argv[1:], 1)
d = Deck(shell)
d.live()
d.write(out)
