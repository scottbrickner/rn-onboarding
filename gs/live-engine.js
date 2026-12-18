/* Facilitator (projector) engine for the GlucoStabilizer live class.
   Runs after the storyboard definitions (P, RAIL, esc, st, pumpSvg, F) and common.js. */
const {Q,PREPOST,CONF,PRED,PRED_OF,CATS,rpc,uid,store,bcma,card}=GS;
const $=id=>document.getElementById(id);

/* ---------- run of show (45 min, 4 interactions) ---------- */
const fr=(i,extra)=>Object.assign({},F[i],{rail:'r1',railIdx:F[i].step},extra||{});
const SEG=[
 {kind:'lobby',label:'Check-in',min:'0–5'},
 ...PREPOST.map((id,i)=>({kind:'q',qid:id,key:'pre-'+id,label:`Before we start · ${i+1} of ${PREPOST.length}`})),
 {kind:'step',label:'Interaction 1 · Start the drip',f:fr(0),crowd:'Read the order on the screen. What are the target range and the initial multiplier?'},
 {kind:'step',label:'Interaction 1 · Start the drip',f:fr(1),crowd:'Watch the priming. How much insulin goes through the new tubing, and why?',primaryText:'Prime at least 20 mL, label the tubing, I-TRACE, connect with the pump off.'},
 {kind:'step',label:'Interaction 1 · Start the drip',f:fr(2),primaryText:'Check the BG with the meter (254). Same RN tests and treats.'},
 {kind:'step',label:'Interaction 1 · Start the drip',f:fr(3),primaryText:'Start GlucoStabilizer, enter 254 twice, read the order. Second RN checks the GS settings against the order.'},
 {kind:'step',label:'Interaction 1 · Start the drip',f:fr(4),primaryText:'Program channel A for 3.9 units/hr. Stop on Review. Don\'t press START.',verifyPump:'3.9'},
 {kind:'step',id:'bcma1',label:'Interaction 1 · Start the drip',f:fr(5),primary:'bcma',crowd:'Get your decoy card ready. You\'ll scan it next.'},
 {kind:'cards',round:1,label:'Interaction 1 · Decoy cards'},
 {kind:'step',id:'v1',label:'Interaction 1 · Start the drip',f:fr(6),second:'verify',signLabel:'Witness: verified, sign Begin Bag',
   items:['Wristband: RIVERA, MARISOL, MRN 90001234','Bag: insulin regular 100 units/100 mL = 1 unit/mL','GS order: 3.9 units/hr from BG 254','Pump channel A: 3.9 units/hr = 3.9 mL/h','Tubing primed, labeled, I-TRACE done'],pumpItem:3,rate:'3.9',bad:'39',
   crowd:'Watch the second RN. Would you sign?'},
 {kind:'step',label:'Interaction 1 · Start the drip',f:fr(7),primaryText:'Chart Begin Bag with the witness, then press START.'},
 {kind:'step',label:'Interaction 1 · Start the drip',f:fr(8),primaryText:'Lock Program. Don\'t close GlucoStabilizer with the X.'},
 {kind:'q',qid:'bcmapump',key:'cp-bcmapump',label:'Checkpoint · Interaction 1'},
 {kind:'step',label:'Interaction 2 · Titrate',f:FR.t0,crowd:'Don\'t say it out loud yet. The next question is yours.'},
 {kind:'q',qid:'confirm',key:'cp-confirm',label:'Interaction 2 · Titrate'},
 {kind:'step',label:'Interaction 2 · Titrate',f:FR.t1,primaryText:'Repeat the test, add the repeat-test comment, enter 412 in GS.'},
 {kind:'step',label:'Interaction 2 · Titrate',f:FR.t2,primaryText:'Enter 412 twice. Read the new order out loud.'},
 {kind:'step',id:'v2',label:'Interaction 2 · Titrate',f:FR.t3,
   second:'verify',signLabel:'Co-sign the rate change',items:['BG entered in GS: 412 (confirmed by repeat)','GS order: 10.6 units/hr','Pump channel A: 10.6 units/hr = 10.6 mL/h','Bag: insulin 1 unit/mL, this patient'],pumpItem:2,rate:'10.6',bad:'106',crowd:'Find the pump rate on the screen. Does it match GS?'},
 {kind:'step',label:'Interaction 2 · Titrate',f:FR.t4,primaryText:'Chart the rate change in IV Drips and get the co-sign.'},
 {kind:'q',qid:'hi20',key:'cp-hi20',label:'Checkpoint · Interaction 2'},
 {kind:'step',label:'Interaction 3 · Hypoglycemia',f:FR.h0},
 {kind:'q',qid:'hypo',key:'cp-hypo',label:'Interaction 3 · Hypoglycemia'},
 {kind:'step',label:'Interaction 3 · Hypoglycemia',f:FR.h1,primaryText:'Pause channel A, give D50 14 mL, chart it. Set the 15-minute recheck.'},
 {kind:'q',qid:'recheck',key:'cp-recheck',label:'Interaction 3 · Hypoglycemia'},
 {kind:'step',label:'Interaction 3 · Hypoglycemia',f:FR.h2,primaryText:'Enter 118, follow GS, notify the provider, document.'},
 {kind:'q',qid:'stopdrip',key:'cp-stopdrip',label:'Coming off the drip'},
 {kind:'q',qid:'discard',key:'cp-discard',label:'Coming off the drip'},
 ...PREPOST.map((id,i)=>({kind:'q',qid:id,key:'post-'+id,label:`Last check · ${i+1} of ${PREPOST.length}`})),
 {kind:'debrief',label:'Debrief'}
];

/* ---------- host state ---------- */
let code=GS.roomFromHash(), key=null, H=null;
const HK=c=>'gs_host_'+c;
function loadHost(){ try{H=JSON.parse(store(HK(code))||'null')}catch(e){H=null} if(!H||!H.key) return false; key=H.key; return true; }
function saveHost(){ store(HK(code),JSON.stringify(H)); }
function newHost(k){ H={key:k,seg:0,cursor:0,q:{},counts:{},bcma:{},verify:{},cards:{},inject:{},lastRef:null}; }

async function createRoom(){
  const k=uid()+uid().slice(0,8);
  const c=await rpc('gs_create_room',{p_host_key:k});
  code=c; newHost(k); key=k; saveHost(); location.hash=c; await publish(); render();
}

/* ---------- what phones see ---------- */
function refOf(f){ if(!f||!f.strip) return null; const s=f.strip; const u=(o,sfx)=>o.v==='—'?'—':o.v+(sfx&&/^\d/.test(o.v)?sfx:''); return {bg:u(s.bg),gs:u(s.gs,' u/hr'),pump:u(s.pump,' mL/h'),mar:s.mar.v==='—'?'—':s.mar.v}; }
function qState(seg){ const q=Q[seg.qid], qs=H.q[seg.key]||{}; return {qkey:seg.key,text:q.text,opts:q.opts,open:!!qs.open,reveal:!!qs.reveal,...(qs.reveal?{answer:q.answer,why:q.why,ref:q.ref}:{})}; }
function phoneState(){
  const seg=SEG[H.seg]; const st={mode:seg.kind==='step'?'step':seg.kind,label:seg.label,seg:H.seg};
  if(seg.kind==='step'){ const r=refOf(seg.f); if(r){ if(seg.second==='verify'&&H.inject[seg.id]) r.pump=seg.bad+' mL/h'; H.lastRef=r; } }
  st.ref=H.lastRef||{bg:'—',gs:'—',pump:'OFF',mar:'—'};
  if(seg.kind==='lobby'){ st.title='Scan to join'; }
  if(seg.kind==='q') st.q=qState(seg);
  if(seg.kind==='cards') st.cards={round:seg.round,phase:(H.cards['r'+seg.round]||{}).closed?'closed':'open'};
  if(seg.kind==='step'){ st.step={id:seg.id||('s'+H.seg),title:seg.f.title,crowd:seg.crowd||null,primary:seg.primary||null,primaryText:seg.primaryText||null,second:seg.second||null,items:seg.items||null,signLabel:seg.signLabel||null}; }
  if(seg.kind==='debrief'){ st.title='Where the four systems don\'t talk'; st.sub='BG, GlucoStabilizer, the pump and the chart don\'t share data. You carry the number between them, and the second RN checks it.'; }
  return st;
}
let pubBusy=false, pubAgain=false;
async function publish(){ if(!code||!key) return; if(pubBusy){pubAgain=true;return;} pubBusy=true; try{ await rpc('gs_set_state',{p_code:code,p_host_key:key,p_state:phoneState()}); $('net').textContent=''; }catch(e){ $('net').textContent='Not connected: phones may not update'; } pubBusy=false; if(pubAgain){pubAgain=false;publish();} saveHost(); }

/* ---------- live data ---------- */
let room={joined:0,roles:{}};
async function pollRoom(){ if(!code) return; try{ const s=await rpc('gs_get_state',{p_code:code}); if(s){ const ch=s.joined!==room.joined||JSON.stringify(s.roles)!==JSON.stringify(room.roles); room={joined:s.joined,roles:s.roles||{}}; if(ch) renderTop(); } }catch(e){} }
async function pollActs(){
  if(!code||!key) return;
  try{
    const a=await rpc('gs_acts_since',{p_code:code,p_host_key:key,p_after:H.cursor||0}); if(!a||!a.length) return;
    a.forEach(x=>{ H.cursor=Math.max(H.cursor||0,x.id);
      if(x.kind==='bcma') H.bcma[x.p.step]={...x.p,at:Date.now()};
      if(x.kind==='verify') H.verify[x.p.step]={...x.p,at:Date.now()};
      if(x.kind==='cardscan'){ const seg=SEG[H.seg]; const r='r'+(seg.kind==='cards'?seg.round:1); (H.cards[r]=H.cards[r]||{scans:{}}).scans=H.cards[r].scans||{}; H.cards[r].scans[x.pid]={card:x.p.card,pred:x.p.pred,code:x.p.code}; }
    });
    saveHost(); renderBody();
  }catch(e){}
}
async function pollCounts(keys){ for(const k of keys){ try{ H.counts[k]=await rpc('gs_counts',{p_code:code,p_qkey:k}); }catch(e){} } saveHost(); }
setInterval(async()=>{ const seg=SEG[H&&H.seg]; if(!seg) return; if(seg.kind==='q'){ await pollCounts([seg.key]); renderBody(); } },1500);
setInterval(pollActs,1200); setInterval(pollRoom,2000);

/* ---------- rendering ---------- */
function joinURL(){ return new URL('join.html'+(GS.MOCK?'?mock':'')+'#'+code,location.href).href; }
function qrSvg(text,size){ try{ const q=qrcode(0,'M'); q.addData(text); q.make(); return q.createSvgTag({cellSize:Math.max(2,Math.floor(size/(q.getModuleCount()+8))),margin:4,scalable:true}); }catch(e){ return `<div class="qrfail">${esc(text)}</div>`; } }
function renderTop(){
  const r=room.roles||{};
  $('topright').innerHTML=code?`<div class="qrsm" aria-hidden="true">${qrSvg(joinURL(),84)}</div><div><div class="rc">Room <b>${esc(code)}</b></div><div class="jn">${room.joined||0} joined</div></div>
   <div class="rolepill ${r.primary?'on':''}">Primary RN <b>${r.primary?'✓':'open'}</b>${r.primary?'<button type="button" data-rel="primary" aria-label="Release Primary RN">Release</button>':''}</div>
   <div class="rolepill ${r.second?'on':''}">Second RN <b>${r.second?'✓':'open'}</b>${r.second?'<button type="button" data-rel="second" aria-label="Release Second RN">Release</button>':''}</div>`:'';
}
function bars(seg){
  const q=Q[seg.qid], c=H.counts[seg.key]||{total:0,cells:[]}, qs=H.q[seg.key]||{};
  const n=q.opts.map(()=>[0,0,0,0]); c.cells.forEach(x=>{ if(n[x.c]) n[x.c][x.f||0]++; });
  const tot=c.total||0, show=qs.show||qs.reveal;
  const sureWrong=c.cells.filter(x=>x.c!==q.answer&&x.f===3).length;
  let h=`<ol class="qopts">`;
  q.opts.forEach((o,i)=>{ const t=n[i].reduce((a,b)=>a+b,0), pct=tot?Math.round(100*t/tot):0; const right=qs.reveal&&i===q.answer;
    h+=`<li class="${right?'right':''} ${qs.reveal&&i!==q.answer?'dimq':''}"><div class="qt"><span class="ql">${String.fromCharCode(65+i)}</span>${esc(o)}</div>${show?`<div class="bar"><div class="seg3" style="width:${tot?100*n[i][3]/tot:0}%" title="Sure"></div><div class="seg2" style="width:${tot?100*n[i][2]/tot:0}%" title="Fairly sure"></div><div class="seg1" style="width:${tot?100*(n[i][1]+n[i][0])/tot:0}%" title="Guessing or not rated"></div><span class="pct">${pct}% · ${t}</span></div>`:''}</li>`; });
  h+=`</ol>`;
  if(show) h+=`<div class="legend"><span class="k3"></span>Sure <span class="k2"></span>Fairly sure <span class="k1"></span>Guessing / not rated</div>`;
  if(qs.reveal) h+=`<div class="why big">${q.why}<div class="ref">${esc(q.ref)}${q.flag?` · <span class="flag">${esc(q.flag)}</span>`:''}</div></div>${sureWrong?`<div class="callout">${sureWrong} ${sureWrong===1?'person was':'people were'} sure of a wrong answer. Those are the ones worth talking through.</div>`:''}`;
  return {h,tot};
}
function liveCol(seg){
  const r=room.roles||{}; let h=`<div class="lh">Live</div>`;
  if(seg.primary==='bcma'){
    const b=H.bcma[seg.id];
    h+=`<div class="lb"><b>Primary RN scan</b>${!r.primary?'<p class="muted">Waiting for a volunteer to tap <b>Primary RN</b>.</p>':!b?'<p class="muted">Waiting for the wristband and bag scans…</p>':`<div class="res ${b.ok?'ok':'no'}"><b>${b.ok?'Scan passed':'BCMA alert'}</b>${esc(bcma(b.band,b.bag).msg)}</div>`}
      <div class="sim">No phone handy? <button type="button" data-sim="clean">Simulate a clean scan</button></div></div>`;
  }
  if(seg.second==='verify'){
    const v=H.verify[seg.id], inj=!!H.inject[seg.id];
    const exp=seg.items.map((_,i)=>!(inj&&i===seg.pumpItem));
    h+=`<div class="lb"><b>Second RN check</b>`;
    if(!r.second) h+=`<p class="muted">Waiting for a volunteer to tap <b>Second RN</b>.</p>`;
    else if(!v) h+=`<p class="muted">The second RN is checking on their phone…</p>`;
    else{ const miss=v.items.map((a,i)=>a!==exp[i]); const good=v.signed===!inj&&!miss.some(Boolean);
      h+=`<ul class="vres">${seg.items.map((t,i)=>`<li class="${v.items[i]?'y':'n'} ${miss[i]?'miss':''}">${v.items[i]?'✓':'✗'} ${esc(t)}${miss[i]?' <em>(check this)</em>':''}</li>`).join('')}</ul><div class="res ${good?'ok':'no'}"><b>${v.signed?'Signed':'Refused to sign'}</b>${good?(inj?'Caught the mismatch. That\'s the whole point of the check.':'Independent check done.'):(inj&&v.signed?'Signed with a mismatch on the pump. Critical error.':'Look again at the items marked.')}</div>`; }
    h+=`<label class="inj"><input type="checkbox" data-inject="${seg.id}" ${inj?'checked':''}> Plant an error: pump shows ${esc(seg.bad)}</label></div>`;
  }
  if(seg.crowd) h+=`<div class="lb"><b>Everyone</b><p>${esc(seg.crowd)}</p></div>`;
  if(seg.primaryText) h+=`<div class="lb"><b>Primary RN</b><p>${esc(seg.primaryText)}</p></div>`;
  return h;
}
function renderStep(seg){
  const f=seg.f, rail=RAILS[f.rail], inj=seg.id&&H.inject[seg.id];
  const strip={...f.strip}; if(seg.second==='verify'&&inj){ strip.pump={v:seg.bad,s:'set · verifying'}; }
  const chip=(k,l)=>{const c=strip[k];return `<div class="chip ${c.cls||''} ${f.focus===k?'focus':''}"><div class="k">${l}</div><div class="v">${esc(c.v)}</div><div class="s">${esc(c.s)}</div></div>`;};
  let panel=f.panel?f.panel():'';
  if(seg.second==='verify'){ const rate=inj?seg.bad:seg.rate; panel=pumpPanel(rate,'STANDBY','#8eb7b4',false,{'lcd-line-1':'Regular insulin · 1 unit/mL','lcd-line-2':`Dose: ${rate} units/hr`,'lcd-line-3':`Calculated rate: ${rate} mL/h`,'lcd-line-4':'VTBI: 80 mL'}); }
  if(seg.primary==='bcma'){ const b=H.bcma[seg.id]; panel=`<div class="ph"><b>Cerner PowerChart</b><span class="tag">MAR · BCMA</span></div><div class="pb"><div class="kv"><span class="k">Patient</span><span><b>RIVERA, MARISOL</b> · MRN 90001234</span><span class="k">Medication</span><span><b>insulin regular</b> 100 units/100 mL IV continuous · rate per GlucoStabilizer</span></div><p style="margin-top:14px"><span class="btnm ${b&&b.band?'ok':'hl'}">${b&&b.band?'✓ ':''}Wristband</span><span class="btnm ${b&&b.bag?(b.ok?'ok':'bad'):b&&b.band?'hl':''}">${b&&b.bag?(b.ok?'✓ ':'✗ '):''}Bag</span></p>${b&&b.bag?`<div class="res ${b.ok?'ok':'no'}"><b>${b.ok?'Scan passed':'BCMA alert'}</b>${esc(bcma(b.band,b.bag).msg)}</div>`:''}</div>`; }
  return `<div class="pt"><b>${P.name}</b><span>${P.meta}</span></div>
   <div class="rail">${rail.map((r,j)=>`<span class="${j<f.railIdx?'done':j===f.railIdx?'on':''}">${j+1} · ${r}</span>`).join('')}</div>
   <div class="strip">${chip('bg','Last BG · meter')}${chip('gs','GS order')}${chip('pump','Pump · channel A')}${chip('mar','MAR · charted')}</div>
   <div class="work3"><aside class="card"><div class="where">${esc(f.where)}</div><h2>${esc(f.title)}</h2><ol>${f.todo.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><div class="why">${f.why}<div class="ref">${esc(f.ref)}</div></div></aside>
   <section class="panel">${panel}</section><aside class="live">${liveCol(seg)}</aside></div>`;
}
function renderCards(seg){
  const R=H.cards['r'+seg.round]||{}, scans=Object.values(R.scans||{});
  let h=`<div class="qhead"><div class="seglabel">${esc(seg.label)}</div><h1 class="qtext">Decoy cards: predict, then scan</h1></div>
   <div class="cardsgrid"><div class="card"><ol class="steps"><li>Look at the wristband and the bag label on your card.</li><li>On your phone, predict what BCMA will say.</li><li>Then scan your card.</li></ol><p class="muted">No card? Ask for one. The camera won't work? Type the number on the card.</p></div>
   <div class="card center"><div class="bignum">${scans.length}</div><div class="muted">cards scanned</div></div></div>`;
  if(R.revealed){
    const by={}; scans.forEach(s=>{(by[s.code]=by[s.code]||{n:0,right:0}).n++; if(PRED_OF[s.code]===s.pred) by[s.code].right++;});
    const caught=scans.filter(s=>s.code!=='clean'&&PRED_OF[s.code]===s.pred).length, alerts=scans.filter(s=>s.code!=='clean').length;
    h+=`<table class="tt"><thead><tr><th scope="col" style="width:46%">What was on the card</th><th scope="col" style="width:18%">Cards</th><th scope="col" style="width:36%">Called it before scanning</th></tr></thead><tbody>${Object.keys(CATS).map(k=>`<tr><th scope="row">${esc(CATS[k])}</th><td>${by[k]?by[k].n:0}</td><td>${by[k]?by[k].right:0}</td></tr>`).join('')}</tbody></table>
    <div class="callout">${caught} of ${alerts} label errors were caught by a person before the scanner. ${by.clean?by.clean.n:0} cards passed: who has checked the pump yet?</div>`;
  }
  return h;
}
function renderDebrief(){
  const row=id=>{ const q=Q[id]; const pc=k=>{const c=H.counts[k];if(!c||!c.total)return {p:'—',sw:'—'};const r=c.cells.filter(x=>x.c===q.answer).length;return {p:Math.round(100*r/c.total)+'%',sw:c.cells.filter(x=>x.c!==q.answer&&x.f===3).length};};
    const a=pc('pre-'+id), b=pc('post-'+id); return `<tr><th scope="row">${esc(q.text)}</th><td>${a.p}</td><td>${b.p}</td><td>${a.sw} → ${b.sw}</td></tr>`; };
  return `<div class="qhead"><div class="seglabel">Debrief</div><h1 class="qtext">Where the four systems don't talk</h1></div>
   <div class="four"><div><b>BG</b><span>meter</span></div><div><b>GS order</b><span>GlucoStabilizer</span></div><div><b>Pump</b><span>Alaris</span></div><div><b>Chart</b><span>Cerner</span></div></div>
   <p class="lede">None of these share data. You carry the number between them, and the second RN checks it at setup, every new bag and every rate change.</p>
   <table class="tt"><thead><tr><th scope="col" style="width:58%">Check-in question</th><th scope="col" style="width:12%">Before</th><th scope="col" style="width:12%">After</th><th scope="col" style="width:18%">Sure but wrong</th></tr></thead><tbody>${PREPOST.map(row).join('')}</tbody></table>`;
}
function renderBody(){
  if(!code){ $('body').innerHTML=`<div class="start"><h1>GlucoStabilizer live class</h1><p>Start a room, then put this screen on the projector. Learners scan the code to follow along on their phones.</p><button type="button" class="go" id="create">Start a room</button><p class="muted">Already running? Open this page with the room code after #, e.g. live.html#ABCD.</p></div>`; return; }
  if(!H){ $('body').innerHTML=`<div class="start"><h1>Room ${esc(code)}</h1><p>This browser isn't the host for that room. Start a new room, or open the host link on the computer that created it.</p><button type="button" class="go" id="create">Start a new room</button></div>`; return; }
  const seg=SEG[H.seg]; let h='';
  if(seg.kind==='lobby') h=`<div class="lobby"><div class="qrbig">${qrSvg(joinURL(),360)}</div><div><div class="seglabel">Check-in</div><h1 class="qtext">Scan to join</h1><p class="lede">Open your camera, scan the code, keep the page open. Questions and scan steps show up on your phone as we go.</p><p class="url">${esc(joinURL().replace(/^https?:\/\//,''))}</p><div class="bignum">${room.joined||0}</div><div class="muted">in the room</div><p class="lede" style="margin-top:18px">Volunteers: tap <b>Primary RN</b> or <b>Second RN</b> at the bottom of your phone.</p></div></div>`;
  else if(seg.kind==='q'){ const q=Q[seg.qid], qs=H.q[seg.key]||{}, b=bars(seg);
    h=`<div class="qhead"><div class="seglabel">${esc(seg.label)}</div><h1 class="qtext">${esc(q.text)}</h1></div>${b.h}
     <div class="qctl"><button type="button" data-q="open" class="${qs.open?'on':''}">${qs.open?'Close answers':'Open answers'}</button><button type="button" data-q="show" class="${qs.show?'on':''}">${qs.show?'Hide results':'Show results'}</button><button type="button" data-q="reveal" class="${qs.reveal?'on':''}">${qs.reveal?'Hide answer':'Reveal answer'}</button><span class="muted">${b.tot} answered · keys O, S, R</span></div>`; }
  else if(seg.kind==='step') h=renderStep(seg);
  else if(seg.kind==='cards'){ const R=H.cards['r'+seg.round]||{}; h=renderCards(seg)+`<div class="qctl"><button type="button" data-c="close" class="${R.closed?'on':''}">${R.closed?'Reopen scanning':'Close scanning'}</button><button type="button" data-c="reveal" class="${R.revealed?'on':''}">${R.revealed?'Hide results':'Show results'}</button></div>`; }
  else if(seg.kind==='debrief') h=renderDebrief();
  $('body').innerHTML=h;
  document.querySelectorAll('.pumpwrap').forEach(w=>{ let lcd={}; try{lcd=JSON.parse(w.dataset.lcd||'{}')}catch(e){} Object.entries(lcd).forEach(([id,t])=>{const el=w.querySelector('#'+id); if(el) el.textContent=t;}); });
  $('segname').textContent=`${H.seg+1} / ${SEG.length} · ${seg.label}`;
  $('prev').disabled=H.seg===0; $('next').disabled=H.seg===SEG.length-1;
}
function render(){ renderTop(); renderBody(); }

/* ---------- controls ---------- */
async function go(d){ if(!H) return; const n=Math.max(0,Math.min(SEG.length-1,H.seg+d)); if(n===H.seg) return;
  const cur=SEG[H.seg]; if(cur.kind==='q'&&H.q[cur.key]) H.q[cur.key].open=false;   // leaving a question closes it
  H.seg=n; const seg=SEG[n];
  if(seg.kind==='q'&&!H.q[seg.key]) H.q[seg.key]={open:true};                     // arriving opens it
  if(seg.kind==='debrief') await pollCounts(PREPOST.flatMap(id=>['pre-'+id,'post-'+id]));
  renderBody(); window.scrollTo(0,0); publish(); }
$('prev').addEventListener('click',()=>go(-1)); $('next').addEventListener('click',()=>go(1));
document.addEventListener('click',async e=>{
  const t=e.target.closest('button,input'); if(!t) return;
  if(t.id==='create'){ t.disabled=true; try{ await createRoom(); }catch(err){ t.disabled=false; alert('Could not start a room. Check the connection.'); } return; }
  if(t.dataset.rel){ try{ await rpc('gs_release',{p_code:code,p_host_key:key,p_role:t.dataset.rel}); }catch(err){} pollRoom(); return; }
  const seg=H&&SEG[H.seg]; if(!seg) return;
  if(t.dataset.q){ const qs=H.q[seg.key]=H.q[seg.key]||{}; const k=t.dataset.q; qs[k]=!qs[k]; if(k==='reveal'&&qs.reveal) qs.open=false; renderBody(); publish(); }
  if(t.dataset.c){ const R=H.cards['r'+seg.round]=H.cards['r'+seg.round]||{scans:{}}; if(t.dataset.c==='close') R.closed=!R.closed; else R.revealed=!R.revealed; renderBody(); publish(); }
  if(t.dataset.sim){ H.bcma[seg.id]={step:seg.id,band:'01',bag:'01',ok:true,code:'clean',sim:true}; saveHost(); renderBody(); }
  if(t.dataset.inject){ H.inject[t.dataset.inject]=t.checked; delete H.verify[t.dataset.inject]; saveHost(); renderBody(); publish(); }
});
document.addEventListener('keydown',e=>{
  if(e.target.closest('input,textarea,select')) return;
  if(e.key==='ArrowRight'||e.key==='PageDown') go(1);
  else if(e.key==='ArrowLeft'||e.key==='PageUp') go(-1);
  else { const map={o:'open',s:'show',r:'reveal'}; const k=map[e.key.toLowerCase()]; const b=k&&document.querySelector(`[data-q="${k}"]`); if(b) b.click(); }
});
addEventListener('hashchange',()=>{ code=GS.roomFromHash(); if(code&&!loadHost()) H=null; render(); });

/* ---------- boot ---------- */
if(code&&!loadHost()) H=null;
render(); if(H) publish(); pollRoom();
