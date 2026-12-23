"""Click-through of the preview, the short cut, and phone voting against a stand-in server.
    python3 tools/alarm/test_alarm.py <alarm-game folder> <crowd-work clone> <screenshot dir>"""
import sys, os, json
from playwright.sync_api import sync_playwright as P
root, cw, out = map(os.path.abspath, sys.argv[1:4])
errs = []
def page(b, w=1280, h=720):
    g = b.new_page(viewport={'width': w, 'height': h})
    g.on('pageerror', lambda e: errs.append(str(e)))
    g.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
    return g
def key(g): return g.evaluate('DECKAPI.get().s.k')
def check(g):
    r = g.evaluate("""()=>{const c=document.querySelector('.card'),b=c.getBoundingClientRect(),o=[];if(c.scrollHeight-c.clientHeight>1||c.scrollWidth-c.clientWidth>1)o.push('card '+(c.scrollHeight-c.clientHeight));
      c.querySelectorAll('.ur,.ho,.tile,.zing,.ans').forEach(e=>{if(e.scrollHeight-e.clientHeight>2||e.scrollWidth-e.clientWidth>2)o.push(e.className);const q=e.getBoundingClientRect();if(q.bottom>b.bottom+2)o.push('below '+e.className)});return o}""")
    if r: print('LAYOUT', key(g), r)
def walk(g, shots, answers):
    seen = []
    while True:
        k = key(g); seen.append(k)
        if k in answers: g.click(f'.tile[data-c="{answers[k]}"]')
        if k == 'p2u': g.click('[data-u=go]'); g.wait_for_timeout(8200)
        if k == 'p2o':
            for r in (3, 1, 0, 2): g.click(f'.ur[data-r="{r}"]')
            g.click('[data-u=show]')
        if k in ('play', 'play3'): g.click('[data-a=run]'); g.wait_for_timeout(1500); shots and g.screenshot(path=f'{out}/n-{k}.png'); g.click('[data-a=end]')
        g.wait_for_timeout(120)
        if g.evaluate("getComputedStyle(document.querySelector('.all')).visibility") == 'visible': g.click('.all')
        g.wait_for_timeout(450); check(g)
        if shots and k not in ('play', 'play3'): g.screenshot(path=f'{out}/n-{k}.png')
        n = g.evaluate("document.querySelector('.count').textContent").split(' / ')
        if n[0] == n[1]: return seen
        g.click('.next')
A = dict(p1hh=2, p1hl=0, p1ml=0, p1re=1, p2v=3, p3hh=2, p3hl=2, p3ml=0, p3re=3)
with P() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    g = page(b); g.goto(f'file://{root}/alarm-preview.html', wait_until='domcontentloaded'); print('full', walk(g, True, A))
    g.click('.mbtn'); g.wait_for_timeout(300); g.screenshot(path=f'{out}/n-menu.png'); print('menu overflow', g.evaluate("(()=>{const m=document.querySelector('.menu');return m.scrollHeight-m.clientHeight})()"))
    g = page(b); g.goto(f'file://{root}/alarm-preview.html#short', wait_until='domcontentloaded'); print('short', walk(g, False, A)); print(g.evaluate("''"))
    # live: real live.js, stand-in for the vote server. Votes: 10 phones.
    V = {'p1hh': {0: 2, 1: 7, 2: 1}, 'p1hl': {0: 6, 1: 4}, 'p1ml': {1: 6, 2: 4}, 'p1re': {1: 5, 2: 5}, 'p3hh': {0: 9, 2: 1}, 'p3hl': {0: 8, 1: 2}, 'p3ml': {1: 9, 2: 1}, 'p3re': {3: 10}}
    sent = []
    def srv(r):
        u, body = r.request.url, json.loads(r.request.post_data or '{}')
        H = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}
        if r.request.method == 'OPTIONS': return r.fulfill(status=200, headers=H)
        if 'create_room' in u: res = 'TEST'
        elif 'counts' in u: c = V.get(body['p_qkey'].split(':')[1], {}); res = {'total': sum(c.values()), 'counts': c}
        else: res = None; sent.append(body.get('p_state'))
        r.fulfill(status=200, headers=H, content_type='application/json', body=json.dumps(res))
    g = page(b)
    g.route('**/rest/v1/rpc/**', srv)
    g.route('https://scottbrickner.github.io/crowd-work/**', lambda r: r.fulfill(path=os.path.join(cw, r.request.url.split('/crowd-work/')[1].split('?')[0])))
    g.goto(f'file://{root}/alarm.html', wait_until='load'); g.click('.pbtn'); g.wait_for_timeout(600); g.click('.jclose')
    while key(g) != 'hud': g.click('.next'); g.wait_for_timeout(150)
    g.wait_for_timeout(500); print('huddle from phones', g.locator('.ho.on').all_inner_texts()); assert g.locator('.ho.on').all_inner_texts() == ['130', '50', '60']
    g.keyboard.press('m'); g.locator('.mi').filter(has_text='Round 1 vs Round 2').click(); g.wait_for_timeout(900); print(g.inner_text('.tn2').replace('\n', ' ')); check(g); g.screenshot(path=f'{out}/n-live.png')
    held = [x for x in sent if x and x.get('kind') == 'vote' and x.get('hold')]
    print('vote slides pushed to phones', len(held), 'answer leaked', any(x['answer'] is not None for x in held))
    print('errors', errs)
