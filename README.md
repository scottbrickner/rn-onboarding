# rn-onboarding

Live onboarding presentations for new-hire RNs (NSS / PCO), served from GitHub Pages.

**Facilitator hub:** `index.html` (the site root). Hand-edited, not generated. To list a new session, add an entry to `TOPICS` in its script; planned topics go in `SOON`. The warm-up list loads from the crowd-work hub's catalog.

- **Temporary pacing primer** (`pacer.html`): built from `tools/pacer-deck.json` by `tools/make_pacer.py`. Don't hand-edit the HTML; edit the deck JSON or `tools/pacer/*` and regenerate.
- **Temporary pacing lab** (`lab.html`): practice scenarios, guided threshold tasks (V default, A behind a toggle) and no-hint troubleshooting cases. Built by `tools/make_lab.py`; tasks and cases live in `tools/pacer/task.js`.
- **ZOLL R + X primer** (`zoll.html`): scenario-led, teams work the real R and X Series on the See-Thru CPR Simulator. 45 min core by default, `?len=full` for 60 min. Room `zoll`. Built from `tools/zoll-deck.json` by `tools/make_zoll.py` (shell: tools/shell.html); device overlays and monitor live in `tools/zoll/*`. Don't hand-edit the HTML.
- **PA catheter primer** (`pac.html`): built from `tools/pac-deck.json` by `tools/make_pac.py` (`python3 tools/make_pac.py tools/shell.html tools/pac-deck.json pac.html`). Moved from `crowd-warmup` 2026-12-13; room `pac`, no teams. Tests: `tools/pac/test_pac.py`.
- **PCO emergency response** (`pco.html`): the PCO Day 1 crowd-work deck, taught from Genially. Built by `tools/make_pco.py tools/shell.html pco.html` (the deck content is the shell itself). Shared PCO room, teams on. Moved from `crowd-warmup/crowd-warmup.html` 2026-12-15; the old path redirects here and keeps `#segment` links.
- **NO1 glycemic management** (`glycemic.html`): built from `tools/glycemic-deck.json` by `tools/make_glycemic.py tools/shell.html tools/glycemic-deck.json glycemic.html`. Room `glycemic`. Moved from `crowd-warmup` 2026-12-15; the old path redirects here.
- **Build:** `python3 tools/deckkit.py all` rebuilds every page; `python3 tools/deckkit.py check` confirms the committed HTML matches a rebuild. Shared build steps live in `tools/deckkit.py`; each `tools/make_<deck>.py` holds only that deck's settings and one-off edits, and keeps its old command line. A new deck is a new short `make_<deck>.py` plus a line in `BUILDS`.
- **Shell:** `tools/shell.html` is a frozen copy of the old `crowd-warmup.html`. Every generator reads it. Don't edit it by hand unless you mean to change every deck.

Live voting uses the crowd-work live layer (`live.js` / `join.html`) via an absolute `CW_JOIN`, room `pacer`, no teams.
