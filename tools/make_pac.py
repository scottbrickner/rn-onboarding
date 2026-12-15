"""Build pac.html (PA catheter primer) from the PCO shell.

    python3 tools/make_pac.py tools/shell.html tools/pac-deck.json pac.html

Moved from crowd-warmup (2026-12-13). Shell frozen in this repo as tools/shell.html (2026-12-15).
Live voting loads crowd-work's live.js / join.html / qrcode.js by absolute URL (window.CW_JOIN).

Like make_glycemic.py: copies the PCO deck's shell, menu, keys and live layer, then
- restyles to the Swiss Grid (KECK mode) via tools/pac/pac.css,
- swaps max/build/apply for tools/pac/controller.js (adds wave/level/balloon/tally
  slide types, monitor and curve panels, the patient strip),
- inlines tools/pac/monitor.js (waveforms adapted from pacu-education/pa-catheter).
Don't hand-edit pac.html; edit these files and regenerate.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from deckkit import Deck, args

(shell, deck_path, out), _ = args(sys.argv[1:], 2)
deck = json.load(open(deck_path, encoding='utf-8'))
d = Deck(shell)
d.title('PA Catheter Primer · Keck Critical Care')
d.kick(deck)
d.pill('<span class="pill tpill">CORE</span>')
d.footer('Keck Medicine of USC · Critical Care Education · PA catheter primer · Keck SCU 10-404, 10-404A, 10-408 · mock patient · simulated waveforms · not a skill validation')
d.swiss_rail()
d.hint('Space/→ reveal · ← back · M menu · A all')
d.css(d.rd('pac', 'pac.css'))
d.deck_json(deck, d.rd('pac', 'monitor.js'))
d.controller(d.rd('pac', 'controller.js'))
d.plain_menu_labels()
d.live()
d.write(out)
