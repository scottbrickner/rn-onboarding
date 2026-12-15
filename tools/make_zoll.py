"""Build zoll.html (ZOLL R Series + X Series primer) from the PCO shell.

    python3 tools/make_zoll.py tools/shell.html tools/zoll-deck.json zoll.html [--offline]

Forked from make_pacer.py: same shell, menu, keys and live layer, Swiss Grid (KECK mode) from
tools/pacer/pacer.css plus tools/zoll/zoll.css. Swaps in tools/zoll/controller.js (scenario + race,
debrief, live device and pads slide types) and inlines tools/zoll/monitor.js and tools/zoll/device.js.
?len=full gives the 60-minute run; the default is the 45-minute core. --offline drops the live layer.
Don't hand-edit zoll.html; edit these files and regenerate.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from deckkit import Deck, args, webp_uri

(shell, deck_path, out), offline = args(sys.argv[1:], 2)
deck = json.load(open(deck_path, encoding='utf-8'))
d = Deck(shell, {'__R_URI__': webp_uri('zoll', 'r.webp'), '__X_URI__': webp_uri('zoll', 'x.webp'),
                 '__ONESTEP_URI__': webp_uri('zoll', 'onestep.webp'), '__PROPADZ_URI__': webp_uri('zoll', 'propadz.webp')})
d.title('ZOLL R Series + X Series Primer · Keck Critical Care',
        'A live onboarding deck for new-hire nurses on two defibrillator models. Two teams race on real devices through scenarios on one mock patient while the projector shows a patient monitor, a running clock and milestone lanes, then a debrief compares the teams with split times and a critical-action checklist. Includes interactive drawings of both device faces. Swiss-grid slides in deep red and white.')
d.kick(deck)
d.pill('<span class="pill tpill">45 MIN</span>')
d.footer('Keck Medicine of USC · Critical Care Education · ZOLL R + X primer · NASP03, NA10-104A.1, NA10-129B, CP3-114, R + X Operator\'s Guides · mock patient · not a skill validation')
d.swiss_rail()
d.hint('Space/→ next · ← back · M menu · F facilitator · G clock · R/X milestone · N cue · V checklist', offline)
d.css(d.rd('pacer', 'pacer.css') + d.rd('zoll', 'zoll.css'))
d.deck_json(deck, d.rd('zoll', 'monitor.js') + d.rd('zoll', 'device.js'))
d.controller(d.rd('zoll', 'controller.js'))
d.plain_menu_labels()
d.live(offline)
d.write(out)
