"""Build lab.html: the standalone temporary pacing practice page (close-slide QR target).

    python3 tools/make_lab.py lab.html

Same components as the primer deck (tools/pacer/engine.js, gen.js, path.js), no live layer, no shell.
Don't hand-edit lab.html; edit these files and regenerate.
"""
import os, sys, json
here = os.path.dirname(os.path.abspath(__file__))
import base64
_HEART = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(here, 'pacer', 'heart.webp'), 'rb').read()).decode()
_DEVICE = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(here, 'pacer', 'device.webp'), 'rb').read()).decode()
rd = lambda n: open(os.path.join(here, 'pacer', n), encoding='utf-8').read().replace('__HEART_URI__', _HEART).replace('__DEVICE_URI__', _DEVICE)
css = rd('pacer.css')
keep = [l for l in css.split('\n') if l.startswith((':root', '.mcard', '.meyb', '.scr', '.mnum', '.nhr', '.nnote', '.nsrc', '.ptog', '.psvgw', '.gwrap', '.gcard', '.gsvg', '.gread', '.pcard', '.pth', '.pctl', '.pstat', '.ps', '.gimg', '@keyframes', '@media (prefers',
    '.mtools', '.mkbtn', '.row', '.tkrow', '.tres', '.tnote', '.cchal', '.cscn', '.cq', '.copt', '.cfb', '.cdone'))]
SCN = [
 ("chb", "Complete heart block · transvenous VVI", "tv", dict(mode='VVI', rate=70, ma=5, thr=1.5, esc=30, atr=80, sig=6, sens=2)),
 ("epi", "Post-op · epicardial DDD", "epi", dict(mode='DDD', rate=80, ama=5, athr=2, ma=5, thr=3, atr=50, conduct='normal', asig=2, asens=.5, sig=6, sens=2)),
 ("loc", "Loss of capture (threshold rose)", "tv", dict(mode='VVI', rate=70, ma=5, thr=9, esc=30, atr=80)),
 ("under", "Undersensing", "tv", dict(mode='VVI', rate=70, ma=6, thr=2.5, esc=78, narrow=True, sig=4, sens=8)),
 ("over", "Oversensing (muscle noise)", "tv", dict(mode='VVI', rate=70, ma=6, thr=2.5, esc=30, atr=80, over=True)),
 ("build", "Start disconnected: build the circuit", "tv", dict(mode='VVI', rate=70, ma=5, thr=1.5, esc=30, atr=80)),
 ("dep", "Dependent: check the underlying rhythm", "tv", dict(mode='VVI', rate=70, ma=5, thr=1.5, esc=0, atr=0)),
]
html = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Temporary pacing lab</title>
<meta name="claude:search" content="An interactive practice page for temporary cardiac pacing: a generic dual-chamber pacemaker you click to adjust, a live rhythm strip, and a wiring diagram from generator to heart where you connect pins and terminals and watch each pulse travel. Pick a scenario such as loss of capture or undersensing. A teaching illustration in deep red and white.">
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700;900&family=Montserrat:wght@800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;min-width:0}
body{margin:0;background:#fff;color:#333;font:16px/1.45 'Source Sans 3','Segoe UI',sans-serif}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
''' + '\n'.join(keep) + '''
header{border-top:6px solid var(--pri);padding:14px 24px 10px;display:flex;flex-wrap:wrap;gap:12px 24px;align-items:flex-end;justify-content:space-between;border-bottom:1px solid var(--hair)}
h1{font:800 clamp(24px,3vw,34px)/1.05 Montserrat,'Segoe UI',sans-serif;color:#000;margin:0}
header p{margin:4px 0 0;color:var(--dim);font-size:14px}
.pick{display:flex;gap:8px 12px;align-items:center;font-weight:700;font-size:14px;flex-wrap:wrap}
.ck{display:flex;gap:6px;align-items:center;font-weight:600;color:var(--dim);min-height:44px;cursor:pointer}.ck input{width:18px;height:18px}
main.tk .rcol{grid-template-rows:minmax(260px,48%) minmax(260px,1fr)}
.tpanel{flex:1;border:1px solid var(--hair);border-top:4px solid var(--pri);padding:10px 14px;overflow:auto;background:#fff}
.tpanel h2{font:800 20px Montserrat,'Segoe UI',sans-serif;margin:0 0 4px;color:#000}
.tpanel .row{font-size:17px;display:flex;justify-content:space-between;gap:12px;align-items:baseline}
select{font:600 16px 'Source Sans 3','Segoe UI',sans-serif;padding:8px 10px;border:1px solid var(--rule);border-radius:3px;min-height:44px;max-width:100%}
main{display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);gap:16px;padding:16px 24px;align-items:stretch}
.gcol{height:min(640px,calc(100vh - 150px));min-height:460px;display:flex}
.rcol{display:grid;grid-template-rows:minmax(200px,34%) minmax(320px,1fr);gap:16px;height:min(640px,calc(100vh - 150px));min-height:560px}
.rcol>div{display:flex;min-height:0}
.coach{grid-column:1/-1;font-size:15px;color:#333;background:#F7F7F7;border-left:5px solid var(--pri);padding:10px 14px}
footer{padding:0 24px 20px;font-size:12px;color:var(--dim)}
@media(max-width:820px){main{grid-template-columns:1fr}.gcol{height:520px}.rcol{height:auto}.rcol>div:first-child{height:240px}.rcol>div:last-child{height:440px}}
</style></head><body>
<header><div><h1>Temporary pacing lab</h1><p>Practice, run a threshold, or take a troubleshooting case. Teaching illustration with simulated rhythms; not a skill validation.</p></div>
<div class="pick"><label for="scn">Scenario</label> <select id="scn"></select><label class="ck"><input type="checkbox" id="atr"> Atrial thresholds</label></div></header>
<main><div class="gcol" id="g"></div><div class="rcol"><div id="s"></div><div id="p"></div></div>
<div class="coach" id="coach">Pick a scenario, then try a control. Output knobs set the mA; the sensitivity rows use ▲ ▼ (higher number = less sensitive). Knobs open a ▲▼ stepper; ▲▼ keys pick a lower-screen row and the lower dial changes it. Pause holds pacing for 4 seconds.</div></main>
<footer>Keck Medicine of USC · Critical Care Education · Generic dual-chamber temporary pacemaker, drawn for teaching: not a manufacturer's device. Device and heart drawings generated with ChatGPT; teaching illustrations. Pacing logic matches the unit's 5392 simulator. Thresholds and values are examples.</footer>
<script>''' + rd('engine.js') + rd('gen.js') + rd('genimg.js') + rd('path.js') + rd('task.js') + '''</script>
<script>{
const SCN=''' + json.dumps(SCN) + ''';
const COACH={chb:'Dependent on the wire with a slow escape underneath. Lower V output until capture is lost, then bring it back and set it at 2x.',
 epi:'DDD on epicardial wires: atrial pacing with intact conduction. Watch the V channel stay quiet when the conducted beat is sensed.',
 loc:'Spikes, no capture. Check the circuit, then raise V output toward capture. At the device limit, escalate: TCP as a bridge.',
 under:'The pacer is missing the patient\\u2019s beats. Use \\u25bc on V sensitivity (lower number = more sensitive) until SENSE flashes with every beat.',
 over:'Muscle noise is being counted as beats, so pacing pauses. Use \\u25b2 on V sensitivity (higher number = less sensitive).',
 build:'Everything is disconnected. Click a pin, then a terminal: distal to (\\u2212), proximal to (+). Seat the plug. Watch where each pulse stops.',
 dep:'No rhythm underneath. Press PAUSE briefly to see what the patient does without the pacer, then let it resume. Never unplug to check.'};
let cur=null;const sel=document.getElementById('scn'),atr=document.getElementById('atr'),M=document.querySelector('main');
const T=PACER.TASKS,THR=[['t_stimV','V stimulation threshold',T.stim.V],['t_sensV','V sensing threshold · escape 50',T.sens.V],['t_sensVdep','V sensing threshold · pacer-dependent',T.sens.Vdep],
 ['t_stimA','A stimulation threshold (dual-chamber)',T.stim.A,1],['t_sensA','A sensing threshold (dual-chamber)',T.sens.A,1]];
function fill(){const v=sel.value;const og=(l,a)=>'<optgroup label="'+l+'">'+a.join('')+'</optgroup>';
 sel.innerHTML=og('Practice',SCN.map(s=>'<option value="'+s[0]+'">'+s[1]+'</option>'))+
  og('Thresholds (one chamber at a time)',THR.filter(t=>!t[3]||atr.checked).map(t=>'<option value="'+t[0]+'">'+t[1]+'</option>'))+
  og('Troubleshooting challenge (no hints)',PACER.CASES.map(c=>'<option value="'+c.k+'">'+c.n+'</option>'));
 if([...sel.options].some(o=>o.value===v))sel.value=v}
function load(k){if(cur){cur.forEach(p=>p.destroy());}
 ['g','s','p'].forEach(id=>document.getElementById(id).innerHTML='');
 const g=document.getElementById('g'),sh=document.getElementById('s'),ph=document.getElementById('p'),co=document.getElementById('coach');
 const sc=SCN.find(x=>x[0]===k),th=THR.find(x=>x[0]===k),cs=PACER.CASES.find(x=>x.k===k);M.classList.toggle('tk',!sc);
 if(sc){const drv=new PACER.Driver(Object.assign({},sc[3]));
  cur=[PACER.genImg(g,drv,{live:'all',read:'all'}),PACER.strip(sh,drv,{state:sc[1],markers:true,mkToggle:true}),
   PACER.path(ph,drv,{wire:sc[2],toggle:true,empty:k==='build',ctl:false}),drv];co.textContent=COACH[k]}
 else if(th){const sp=th[2],drv=new PACER.Driver(Object.assign({},sp.cfg)),pn=document.createElement('div');pn.className='tpanel';
  pn.innerHTML='<h2>'+sp.title+'</h2><div class="tnote">'+sp.note+'</div><div class="rows"></div>';ph.appendChild(pn);
  cur=[PACER.genImg(g,drv,{live:sp.live,read:true}),PACER.strip(sh,drv,{state:sp.title,markers:true,mkToggle:true}),PACER.task(pn.querySelector('.rows'),drv,sp),{destroy:()=>pn.remove()},drv];
  co.textContent='Thresholds are done one chamber at a time. Ventricular is the default; tick "Atrial thresholds" for dual-chamber (epicardial) practice. Steps tick as you do them on the device.'}
 else if(cs){const drv=new PACER.Driver(Object.assign({},cs.cfg)),pn=document.createElement('div');pn.className='tpanel';ph.appendChild(pn);
  cur=[PACER.genImg(g,drv,{live:'all',read:false}),PACER.strip(sh,drv,{state:'Challenge',markers:false,mkToggle:true}),PACER.challenge(pn,drv,cs),{destroy:()=>pn.remove()},drv];
  co.textContent='No hints. Read the strip and the device lights, then answer. Feedback appears under your pick. Markers are off; turn them on to check yourself.'}
 try{localStorage.setItem('pacerLabScn',k)}catch(e){}}
atr.onchange=()=>{try{localStorage.setItem('pacerLabAtr',atr.checked?'1':'')}catch(e){}fill();if(sel.value)load(sel.value)};
sel.onchange=()=>load(sel.value);
try{atr.checked=!!localStorage.getItem('pacerLabAtr')}catch(e){}
fill();let k0='chb';try{k0=localStorage.getItem('pacerLabScn')||'chb'}catch(e){}
if(![...sel.options].some(o=>o.value===k0))k0='chb';sel.value=k0;load(k0);
}</script></body></html>'''
out = sys.argv[1]
open(out, 'w', encoding='utf-8').write(html)
print('wrote', out, len(html), 'bytes')
