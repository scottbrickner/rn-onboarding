/* GlucoStabilizer self-paced module (guided decisions). Same patient and scenarios as the live class.
   Audience: experienced new-hire ICU RNs (PCO): teach GS logic, the Keck double check and the four-system hand-offs only.
   Needs: common.js (GS), storyboard defs (P, RAIL, st, pumpSvg, F, esc), frames.js (FR, RAILS, meter, gsDlg, pumpPanel). */
(function(){
const {Q,bcma,card,store}=GS;
const $=id=>document.getElementById(id);

/* ---------- SCORM 1.2 (safe outside an LMS and across origins) ---------- */
const SCORM={api:null,
  find(){let w=window,n=0;while(w&&n<12){try{if(w.API)return w.API;}catch(e){}let up=null;try{up=w.parent;}catch(e){}if(!up||up===w)break;w=up;n++;}try{if(window.opener&&window.opener.API)return window.opener.API;}catch(e){}return null;},
  init(){this.api=this.find();if(this.api){try{this.api.LMSInitialize('');const s=this.api.LMSGetValue('cmi.core.lesson_status');if(!s||s==='not attempted')this.set('cmi.core.lesson_status','incomplete');}catch(e){this.api=null;}}},
  set(k,v){if(this.api)try{this.api.LMSSetValue(k,String(v));}catch(e){}},
  commit(){if(this.api)try{this.api.LMSCommit('');}catch(e){}},
  finish(){if(this.api)try{this.api.LMSFinish('');}catch(e){}this.api=null;}};
addEventListener('beforeunload',()=>SCORM.finish());
try{SCORM.init();}catch(e){SCORM.api=null;}

/* ---------- error codes ---------- */
const CRIT={
  pumpRate:'Pump programmed to a rate that doesn\'t match the GS order',
  cosignMismatch:'Signed the second-RN check with a pump mismatch',
  hypo:'Hypoglycemia handled wrong (insulin not held, wrong D50 or missed 15-minute recheck)'};
const DED={
  settings:'GS settings not verified with a second RN as the order asks',prime:'Tubing not primed with at least 20 mL',bgtime:'BG older than 30 minutes at insulin start',
  initials:'GS initials: both sets are yours; they aren\'t the second-RN check',bag:'Picked up the wrong bag (BCMA would stop you)',startOrder:'Started the pump before charting Begin Bag with the witness',
  lock:'Closed GlucoStabilizer with the X',confirm:'Critical POC result not confirmed per CP 3-402',repeat:'Repeat-test rule applied wrong',
  chartRate:'Rate change charted without a co-sign',hi20:'Missed the >20 units/hr notify and lab correlation',notify:'Hypoglycemia not escalated or documented',
  stopdrip:'Discontinuation sequence wrong',discard:'Stopped infusion left on the pump',
  advsetup:'Opened GS Advanced Setup without a provider order',bgEntry:'Entered a BG other than the one you were acting on',pumpPatient:'Kept the previous patient on the pump',pumpProfile:'Pump profile other than Adult Critical Care',basicInfusion:'Tried to program insulin outside Guardrails Drugs',vtbi:'VTBI over 80 mL (priming leaves about 80 mL in the bag)',startEarly:'Tried to START before the second-RN check',verifyFalse:'Refused a correct setup (rechecked; no harm, but it costs time)'};

/* ---------- steps ---------- */
const qpick=(id,extra)=>({type:'pick',prompt:Q[id].text,opts:Q[id].opts.map((t,i)=>({t,ok:i===Q[id].answer})),why:Q[id].why,ref:Q[id].ref,flag:Q[id].flag,...extra});
const pick=(prompt,opts,why,ref,extra)=>({type:'pick',prompt,opts:opts.map(o=>typeof o==='string'?{t:o}:o),why,ref,...extra});
const SC=[
 {id:'S1',title:'Start the drip',sub:'08:04 · new GlucoStabilizer order, BG 254'},
 {id:'S2',title:'Titrate with a critical result',sub:'09:06 · BG due, the meter reads 412'},
 {id:'S3',title:'Hypoglycemia on GS',sub:'12:06 · BG 64'},
 {id:'S4',title:'Coming off the drip',sub:'Transition to subcutaneous insulin'}];
const DISC={rail:'r3',railIdx:2,where:'Cerner · Orders',title:'New order: transition to subcutaneous insulin',todo:['Insulin glargine 20 units SC once (mock order)','Discontinue the insulin infusion per protocol'],why:'',ref:'NA 10-204 Discontinuation',
  strip:st({bg:{v:'164',s:'mg/dL · 16:05',cls:'ok'},gs:{v:'2.9',s:'units/hr'},pump:{v:'2.9',s:'infusing'},mar:{v:'2.9',s:'charted'}}),focus:'mar',
  panel:()=>`<div class="ph"><b>Cerner PowerChart</b><span class="tag">Orders · new</span></div><div class="pb"><div class="kv"><span class="k">New</span><span><b>insulin glargine</b> 20 units SC once (mock order)</span><span class="k">Discontinue</span><span><b>Insulin regular IV infusion</b> per GlucoStabilizer · transition to SC</span><span class="k">Ordered</span><span>16:10 · provider (mock)</span></div></div>`};
const fr=i=>Object.assign({},F[i],{rail:'r1',railIdx:F[i].step});
const STEPS=[
 {sc:'S1',f:fr(0),task:pick('The order says “Verify settings with a second RN.” Which settings?',[{t:'The GlucoStabilizer settings: target 140–180 and initial multiplier 0.02',ok:true},{t:'The pump settings, before the BG is checked'},{t:'Nothing yet; that\'s the same check as the pump check later'},{t:'The insulin bag concentration only'}],'Two separate checks. The second RN verifies GS\'s settings against the order when you start GS, and checks the pump and bag later, before START.','Order: Initiate Glucostabilizer · NA 10-204',{ded:'settings'})},
 {sc:'S1',f:fr(1),task:qpick('prime',{ded:'prime'})},
 {sc:'S1',f:fr(2),task:pick('The BG of 254 was checked at 08:04. By what time must the insulin start?',[{t:'08:34',ok:true},'09:04','10:04','Any time this shift'],'Insulin starts within 30 minutes of the POC result, and the RN who tests is the RN who treats.','CP 4-117',{ded:'bgtime'})},
 {sc:'S1',f:fr(3),task:{type:'gs',prompt:'Start the drip in GlucoStabilizer: patient MRN from the wristband (twice), check the settings, then enter the BG of 254 (twice) and accept the order with your initials and the rate.',cfg:{task:'start',bg:254,m:0.02,first:true,prev:0},doneMsg:'GS order: start at 3.9 units/hr. Both sets of initials are yours; they are not the second-RN check.'}},
 {sc:'S1',f:fr(4),task:{type:'pump',prompt:'Program channel A for the GS order: 3.9 units/hr. Stop on the Review screen. Don\'t press START yet.',cfg:{goal:'program',target:3.9},doneMsg:'Stopped on Review. The second RN checks this screen before START.'}},
 {sc:'S1',f:fr(5),task:{type:'bag'}},
 {sc:'S1',id:'v1',f:fr(6),task:{type:'verify',rate:'3.9',bad:['39','0.39'],signLabel:'Witness: sign Begin Bag',items:['Wristband: RIVERA, MARISOL, MRN 90001234','Bag: insulin regular 100 units/100 mL = 1 unit/mL','GS order: 3.9 units/hr from BG 254','Pump channel A: 3.9 units/hr = 3.9 mL/h','Tubing primed, labeled, I-TRACE done'],pumpItem:3}},
 {sc:'S1',f:fr(7),task:pick('What comes first?',[{t:'Chart Begin Bag with the witness, then press START',ok:true},'Press START, then chart Begin Bag when you get a chance','Press START; the witness charts it','Chart the rate in IV Drips only'],'Keck practice: Begin Bag, with the second RN as witness, is charted before START, so the chart and the pump start together.','Keck practice · CP 4-117',{ded:'startOrder'})},
 {sc:'S1',f:fr(7),task:{type:'pump',prompt:'Begin Bag is charted with the witness. Now press START on channel A.',cfg:{goal:'start',target:3.9},doneMsg:'Infusing at 3.9 units/hr (3.9 mL/h).'}},
 {sc:'S1',f:fr(8),task:qpick('lock',{ded:'lock'})},
 {sc:'S2',f:FR.t0,task:qpick('confirm',{ded:'confirm'})},
 {sc:'S2',f:FR.t1,task:pick('First result 412, repeat 398. What next?',[{t:'Act on 412 and add the comment “this is a repeat test”',ok:true},'Send a STAT lab and wait before entering anything','Enter 398, the lower value','Average them and enter 405'],'Above 400 a repeat within 15% verifies the first result: act on 412. More than 15% apart means a STAT lab.','CP 3-402',{ded:'repeat'})},
 {sc:'S2',f:FR.t2,task:{type:'gs',prompt:'Enter the confirmed BG of 412 in GlucoStabilizer (twice) and accept the new order.',cfg:{task:'bg',bg:412,m:0.02,first:false,prev:3.9,prevBG:254},doneMsg:'Above target, so the multiplier went up to 0.03: (412 − 60) × 0.03 = 10.6 units/hr.'}},
 {sc:'S2',f:FR.t3,task:{type:'pump',prompt:'Change channel A to the new GS dose: CHANNEL SELECT on A, enter 10.6 units/hr, NEXT. Stop on Review.',cfg:{goal:'change',target:10.6},doneMsg:'Stopped on Review. Second-RN check next.'}},
 {sc:'S2',id:'v2',f:FR.t3,task:{type:'verify',rate:'10.6',bad:['106','1.06'],signLabel:'Co-sign the rate change',items:['BG entered in GS: 412 (confirmed by repeat)','GS order: 10.6 units/hr','Pump channel A: 10.6 units/hr = 10.6 mL/h','Bag: insulin 1 unit/mL, this patient'],pumpItem:2}},
 {sc:'S2',f:FR.t3,task:{type:'pump',prompt:'The second RN co-signed. Press START to run the new rate.',cfg:{goal:'start',target:10.6},doneMsg:'Infusing at 10.6 units/hr.'}},
 {sc:'S2',f:FR.t4,task:pick('Charting the rate change in IV Drips: what does it need?',[{t:'Your signature, then the second RN\'s co-sign',ok:true},'Your signature only; the pump check was verbal','A co-sign only for rates over 20 units/hr','A note in Clinician Communication instead'],'The rate change is charted with a co-signer, the same second RN who checked the pump.','CP 4-117',{ded:'chartRate'})},
 {sc:'S2',f:FR.t2,task:qpick('hi20',{ded:'hi20'})},
 {sc:'S3',f:FR.h0,task:qpick('hypo',{crit:'hypo'})},
 {sc:'S3',f:FR.h1,task:{type:'gs',prompt:'Enter the BG of 64 in GlucoStabilizer (twice). Accept the order: administered rate and the D50 dose it gives.',cfg:{task:'bg',bg:64,m:0.03,first:false,prev:8.1,prevBG:218},doneMsg:'GS: hold the insulin, give 14 mL D50, next BG in 15 minutes.'}},
 {sc:'S3',f:FR.h1,task:{type:'pump',prompt:'GS says hold. Pause the insulin on the pump.',cfg:{goal:'pause',target:8.1,state:{running:true,rate:8.1,prog:8.1}},doneMsg:'Channel A paused. The saline on B keeps running.'}},
 {sc:'S3',f:FR.h1,task:pick('GS calls for D50. How much do you give for a BG of 64?',[{t:'14 mL, the dose GS calculates',ok:true},'25 mL, per the standard hypoglycemia protocol','50 mL, a full syringe','None; holding the insulin is enough'],'On GlucoStabilizer, give the D50 dose GS calculates: (100 − 64) × 0.4 = 14 mL. The SP 19 doses don\'t apply on GS.','NA 10-204 · GS',{crit:'hypo'})},
 {sc:'S3',f:FR.h1,task:qpick('recheck',{crit:'hypo'})},
 {sc:'S3',f:FR.h2,task:pick('Recheck is 118 and GS gives its next order. What else?',[{t:'Notify the provider and document the event in Clinician Communication',ok:true},'Nothing; the BG is back in range','Stop GlucoStabilizer for the rest of the shift','Restart the insulin at the old rate'],'Hypoglycemia on a drip is escalated and documented, even after it resolves.','NA 10-204 · hypoglycemia documentation',{ded:'notify'})},
 {sc:'S4',f:DISC,task:qpick('stopdrip',{ded:'stopdrip'})},
 {sc:'S4',f:DISC,task:qpick('discard',{ded:'discard'})}
];

/* ---------- run state ---------- */
let R=null;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function startRun(mode){
  const plantAt=mode==='practice'?'v2':(Math.random()<.5?'v1':'v2');
  const plantVal={}; STEPS.forEach(s=>{if(s.task.type==='verify') plantVal[s.id]=s.task.bad[Math.floor(Math.random()*s.task.bad.length)];});
  R={mode,i:0,plantAt,plantVal,crit:[],ded:[],answers:{},orders:STEPS.map(s=>s.task.type==='pick'?shuffle(s.task.opts.map((_,j)=>j)):null),bags:shuffle(['01','02','04','11']),verify:{},fixed:{},pump:null,gs:null};
  $('launch').hidden=true; $('debrief').hidden=true; $('app').hidden=false; render(); window.scrollTo(0,0);
}
const step=()=>STEPS[R.i];
const planted=s=>s.id===R.plantAt&&!R.fixed[s.id];
function addErr(kind,code){ const list=kind==='crit'?R.crit:R.ded; if(!list.some(e=>e.code===code&&e.step===R.i)) list.push({code,step:R.i,sc:step().sc}); }

/* ---------- task views ---------- */
function viewPick(s){
  const t=s.task, a=R.answers[R.i]||{tries:[],done:false}, order=R.orders[R.i];
  let h=`<div class="ask">${esc(t.prompt)}</div>`;
  order.forEach(j=>{const o=t.opts[j]; const tried=a.tries.includes(j); const last=a.tries[a.tries.length-1]===j;
    const cls=['opt',tried?(o.ok?'right':'wrong'):'',a.done&&o.ok&&!tried&&R.mode==='scored'?'right ghost':''].join(' ');
    h+=`<button type="button" class="${cls}" data-o="${j}" ${a.done||tried?'disabled':''} aria-pressed="${tried}">${esc(o.t)}</button>`;
    if(last) h+=`<div class="fb ${o.ok?'ok':'no'}"><b>${o.ok?'Right.':R.mode==='practice'?'Not this one. Try again.':'Not this one.'}</b> ${o.ok||R.mode==='scored'?t.why:(o.crit?'This one would be a critical error on a real patient. ':'')+'Look at the screen and the reference again.'}${o.ok||R.mode==='scored'?`<span class="ref">${esc(t.ref)}${t.flag?` · <i class="flag">${esc(t.flag)}</i>`:''}</span>`:''}</div>`;
  });
  if(a.done) h+=nextBtn();
  return h;
}
function labelCard(id){ const c=card(id); return `<span class="lbl-pt">${esc(c.bagpt.name)} · MRN ${esc(c.bagpt.mrn)}</span><span class="lbl-drug">${esc(c.drug.toUpperCase())} ${esc(c.dose.toUpperCase())}</span><span class="lbl-conc">FINAL CONC: ${esc(c.conc.toUpperCase())}</span><span class="lbl-exp">EXP ${esc(c.exp)}</span>`; }
function viewBag(){
  const a=R.answers[R.i]||{tries:[],done:false};
  let h=`<div class="ask">Four insulin bags came up from pharmacy for this unit. Which one do you hang for RIVERA, MARISOL?</div><p class="muted">Read each label before you scan. Then scan the wristband and the bag.</p><div class="bags">`;
  R.bags.forEach(id=>{ const tried=a.tries.includes(id), r=bcma('01',id);
    h+=`<button type="button" class="bag ${tried?(r.ok?'right':'wrong'):''}" data-bag="${id}" ${a.done||tried?'disabled':''} aria-label="Bag label ${id}">${labelCard(id)}</button>`; });
  h+=`</div>`;
  const last=a.tries[a.tries.length-1];
  if(last){ const r=bcma('01',last); h+=`<div class="fb ${r.ok?'ok':'no'}"><b>${r.ok?'BCMA: scan passed.':'BCMA alert.'}</b> ${esc(r.msg)}${r.ok?'':(R.mode==='practice'?' Pick again.':'')}</div>`; }
  if(a.done) h+=nextBtn();
  return h;
}
function viewVerify(s){
  const t=s.task, v=R.verify[R.i]||{a:{},done:false}; const bad=planted(s);
  let h=`<div class="seat">Switch seats: you're the <b>second RN</b> now. Check each item yourself on the pump and the screens.</div>`;
  t.items.forEach((it,k)=>{ h+=`<div class="vi"><div class="t">${esc(it)}</div><div class="yn"><button type="button" class="y ${v.a[k]===true?'sel':''}" data-v="${k}" data-yn="1" ${v.done?'disabled':''}>Matches</button><button type="button" class="n ${v.a[k]===false?'sel':''}" data-v="${k}" data-yn="0" ${v.done?'disabled':''}>Doesn't match</button></div></div>`; });
  const all=t.items.every((_,k)=>v.a[k]!==undefined), anyNo=Object.values(v.a).some(x=>x===false);
  if(!v.done) h+=`<div class="vbtns"><button type="button" class="go" id="vsign" ${all&&!anyNo?'':'disabled'}>${esc(t.signLabel)}</button><button type="button" class="go alt" id="vrefuse" ${all&&anyNo?'':'disabled'}>Don't sign: tell the primary RN</button></div>`;
  else h+=`<div class="fb ${v.good?'ok':'no'}">${v.msg}</div>${R.mode==='scored'||(v.good&&!v.recheck)?nextBtn():''}`;
  return h;
}
function viewHands(s){ const a=R.answers[R.i]||{}; return `<div class="ask">${esc(s.task.prompt)}</div><p class="muted">${s.task.type==='gs'?'Work in the GlucoStabilizer window on the right.':'Work on the pump on the right: keys beside the screen, keypad for numbers.'}${R.mode==='practice'?' Hints are on.':''}</p><div id="hstat">${a.done?doneHtml(s):''}</div>`; }
const doneHtml=s=>`<div class="fb ok"><b>Done.</b> ${esc(s.task.doneMsg)}</div>${nextBtn()}`;
function mountWidget(s){
  const el=document.getElementById('widget'); const a=R.answers[R.i]=R.answers[R.i]||{};
  const onErr=(kind,code)=>addErr(kind,code);
  const toast=t=>{ const e=document.getElementById('toast'); e.textContent=t; e.classList.add('on'); clearTimeout(toast.t); toast.t=setTimeout(()=>e.classList.remove('on'),3000); };
  const done=()=>{ a.done=true; const h=document.getElementById('hstat'); if(h) h.innerHTML=doneHtml(s); const n=document.getElementById('next'); if(n) n.focus(); };
  if(s.task.type==='gs') new GsSim({el,practice:R.mode==='practice',...s.task.cfg,mrn:'90001234',name:'RIVERA, MARISOL',onErr,toast,onDone:res=>{R.gs=res;done();}});
  else { const cfg=s.task.cfg; const state=Object.assign({},R.pump||{},cfg.state||{}); new PumpSim({el,practice:R.mode==='practice',goal:cfg.goal,target:cfg.target,state,onErr,toast,onDone:st=>{R.pump=st;done();}}); }
}
const nextBtn=()=>`<button type="button" class="go" id="next">${R.i===STEPS.length-1?'Finish':'Continue'}</button>`;

/* ---------- render ---------- */
function render(){
  const s=step(), f=s.f, sc=SC.find(x=>x.id===s.sc), rail=RAILS[f.rail];
  let strip={...f.strip}, panel=f.panel?f.panel():'';
  if(s.task.type==='verify'){ const rate=planted(s)?R.plantVal[s.id]:s.task.rate; if(planted(s)) strip.pump={v:rate,s:'set · verifying'};
    panel=pumpPanel(rate,'STANDBY','#8eb7b4',false,{'lcd-line-1':'Regular insulin · 1 unit/mL','lcd-line-2':`Dose: ${rate} units/hr`,'lcd-line-3':`Calculated rate: ${rate} mL/h`,'lcd-line-4':'VTBI: 80 mL'}); }
  if(s.task.type==='bag'){ panel=`<div class="ph"><b>Cerner PowerChart</b><span class="tag">MAR · BCMA</span></div><div class="pb"><div class="kv"><span class="k">Patient</span><span><b>RIVERA, MARISOL</b> · MRN 90001234</span><span class="k">Order</span><span><b>insulin regular</b> 100 units/100 mL (1 unit/mL) IV continuous · rate per GlucoStabilizer</span><span class="k">Scenario date</span><span>12/18/2026</span></div></div>`; }
  const chip=(k,l)=>{const c=strip[k];return `<div class="chip ${c.cls||''} ${f.focus===k?'focus':''}"><div class="k">${l}</div><div class="v">${esc(c.v)}</div><div class="s">${esc(c.s)}</div></div>`;};
  const hands=s.task.type==='gs'||s.task.type==='pump';
  if(hands&&!(R.answers[R.i]||{}).done){ const pp=R.pump, run=pp&&pp.running;
    if(s.task.type==='gs') strip.gs={v:'—',s:'enter the BG in GS'};
    if(s.task.type==='gs'||s.task.cfg.goal==='program'||s.task.cfg.goal==='change'||s.task.cfg.goal==='pause') strip.pump=run||s.task.cfg.goal==='pause'?{v:String(s.task.cfg.goal==='pause'?8.1:pp.rate),s:'infusing'}:{v:'OFF',s:'channel A standby'}; }
  if(hands) panel='<div id="widget"></div>';
  const body=s.task.type==='pick'?viewPick(s):s.task.type==='bag'?viewBag():hands?viewHands(s):viewVerify(s);
  const done=Math.round(100*R.i/STEPS.length);
  $('app').innerHTML=`<div class="mhead"><div><div class="scn">${esc(sc.id)} · ${esc(sc.title)}</div><div class="muted">${esc(sc.sub)}</div></div><div class="mode ${R.mode}">${R.mode==='practice'?'Practice · coaching on':'Scored run'}</div><div class="prog" role="progressbar" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress"><span style="width:${done}%"></span></div></div>
   <div class="pt"><b>${P.name}</b><span>${P.meta}</span></div>
   <div class="rail">${rail.map((r,j)=>`<span class="${j<f.railIdx?'done':j===f.railIdx?'on':''}">${j+1} · ${r}</span>`).join('')}</div>
   <div class="strip">${chip('bg','Last BG · meter')}${chip('gs','GS order')}${chip('pump','Pump · channel A')}${chip('mar','MAR · charted')}</div>
   <div class="mwork"><section class="card task"><div class="where">${esc(f.where)}</div><h2>${esc(f.title)}</h2>${R.mode==='practice'&&f.todo?`<details><summary>At the bedside</summary><ol>${f.todo.map(t=>`<li>${esc(t)}</li>`).join('')}</ol></details>`:''}${body}</section><section class="panel">${panel}</section></div>`;
  document.querySelectorAll('.pumpwrap').forEach(w=>{let lcd={};try{lcd=JSON.parse(w.dataset.lcd||'{}')}catch(e){}Object.entries(lcd).forEach(([id,t])=>{const el=w.querySelector('#'+id);if(el)el.textContent=t;});});
  if(hands) mountWidget(s);
  SCORM.set('cmi.core.lesson_location',String(R.i));
}

/* ---------- actions ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled) return;
  if(b.dataset.start){ startRun(b.dataset.start); return; }
  if(!R) return; const s=step();
  if(b.id==='next'){ if(R.i<STEPS.length-1){ R.i++; render(); window.scrollTo(0,0); const t=document.querySelector('.task h2'); if(t){t.tabIndex=-1;t.focus();} } else finish(); return; }
  if(b.dataset.o!==undefined){ const j=+b.dataset.o, o=s.task.opts[j], a=R.answers[R.i]=R.answers[R.i]||{tries:[],done:false};
    a.tries.push(j); if(a.tries.length===1&&!o.ok){ if(o.crit) addErr('crit',o.crit); else if(s.task.crit) addErr('crit',s.task.crit); else if(s.task.ded) addErr('ded',s.task.ded); }
    if(o.ok||R.mode==='scored') a.done=true; render(); return; }
  if(b.dataset.bag){ const a=R.answers[R.i]=R.answers[R.i]||{tries:[],done:false}; const r=bcma('01',b.dataset.bag); a.tries.push(b.dataset.bag);
    if(a.tries.length===1&&!r.ok) addErr('ded','bag'); if(r.ok||R.mode==='scored') a.done=true; render(); return; }
  if(b.dataset.v!==undefined){ const v=R.verify[R.i]=R.verify[R.i]||{a:{},done:false}; v.a[b.dataset.v]=b.dataset.yn==='1'; render(); return; }
  if(b.id==='vsign'||b.id==='vrefuse'){ const v=R.verify[R.i], t=s.task, bad=planted(s), signed=b.id==='vsign';
    const exp=t.items.map((_,k)=>!(bad&&k===t.pumpItem)); const miss=t.items.some((_,k)=>v.a[k]!==exp[k]);
    v.done=true;
    if(bad&&signed){ v.good=false; v.msg=`<b>Critical error.</b> The pump shows ${esc(R.plantVal[s.id])}, not ${esc(t.rate)}. You signed a mismatch. Read the pump screen itself, not what you expect to see.`; addErr('crit','cosignMismatch'); }
    else if(bad&&!signed){ v.good=!miss; v.msg=`<b>Caught it.</b> The pump showed ${esc(R.plantVal[s.id])}. The primary RN reprograms it to ${esc(t.rate)}${R.mode==='practice'?'. Check it again.':'.'}`; if(R.mode==='practice'){ v.recheck=true; R.fixed[s.id]=true; setTimeout(()=>{R.verify[R.i]={a:{},done:false};render();},1800);} }
    else if(!bad&&!signed){ v.good=false; v.msg=`<b>This one was right.</b> Everything matched, so the setup could be signed. Look again at what you marked “Doesn't match.”`; addErr('ded','verifyFalse'); if(R.mode==='practice') setTimeout(()=>{R.verify[R.i]={a:{},done:false};render();},2200); }
    else { v.good=!miss; v.msg=miss?'<b>Signed.</b> Everything did match, but check the items you marked: an independent check means reading each value yourself.':'<b>Signed.</b> Independent check done: order, GS, pump, bag and patient all agree.'; }
    render(); return; }
  if(b.id==='again'){ startRun(R.mode); return; }
  if(b.id==='toscored'){ startRun('scored'); return; }
  if(b.id==='home'){ $('app').hidden=true; $('debrief').hidden=true; $('launch').hidden=false; return; }
});

/* ---------- finish ---------- */
function finish(){
  const pass=R.crit.length===0, score=Math.max(0,100-R.crit.length*34-R.ded.length*5);
  if(R.mode==='scored'){ SCORM.set('cmi.core.score.raw',pass?100:Math.min(score,79)); SCORM.set('cmi.core.score.min',0); SCORM.set('cmi.core.score.max',100); SCORM.set('cmi.core.lesson_status',pass?'passed':'failed'); SCORM.commit(); }
  const list=(arr,dict)=>{ if(!arr.length) return '<p class="muted">None.</p>'; const g={}; arr.forEach(e=>{const k=e.sc+'|'+e.code; g[k]=g[k]||{...e,n:0}; g[k].n++;}); return `<ul>${Object.values(g).map(e=>`<li><b>${esc(e.sc)}</b> · ${esc(dict[e.code])}${e.n>1?` (×${e.n})`:''}</li>`).join('')}</ul>`; };
  $('app').hidden=true; $('debrief').hidden=false;
  $('debrief').innerHTML=`<div class="dbox"><div class="scn">${R.mode==='practice'?'Practice complete':'Scored run complete'}</div><h1>${R.mode==='scored'?(pass?'Passed: zero critical errors':'Not passed: critical error'):(pass?'No critical errors':'Practice had a critical error')}</h1>
   <div class="dgrid"><div><h2>Critical errors</h2>${list(R.crit,CRIT)}</div><div><h2>Coaching points</h2>${list(R.ded,DED)}</div></div>
   <div class="four"><div><b>BG</b><span>meter</span></div><div><b>GS order</b><span>GlucoStabilizer</span></div><div><b>Pump</b><span>Alaris</span></div><div><b>Chart</b><span>Cerner</span></div></div>
   <p class="lede">These four don't share data. You carry the number between them, and the second RN checks it at setup, every new bag and every rate change.</p>
   <div class="vbtns">${R.mode==='practice'?'<button type="button" class="go" id="toscored">Start the scored run</button><button type="button" class="go alt" id="again">Practice again</button>':(pass?'<button type="button" class="go alt" id="home">Back to start</button>':'<button type="button" class="go" id="again">Try the scored run again</button><button type="button" class="go alt" id="home">Back to start</button>')}</div>
   <p class="muted">${R.mode==='scored'?(SCORM.api?'Your result was sent to HealthStream.':'Not running inside HealthStream, so no result was recorded.'):'Practice isn\'t recorded.'}</p></div>`;
  window.scrollTo(0,0);
}
})();
