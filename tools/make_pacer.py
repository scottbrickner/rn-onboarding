"""Build pacer.html (temporary pacing primer) from the PCO shell.

    python3 tools/make_pacer.py tools/shell.html tools/pacer-deck.json pacer.html [--offline]

Forked from crowd-warmup's make_pac.py: copies the PCO deck's shell, menu, keys and live layer,
restyles to Swiss Grid (KECK mode) via tools/pacer/pacer.css, swaps in tools/pacer/controller.js
(adds the pacer-strip, device and circuit slide types and the pacing patient strip) and inlines
tools/pacer/engine.js. --offline drops the live layer (for previews with no voting).
Don't hand-edit pacer.html; edit these files and regenerate.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from deckkit import Deck, args, webp_uri

(shell, deck_path, out), offline = args(sys.argv[1:], 2)
deck = json.load(open(deck_path, encoding='utf-8'))
if offline and deck.get('sim'):
    deck['sim']['off'] = True   # previews can't frame another site; show the generic face
d = Deck(shell, {'__HEART_URI__': webp_uri('pacer', 'heart.webp'), '__DEVICE_URI__': webp_uri('pacer', 'device.webp')})
d.title('Temporary Pacing Primer · Keck Critical Care',
        'A 45-minute live onboarding deck on temporary cardiac pacing for new-hire ICU nurses. A presenter clicks through one mock patient, with animated rhythm strips, a simulated pacemaker panel and a clickable circuit diagram, and the room votes on each decision. Swiss-grid slides in deep red and white, like a classroom response-system deck.')
d.kick(deck)
d.pill('<span class="pill tpill">CORE</span>')
d.footer('Keck Medicine of USC · Critical Care Education · Temporary pacing primer · Keck NA10-155, NA10-154A, NASP03 · mock patient · simulated rhythms · not a skill validation')
d.swiss_rail()
d.hint('Space/→ reveal · ← back · M menu · A all', offline)
d.css(d.rd('pacer', 'pacer.css'))
d.deck_json(deck, ''.join(d.rd('pacer', f) for f in ('engine.js', 'gen.js', 'genimg.js', 'path.js', 'task.js')))
d.controller(d.rd('pacer', 'controller.js'))
d.plain_menu_labels()
d.live(offline)
d.write(out)
