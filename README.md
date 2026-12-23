# rn-onboarding

Live onboarding presentations for new-hire RNs (NSS / PCO), served from GitHub Pages.

**Facilitator hub:** `index.html` (the site root). Hand-edited, not generated. To list a new session, add an entry to `TOPICS` in its script; planned topics go in `SOON`. The warm-up list loads from the crowd-work hub's catalog.

- **Temporary pacing primer** (`pacer.html`): built from `tools/pacer-deck.json` by `tools/make_pacer.py`. Don't hand-edit the HTML; edit the deck JSON or `tools/pacer/*` and regenerate.
- **Temporary pacing lab** (`lab.html`): practice scenarios, guided threshold tasks (V default, A behind a toggle) and no-hint troubleshooting cases. Built by `tools/make_lab.py`; tasks and cases live in `tools/pacer/task.js`.
- **ZOLL R + X primer** (`zoll.html`): scenario-led, teams work the real R and X Series on the See-Thru CPR Simulator. 45 min core by default, `?len=full` for 60 min. Room `zoll`. Phones: P's QR opens `zoll-join.html` for everyone (pretest, revote); people who tap Team R / Team X Leader also get each run's task prompts (proof check on Done) or device-read locks (10 s lockout), flipped per run with K. Built from `tools/zoll-deck.json` by `tools/make_zoll.py` (shell: crowd-warmup.html); device overlays and monitor live in `tools/zoll/*`. Don't hand-edit the HTML.
- **Alarm management game** (`alarm.html`): the room votes on alarm limits, then plays a compressed shift on them. 45 min, `?len=short` for the 18-min cut. Room `alarm`. Built from `tools/alarm-deck.json` by `tools/make_alarm.py` (shell: crowd-warmup.html; `--offline` for a no-phones preview); engine, controller, styles and click-through test live in `tools/alarm/*`. Don't hand-edit the HTML.
- **PA catheter primer** (`pac.html`): built from `tools/pac-deck.json` by `tools/make_pac.py` (`python3 tools/make_pac.py <crowd-warmup.html shell> tools/pac-deck.json pac.html`). Moved from `crowd-warmup` 2026-12-13; room `pac`, no teams. Tests: `tools/pac/test_pac.py`.
- **GlucoStabilizer live class** (`gs/live.html` projector, `gs/join.html` phones): 45-min insulin drip class for Critical Care Core. Hand-edited. Own Supabase rooms via the `gs_*` RPCs (same project as crowd-work, separate tables). `gs/live-engine.js` holds the run of show; `gs/common.js` holds the decoy deck, BCMA rules and knowledge checks. Workstation panels (`orders.html`, `charting.html`, `pumpsvg.js`, `screens.js`) come from the S1 storyboard. Add `?mock` to both pages to rehearse in one browser without Supabase.
- Coming over from `crowd-warmup`: PCO emergency response, NO1 glycemic.

Live voting uses the crowd-work live layer (`live.js` / `join.html`) via an absolute `CW_JOIN`, room `pacer`, no teams.
