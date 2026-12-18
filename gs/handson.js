/* Hands-on GlucoStabilizer and infusion pump for the self-paced module.
   Ported from the v0.4 sim; each widget runs one task and reports back.
   Needs: PUMP_SVG (pumpsvg.js), LCD_SCREENS (screens.js), tubeSvg + esc (storyboard defs). */
const r1=n=>Math.round(n*10)/10;
const fmtR=n=>(Math.round(n*10)/10).toFixed(1).replace(/\.0$/,'.0');

/* ---------------- GlucoStabilizer ---------------- */
function gsCalc(bg,m,first){
  // Keck GS rules used in this module: rate=(BG−60)×multiplier; above 180 → +0.01; below 140 → −max(20%,0.01); ≤70 → hold + D50=(100−BG)×0.4
  if(bg<=70) return {hold:true,rate:0,d50:Math.round((100-bg)*0.4),m:Math.max(0.01,r1(m*100*0.8)/100),next:15};
  let mm=m; if(!first){ if(bg>180) mm=+(m+0.01).toFixed(3); else if(bg<140) mm=+Math.max(0.01,m-Math.max(m*0.2,0.01)).toFixed(3); }
  return {hold:false,rate:r1((bg-60)*mm),d50:0,m:mm,next:60};
}
class GsSim{
  /* cfg: {el, practice, task:'start'|'bg', bg (expected), m (current multiplier), first, prev (current rate), mrn, name, onDone(res), onErr(kind,code), toast} */
  constructor(cfg){ this.c=cfg; this.s={started:cfg.task!=='start',modal:null,order:null,lastBG:cfg.prevBG||null,done:false}; this.render(); this.bind(); }
  bind(){ this.c.el.addEventListener('click',e=>{ const b=e.target.closest('[data-g]'); if(!b||b.disabled) return; this.act(b.dataset.g); });
    this.c.el.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.closest('.gs-dlg input')){ e.preventDefault(); const p=this.c.el.querySelector('.gs-dlg [data-primary]'); if(p) this.act(p.dataset.g); } }); }
  val(id){ const e=this.c.el.querySelector('#'+id); return e?e.value.trim():''; }
  act(a){
    const s=this.s,c=this.c; let m=s.modal;
    switch(a){
      case 'start': if(c.task!=='start'){c.toast('This drip is already running. Use Enter Glucose.');return;} s.modal={k:'pt1'}; break;
      case 'pt1': { const x=this.val('gsin'); if(!x){m.err='Enter the patient number.';break;} if(x!==c.mrn){m.err='Encounter # not found. Check the wristband and re-enter.';break;} s.modal={k:'pt2',first:x}; break; }
      case 'pt2': { if(this.val('gsin')!==m.first){s.modal={k:'pt1',err:'Values do not match. Please re-enter.'};break;} s.modal={k:'ptinfo'}; break; }
      case 'save': s.modal={k:'ver'}; break;
      case 'ver-yes': s.modal={k:'adv'}; break;
      case 'ver-no': c.onErr('ded','settings'); s.modal={k:'msg',ttl:'Settings check',txt:'The order says to verify the GS settings with a second RN. Ask them to compare target 140–180 and multiplier 0.02 with the order, then save.',next:'ptinfo'}; break;
      case 'adv-no': s.modal=null; s.started=true; break;
      case 'adv-yes': c.onErr('ded','advsetup'); s.modal={k:'msg',ttl:'Advanced Setup',txt:'Advanced settings change only with a provider order. No order, no change.',next:'adv-no'}; break;
      case 'msg-next': { const n=m.next; if(n==='ptinfo'){s.modal={k:'ptinfo'};break;} s.modal=null; return this.act(n); }
      case 'enter': if(!s.started){c.toast('Start the drip first: Start New Drip.');return;} s.modal={k:'bg1'}; break;
      case 'bg1': { const t=this.val('gsin'), x=Number(t); if(!/^\d{2,3}$/.test(t)||x<10||x>600){m.err='Glucose must be a whole number from 10 to 600.';break;}
        if(c.practice&&x!==c.bg){m.err=`Enter the BG you're acting on: ${c.bg}.`;break;} s.modal={k:'bg2',bg:x}; break; }
      case 'bg2': { const x=Number(this.val('gsin')); if(x!==m.bg){s.modal={k:'bg1',err:'Values do not match. Please re-enter BG.'};break;}
        if(x!==c.bg) c.onErr('ded','bgEntry');
        s.modal={k:'order',bg:x,o:gsCalc(x,c.m,c.first)}; break; }
      case 'order': { const o=m.o,i1=this.val('gsi1').toUpperCase(),i2=this.val('gsi2').toUpperCase(),ar=this.val('gsar'),dd=this.val('gsd50');
        m.keep={i1,i2,ar,dd};
        if(!/^[A-Z]{2,3}$/.test(i1)||!/^[A-Z]{2,3}$/.test(i2)){m.err='Enter nurse initials in both fields.';break;}
        if(ar===''||Math.abs(Number(ar)-o.rate)>0.001){m.err=`Administered rate must match the order (${o.hold?'0':fmtR(o.rate)}). A different rate needs a provider order.`;break;}
        if(o.hold&&Number(dd)!==o.d50){m.err=`Administered D50 must match the order (${o.d50} mL).`;break;}
        if(i1!==i2) c.onErr('ded','initials');
        s.order=o; s.lastBG=m.bg; s.modal=null; s.done=true; this.render(); c.onDone({bg:m.bg,order:o}); return; }
      case 'x': if(m&&m.k==='order'){c.toast('Accept the order with your initials. Closing it leaves no order.');return;} s.modal=null; break;
      case 'lock': c.toast(s.done?'Program locked.':'Finish the entry first.'); break;
    }
    this.render();
  }
  orderLines(o){ const p=this.c.prev; if(o.hold) return ['<span class="order hold">HOLD INSULIN INFUSION</span>',`<span class="order hold">Give ${o.d50} mls of D50 via IV push now</span>`];
    if(!p) return [`<span class="order">Start Insulin Infusion at ${fmtR(o.rate)} Units/hour</span>`];
    return [`<span class="order">${o.rate>p?'Increase':'Decrease'} Insulin Infusion from ${fmtR(p)} to ${fmtR(o.rate)} Units/hour</span>`]; }
  dialog(md){
    const c=this.c, e=md.err?`<div class="err">${esc(md.err)}</div>`:'', k=md.keep||{};
    const dlg=(t,b,acts)=>`<div class="gs-dlg" role="dialog" aria-label="${t}"><div class="dh">${t}</div><div class="db">${b}${e}<div class="act">${acts}</div></div></div>`;
    switch(md.k){
      case 'pt1': return dlg('Enter Patient',`<div class="ttl">Enter Patient</div><label>Enter Number:<input id="gsin" autocomplete="off" inputmode="numeric"></label><div class="note">(•) MRN · read it from the wristband: ${c.mrn}</div>`,`<button type="button" data-g="pt1" data-primary>Next</button><button type="button" data-g="x">Cancel</button>`);
      case 'pt2': return dlg('Enter Patient',`<div class="ttl">Enter Patient</div><label>Please re-enter value:<input id="gsin" autocomplete="off" inputmode="numeric"></label>`,`<button type="button" data-g="pt2" data-primary>Done</button><button type="button" data-g="x">Cancel</button>`);
      case 'ptinfo': return dlg('Start New Insulin Drip',`<b>Patient Information</b><div class="gkv"><span>Name</span><span>${esc(c.name)}</span><span>MRN</span><span>${c.mrn}</span><span>Weight</span><span>82 kg</span></div><b>Drip Settings</b><div class="gkv"><span>Multiplier</span><span>0.02</span><span>Low Target</span><span>140</span><span>High Target</span><span>180</span><span>CHO Ratio</span><span>0</span></div>`,`<button type="button" data-g="save" data-primary>Save</button><button type="button" data-g="x">Cancel</button>`);
      case 'ver': return dlg('Before you save',`<div class="ttl" style="font-size:14px">Has a second RN checked these settings against the order?</div>`,`<button type="button" data-g="ver-yes" data-primary>Yes, verified</button><button type="button" data-g="ver-no">Not yet</button>`);
      case 'adv': return dlg('Show Advanced Setup',`<div class="ttl" style="font-size:14px">Would you like to change advanced setup?</div>`,`<button type="button" data-g="adv-no" data-primary>No</button><button type="button" data-g="adv-yes">Yes</button>`);
      case 'msg': return dlg(esc(md.ttl),`<div>${esc(md.txt)}</div>`,`<button type="button" data-g="msg-next" data-primary>OK</button>`);
      case 'bg1': return dlg('Enter Blood Glucose',`<div class="ttl">Enter Blood Glucose</div><label>Enter BG:<input id="gsin" autocomplete="off" inputmode="numeric"></label>`,`<button type="button" data-g="bg1" data-primary>Next</button><button type="button" data-g="x">Cancel</button>`);
      case 'bg2': return dlg('Enter Blood Glucose',`<div class="ttl">Enter Blood Glucose</div><label>Please re-enter BG:<input id="gsin" autocomplete="off" inputmode="numeric"></label>`,`<button type="button" data-g="bg2" data-primary>DONE</button><button type="button" data-g="x">Cancel</button>`);
      case 'order': { const o=md.o; return dlg('Please check new order',`${this.orderLines(o).join('<br>')}<br><b>Next Blood Glucose due in ${o.next} min</b><div class="gsrule"></div>
        <label>Entered BG:<span><b>${md.bg}</b></span></label>
        <label>Nurse Initials (Order Entry):<input id="gsi1" value="${esc(k.i1||'')}" maxlength="3" autocomplete="off"></label>
        <label>Administered Insulin Infusion Rate:<input id="gsar" value="${esc(k.ar||'')}" inputmode="decimal" autocomplete="off"></label>
        ${o.hold?`<label>Administered D50 (mL):<input id="gsd50" value="${esc(k.dd||'')}" inputmode="numeric" autocomplete="off"></label>`:''}
        <label>Nurse Initials (Administered):<input id="gsi2" value="${esc(k.i2||'')}" maxlength="3" autocomplete="off"></label>`,`<button type="button" data-g="order" data-primary>OK</button>`); }
    }
    return '';
  }
  render(){
    const s=this.s,c=this.c, o=s.order;
    const cur=o?(o.hold?`• Give ${o.d50} mls of D50 via IV push now<br>• HOLD INSULIN INFUSION`:`• Insulin Infusion at ${fmtR(o.rate)} Units/hour`):(c.prev?`• Insulin Infusion at ${fmtR(c.prev)} Units/hour`:'');
    const rate=o?(o.hold?'0 Units/hour':fmtR(o.rate)+' Units/hour'):(c.prev?fmtR(c.prev)+' Units/hour':'Not Started');
    const body=s.started?`<div class="gs-body"><div class="gs-card"><div class="nm">${esc(c.name.toLowerCase())}</div><table><tr><td>MRN</td><td>${c.mrn}</td></tr><tr><td>Room</td><td>ICU 5W-12</td></tr></table>
        <button type="button" class="gs-btn" data-g="enter">Enter Glucose</button><button type="button" class="gs-btn small" disabled>Modify</button><button type="button" class="gs-btn small" disabled>Stop/Hold System</button></div>
       <div class="gs-main"><div class="gs-due"><div class="h">Next Blood Glucose due in</div>${o?`<div class="cd">${o.next} min</div>`:c.prev?'<div class="cd now">BG is Due Now!!!</div>':'<div class="cd">Not Started</div>'}</div>
        <div class="gs-row"><div class="gs-box"><div class="hd">Current Order</div><div class="ct" style="color:${o&&o.hold?'#c8102e':'#1d3fbd'};font-weight:700">${cur||'&nbsp;'}</div></div>
        <div class="gs-box"><div class="hd">Insulin Infusion Status</div><div class="gs-stat"><div class="wide">Insulin Infusion Rate<span>${rate}</span></div><div>Last Glucose<span>${s.lastBG??'N/A'}</span></div><div>Target Range<span>140 - 180</span></div></div></div></div></div></div>`
      :`<div style="padding:14px"><div style="display:flex;gap:8px;max-width:340px"><button type="button" class="gs-btn" data-g="start">Start New Drip</button><button type="button" class="gs-btn" disabled>Resume</button></div><p style="margin-top:12px">No active drip for this patient on this unit.</p></div>`;
    this.c.el.innerHTML=`<div class="ph"><b>GlucoStabilizer</b><span class="tag">hands-on</span></div><div class="pb" style="padding:0;position:relative"><div class="gs">
      <div class="gs-top"><b>GlucoStabilizer<sup>®</sup></b><span style="font-size:10.5px;opacity:.85">Insulin dosing software</span><div class="links"><button type="button" disabled>History</button><button type="button" data-g="lock">Lock Program</button></div></div>
      <div class="gs-warn">*** SIMULATION · mock patient data. Not for clinical use. ***</div><div class="gs-bar"><span>PATIENT</span><span>Unit: ICU</span></div><div class="gs-sub"></div>${body}</div>
      ${s.modal?`<div class="gs-modal">${this.dialog(s.modal)}</div>`:''}</div>`;
    const inp=this.c.el.querySelector('.gs-dlg input'); if(inp) inp.focus();
  }
}

/* ---------------- Infusion pump ---------------- */
const PSK={
 'new-patient':{'softkey-right-1':'new','softkey-right-2':'same'},
 'current-profile':{'softkey-right-1':'keep-profile','softkey-right-2':'change-profile','softkey-bottom-1':'back-new'},
 'profile':{'softkey-left-1':'p0','softkey-left-2':'p1','softkey-left-3':'p2','softkey-bottom-1':'back-current','softkey-bottom-3':'confirm-profile'},
 'channel':{'softkey-bottom-1':'back-profile'},
 'menu':{'softkey-left-1':'library','softkey-left-2':'other-mode','softkey-left-3':'other-mode','softkey-bottom-2':'back-channel'},
 'library':{'softkey-left-1':'other-drug','softkey-left-2':'other-drug','softkey-left-3':'other-drug','softkey-right-1':'library','softkey-right-2':'drug','softkey-right-3':'other-group','softkey-right-4':'other-group','softkey-right-5':'other-group','softkey-bottom-1':'back-menu'},
 'drug':{'softkey-left-1':'other-drug','softkey-left-2':'pick-insulin','softkey-right-1':'library','softkey-right-2':'drug','softkey-right-3':'other-group','softkey-right-4':'other-group','softkey-right-5':'other-group','softkey-bottom-1':'back-menu'},
 'concentration':{'softkey-left-1':'conc-case','softkey-left-2':'conc-other','softkey-bottom-1':'back-drug'},
 'confirm-drug':{'softkey-bottom-3':'back-drug','softkey-bottom-4':'confirm-drug'},
 'dose':{'softkey-left-2':'edit-vtbi','softkey-left-3':'edit-dose','softkey-bottom-1':'back-confirm-drug','softkey-bottom-4':'dose-next'},
 'dose-vtbi-focused':{'softkey-left-2':'edit-vtbi','softkey-left-3':'edit-dose','softkey-bottom-1':'back-confirm-drug','softkey-bottom-4':'dose-next'},
 'dose-alert':{'softkey-right-1':'back-dose'},
 'advisory':{'softkey-bottom-1':'back-dose','softkey-bottom-3':'advisory-confirm'},
 'review':{'softkey-bottom-1':'back-advisory','softkey-bottom-3':'verify','softkey-bottom-4':'start'},
 'running':{},'paused':{},'complete':{}};
const PPROF=['Adult Critical Care','Med-Surg','Perioperative'];
const PSTEPS=[['Start-up',['new-patient','current-profile','profile']],['Channel',['channel']],['Drug',['menu','library','drug']],['Concentration',['concentration','confirm-drug']],['Dose & VTBI',['dose','dose-vtbi-focused','dose-alert']],['Advisory',['advisory']],['Review',['review']]];
class PumpSim{
  /* cfg: {el, practice, goal:'program'|'start'|'change'|'pause', target, state (carry-over), onDone(state), onErr(kind,code), toast} */
  constructor(cfg){
    this.c=cfg; const st=cfg.state||{};
    this.p=Object.assign({setup:false,profile:null,drug:null,conc:null,pendConc:null,prog:null,rate:0,running:false,vtbi:null},st);
    const p=this.p;
    this.U={scr:cfg.goal==='start'?'review':p.running?'running':p.setup?'channel':'new-patient',entry:'',field:'dose',profSel:null,change:false};
    this.done=false; this.render(); this.bind();
  }
  bind(){ const h=e=>{ const k=e.target.closest('[data-key]')||e.target.closest('[data-control]'); if(!k) return; if(e.type==='keydown'){ if(e.key!=='Enter'&&e.key!==' ') return; e.preventDefault(); } this.ctl(k.dataset.key||k.dataset.control); };
    this.c.el.addEventListener('click',h); this.c.el.addEventListener('keydown',h); }
  mlh(d){ return r1(d/(this.p.conc||this.p.pendConc||1)); }
  finish(){ if(this.done) return; this.done=true; this.render(); this.c.onDone(Object.assign({},this.p)); }
  next(){
    const p=this.p,U=this.U,t=this.c.target,g=this.c.goal;
    switch(U.scr){
      case 'new-patient': return {t:'New patient on this pump: press the key beside “Yes”.',k:['softkey-right-1']};
      case 'current-profile': return {t:'The pump is on Med-Surg. This is an ICU patient: “No” to change it.',k:['softkey-right-2']};
      case 'profile': return U.profSel!==0?{t:'Pick “Adult Critical Care” (left key 1).',k:['softkey-left-1']}:{t:'Now CONFIRM (bottom key 3).',k:['softkey-bottom-3']};
      case 'channel': return {t:'Press CHANNEL SELECT on module A. Insulin goes on A; B already has the saline.',k:['channel-a-select']};
      case 'menu': return {t:'Insulin is high-alert: program it from “Guardrails Drugs”.',k:['softkey-left-1']};
      case 'library': return {t:'Insulin is under F–J: press the right key beside “F–J”.',k:['softkey-right-2']};
      case 'drug': return {t:'Pick “Insulin, regular”.',k:['softkey-left-2']};
      case 'concentration': return {t:'Match the bag label: 100 units/100 mL = 1 unit/mL.',k:['softkey-left-1']};
      case 'confirm-drug': return {t:'Check 100 units in 100 mL, 1 unit/mL, then NEXT.',k:['softkey-bottom-4']};
      case 'dose': case 'dose-vtbi-focused': {
        if(U.field==='dose'&&U.entry===''&&(p.prog===null||(U.change&&p.prog===p.rate))) return {t:`Type the GS dose on the keypad: ${fmtR(t)} units/hr. Watch the decimal.`,k:['keypad']};
        if(U.field==='dose'&&U.entry!=='') return {t:U.change?'Check the number, then NEXT.':'Check the number, then the left key beside “VTBI”.',k:U.change?['softkey-bottom-4']:['softkey-left-2']};
        if(!U.change&&p.vtbi==null&&U.field!=='vtbi') return {t:'Now the volume: left key beside “VTBI”.',k:['softkey-left-2']};
        if(U.field==='vtbi'&&U.entry===''&&p.vtbi==null) return {t:'Type a VTBI of 80 mL or less: priming used about 20 mL of the 100 mL bag.',k:['keypad']};
        return {t:'Read the calculated rate (mL/h), then NEXT.',k:['softkey-bottom-4']}; }
      case 'dose-alert': return {t:`The dose doesn't match the GS order (${fmtR(t)}). Go back and fix it.`,k:['softkey-right-1']};
      case 'advisory': return {t:'Read the advisory, then CONFIRM.',k:['softkey-bottom-3']};
      case 'review': return g==='start'?{t:'Second RN has checked and Begin Bag is charted: press START.',k:['softkey-bottom-4']}:{t:'Stop here. The second RN checks this screen before START.',k:[]};
      case 'running': return g==='pause'?{t:'GS says HOLD: press PAUSE on module A, not B.',k:['channel-a-pause']}:g==='change'?{t:'New GS order: CHANNEL SELECT on module A to change the dose.',k:['channel-a-select']}:{t:'Infusing at the GS rate.',k:[]};
      case 'paused': return {t:'Insulin is on hold until the recheck.',k:[]};
    }
    return {t:'',k:[]};
  }
  ctl(id){
    if(this.done) return; const p=this.p,U=this.U,go=s=>{U.scr=s;}; const map=PSK[U.scr]||{}; let m;
    if(map[id]) return this.action(map[id]);
    if(id==='channel-a-select'){ if(!p.setup){this.c.toast('Finish the start-up screens first.');return;} if(p.drug&&p.conc){U.change=true;U.entry='';U.field='dose';go('dose');} else {U.change=false;go('menu');} }
    else if(id==='channel-b-select'){ this.c.toast('Channel B is the saline. Not part of this order.'); return; }
    else if((m=id.match(/^key-(\d)$/))||id==='key-decimal'){ if(!['dose','dose-vtbi-focused'].includes(U.scr)){this.c.toast('No number to enter on this screen.');return;} const ch=id==='key-decimal'?'.':m[1]; if(U.entry.length<5&&!(ch==='.'&&U.entry.includes('.'))) U.entry+=ch; }
    else if(id==='key-clear'){ U.entry=''; }
    else if(id==='key-enter'){ if(['dose','dose-vtbi-focused'].includes(U.scr)){ this.commit(); if(U.field==='dose'&&!U.change){U.field='vtbi';go('dose-vtbi-focused');} } }
    else if(id==='key-cancel'){ if(U.change&&p.running) p.prog=p.rate; U.change=false; U.entry=''; go(p.running?'running':p.setup?'channel':'new-patient'); }
    else if(id==='channel-a-pause'){ if(!p.running){this.c.toast('Channel A isn\'t infusing.');return;} p.running=false; go('paused'); if(this.c.goal==='pause') return this.finish(); }
    else if(id==='channel-b-pause'){ if(this.c.goal==='pause'){ this.c.onErr('crit','hypo'); this.c.toast('That paused the saline on B. The insulin on A is still running.'); } else this.c.toast('That\'s the saline on B.'); return; }
    else if(id==='channel-a-off'||id==='channel-b-off'){ this.c.toast(this.c.goal==='pause'?'Pause, don\'t turn it off: GS restarts it after the recheck.':'Not in this step.'); return; }
    else if(id==='channel-a-restart'||id==='channel-b-restart'){ this.c.toast('Nothing to restart in this step.'); return; }
    else if(id==='key-silence'){ this.c.toast('No alarm active.'); return; }
    else return;
    this.render();
  }
  commit(){ const p=this.p,U=this.U; if(U.entry==='') return true; const v=Number(U.entry); if(!Number.isFinite(v)||v<=0){this.c.toast('Invalid number');U.entry='';return false;} if(U.field==='dose') p.prog=r1(v); else p.vtbi=v; U.entry=''; return true; }
  action(a){
    const p=this.p,U=this.U,go=s=>{U.scr=s;},pr=this.c.practice,c=this.c;
    switch(a){
      case 'new': go('current-profile'); break;
      case 'same': c.onErr('ded','pumpPatient'); c.toast('That keeps the last patient\'s data. Choose Yes for a new patient.'); if(pr) return; go('current-profile'); break;
      case 'back-new': go('new-patient'); break;
      case 'keep-profile': if(pr){c.toast('Med-Surg limits are wrong for an ICU drip. Change the profile.');return;} c.onErr('ded','pumpProfile'); p.profile='Med-Surg'; p.setup=true; go('channel'); break;
      case 'change-profile': U.profSel=null; go('profile'); break;
      case 'p0': case 'p1': case 'p2': U.profSel=+a[1]; break;
      case 'back-current': go('current-profile'); break;
      case 'confirm-profile': if(U.profSel===null){c.toast('Pick a profile first.');return;} if(U.profSel!==0){ if(pr){c.toast('This is an ICU patient: Adult Critical Care.');return;} c.onErr('ded','pumpProfile'); } p.profile=PPROF[U.profSel]; p.setup=true; go('channel'); break;
      case 'back-profile': if(!p.running){U.profSel=null;go('profile');} break;
      case 'library': go('library'); break;
      case 'other-mode': c.onErr('ded','basicInfusion'); c.toast('Insulin is programmed from Guardrails Drugs.'); return;
      case 'back-channel': go(p.running?'running':'channel'); break;
      case 'drug': go('drug'); break;
      case 'other-drug': c.toast('Not the ordered drug. Insulin is under F–J.'); return;
      case 'other-group': c.toast('No ordered drugs in this group.'); return;
      case 'back-menu': go('menu'); break;
      case 'pick-insulin': go('concentration'); break;
      case 'conc-case': p.pendConc=1; go('confirm-drug'); break;
      case 'conc-other': if(pr){c.toast('Check the bag label: 100 units in 100 mL is 1 unit/mL.');return;} p.pendConc=0.5; go('confirm-drug'); break;
      case 'back-drug': go('drug'); break;
      case 'confirm-drug': p.drug='insulin'; p.conc=p.pendConc??1; U.field='dose'; U.entry=''; go('dose'); break;
      case 'back-confirm-drug': if(U.change){ if(p.running) p.prog=p.rate; U.change=false; go(p.running?'running':'channel'); } else go('confirm-drug'); break;
      case 'edit-dose': if(U.field==='vtbi') this.commit(); U.field='dose'; U.entry=''; go('dose'); break;
      case 'edit-vtbi': if(U.field==='dose'&&!this.commit()) return this.render(); U.field='vtbi'; U.entry=''; go('dose-vtbi-focused'); break;
      case 'dose-next': {
        if(!this.commit()) return this.render();
        if(p.prog===null||(U.change&&p.prog===p.rate&&p.prog!==this.c.target)){c.toast('Enter the new dose.');U.field='dose';go('dose');break;}
        if(!U.change&&p.vtbi==null){c.toast('Enter the VTBI.');U.field='vtbi';go('dose-vtbi-focused');break;}
        if(pr&&p.prog!==this.c.target){go('dose-alert');break;}
        if(!U.change&&p.vtbi>80) c.onErr('ded','vtbi');
        go(U.change?'review':'advisory'); if(U.change) return this.reachReview(); break; }
      case 'back-dose': U.field='dose'; U.entry=''; go('dose'); break;
      case 'advisory-confirm': go('review'); return this.reachReview();
      case 'back-advisory': go(U.change?'dose':'advisory'); break;
      case 'verify': c.toast(this.c.goal==='start'?'Second RN check is done. Press START.':'The second RN checks this screen next, before START.'); return;
      case 'start': if(this.c.goal!=='start'){c.toast('Not yet: second-RN check (and Begin Bag) come before START.'); c.onErr('ded','startEarly'); return;} p.running=true; p.rate=p.prog; U.change=false; go('running'); return this.finish();
    }
    this.render();
  }
  reachReview(){ const p=this.p; if((this.c.goal==='program'||this.c.goal==='change')){
      if(p.conc!==1) this.c.onErr('crit','pumpRate');
      else if(p.prog!==this.c.target) this.c.onErr('crit','pumpRate');
      return this.finish(); } this.render(); }
  decorate(){
    const p=this.p,U=this.U,root=this.c.el.querySelector('#lcd-screen'); if(!root) return;
    const T=(id,t)=>{const e=root.querySelector('#'+id); if(e) e.textContent=t;};
    const box=(k,on)=>{const r=root.querySelector('#lcd-action-'+k+' rect'); if(r){r.setAttribute('fill',on?'#bfd9e7':'#eef6f7');r.setAttribute('stroke',on?'#6d95a9':'#b0c8d0');}};
    switch(U.scr){
      case 'current-profile': T('lcd-line-2','Current profile: '+(p.profile||'Med-Surg')); break;
      case 'profile': ['L1','L2','L3'].forEach((k,i)=>box(k,U.profSel===i)); break;
      case 'channel': T('lcd-line-1',p.profile||'—'); T('lcd-line-2','A   Standby'); T('lcd-line-3','B   NaCl 0.9% · 75 mL/h · Infusing'); break;
      case 'confirm-drug': { const cc=p.pendConc??1; T('lcd-value-drug-amount',(100*cc)+' units'); T('lcd-value-diluent-volume','100 mL'); T('lcd-value-concentration',cc+' unit/mL'); break; }
      case 'dose': case 'dose-vtbi-focused': {
        const dose=U.field==='dose'&&U.entry!==''?Number(U.entry):p.prog, vt=U.field==='vtbi'&&U.entry!==''?Number(U.entry):p.vtbi;
        T('lcd-value-dose',(U.field==='dose'&&U.entry!==''?U.entry+'_':(p.prog!==null?fmtR(p.prog):'—'))+' units/hr');
        T('lcd-value-vtbi',(U.field==='vtbi'&&U.entry!==''?U.entry+'_':(p.vtbi!=null?p.vtbi:'—'))+' mL');
        T('lcd-value-rate',dose!=null&&Number.isFinite(dose)?fmtR(this.mlh(dose))+' mL/h':'—');
        const dur=(dose>0&&vt>0)?vt/this.mlh(dose):null; T('lcd-value-duration',dur?Math.floor(dur)+' h '+String(Math.round((dur%1)*60)).padStart(2,'0')+' min':'—');
        T('lcd-value-concentration',(p.conc||1)+' unit/mL'); if(U.change) T('lcd-subtitle','Regular insulin · Rate change (now '+fmtR(p.rate)+' units/hr)');
        T('lcd-prompt',U.field==='dose'?'Enter the ordered dose in units/hr.':'Enter the VTBI in mL.'); break; }
      case 'review': T('lcd-line-1','Regular insulin · '+(p.conc||1)+' unit/mL'); T('lcd-line-2','Dose: '+(p.prog!=null?fmtR(p.prog):'—')+' units/hr'); T('lcd-line-3','Calculated rate: '+(p.prog!=null?fmtR(this.mlh(p.prog)):'—')+' mL/h'); T('lcd-line-4','VTBI: '+(p.vtbi??'—')+' mL'); T('lcd-prompt',this.c.goal==='start'?'Check complete. Press Start.':'Second-RN check before Start.'); break;
      case 'running': T('lcd-line-1','Regular insulin · '+(p.conc||1)+' unit/mL'); T('lcd-line-2','Dose: '+fmtR(p.rate)+' units/hr'); T('lcd-line-3','Rate: '+fmtR(this.mlh(p.rate))+' mL/h'); T('lcd-line-4','VTBI: '+(p.vtbi??'—')+' mL'); T('lcd-prompt','Infusing. Channel Select to change the dose.'); break;
      case 'paused': T('lcd-line-2','GS order: HOLD. Do not restart.'); T('lcd-prompt','Channel A paused.'); break;
    }
  }
  render(){
    const p=this.p,U=this.U,paused=!p.running&&p.drug&&p.rate>0;
    const svg=PUMP_SVG.replace('{{A_TUBE}}',tubeSvg('Hung 12/18 08:02','INSULIN',p.running?'flow':'loaded',false)).replace('{{B_TUBE}}',tubeSvg('Hung 12/18 06:00','NS 0.9%','flow'))
      .replace('{{A_RATE}}',p.running?fmtR(this.mlh(p.rate)):'').replace('{{A_STAT}}',p.running?'INFUSING':paused?'PAUSED':'STANDBY').replace('{{A_LED}}',p.running?'#3fbf7f':paused?'#e0a800':'#8eb7b4')
      .replace('{{B_RATE}}','75').replace('{{B_STAT}}','INFUSING').replace('{{B_LED}}','#3fbf7f').replace('{{LCD}}',LCD_SCREENS[U.scr]||LCD_SCREENS['channel']||'');
    let guide='';
    if(this.c.practice&&!this.done){ const ns=this.next(), cur=PSTEPS.findIndex(s=>s[1].includes(U.scr));
      guide=`<div class="pguide">${cur>=0&&this.c.goal==='program'?`<div class="psteps">${PSTEPS.map((s,i)=>`<span class="pstep ${i<cur?'done':i===cur?'on':''}">${s[0]}</span>`).join('<span class="parr">›</span>')}</div>`:''}${ns.t?`<div class="pnext"><b>Next on the pump:</b> ${esc(ns.t)}</div>`:''}</div>`; }
    else if(!this.done) guide=`<div class="pguide">Keys beside the screen pick the word next to them. Numbers go on the keypad. Module keys act on that channel only.</div>`;
    this.c.el.innerHTML=`<div class="ph"><b>Infusion pump</b><span class="tag">hands-on · channel A insulin, B saline</span></div><div class="pb">${guide}<div class="pumpwrap pumpsim">${svg}</div><p class="adv" style="text-align:center">Unbranded training pump modeled on Guardrails programming. Advisory and dose-check screens are training gates, not Keck library settings.</p></div>`;
    this.decorate();
    this.c.el.querySelectorAll('[data-control],[data-key]').forEach(g=>{g.setAttribute('tabindex','0');g.setAttribute('role','button');g.style.cursor='pointer';});
    if(this.c.practice&&!this.done){ this.next().k.forEach(k=>{ if(k==='keypad'){ this.c.el.querySelectorAll('[data-control^="key-"]').forEach(g=>{ if(/key-(\d|decimal)$/.test(g.dataset.control)) g.classList.add('hintsoft'); }); return; } this.c.el.querySelectorAll(`[data-control="${k}"],[data-key="${k}"]`).forEach(g=>g.classList.add('hint')); }); }
  }
}
