/* GlucoStabilizer live class: shared data, BCMA logic and room transport.
   Mock patients and mock labels only. Room = URL hash (#ABCD). Add ?mock to run without Supabase (same-browser tabs only, for testing). */
(function(){
const SB_URL='https://ixzjhchfgicxgaqhmkku.supabase.co';
const SB_KEY='sb_publishable_5MEQDil_WX4DGO0SHK099w_mSYoOMYA';
const MOCK=/[?&]mock\b/.test(location.search);

/* ---------- case ---------- */
const CASE={name:'RIVERA, MARISOL',mrn:'90001234',meta:'62F · MRN 90001234 (mock) · 82 kg · NKDA · direct admit to ICU · septic shock, hyperglycemia',
  order:'Insulin regular 100 units/100 mL (1 unit/mL) per GlucoStabilizer · target 140–180 · initial multiplier 0.02',scenarioDate:'2026-12-18T08:00'};
const DECK=[{"id":"01","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"02","cat":"wrong_conc","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"50 units","conc":"0.5 unit/mL","exp":"12/19/2026 08:00"},{"id":"03","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"04","cat":"other_bag","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"OKAFOR, DANIEL","mrn":"90004418"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"05","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"06","cat":"wrong_med","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Vasopressin","dose":"20 units","conc":"0.2 units/mL","exp":"12/19/2026 08:00"},{"id":"07","cat":"other_bag","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"OKAFOR, DANIEL","mrn":"90004418"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"08","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"09","cat":"other_bag","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"OKAFOR, DANIEL","mrn":"90004418"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"10","cat":"wrong_patient","band":{"name":"RIVERA, MARISELA","mrn":"90006125","dob":"09/02/1971"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"11","cat":"expired","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/17/2026 23:59"},{"id":"12","cat":"expired","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/17/2026 23:59"},{"id":"13","cat":"expired","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/17/2026 23:59"},{"id":"14","cat":"wrong_patient","band":{"name":"RIVERA, MARISELA","mrn":"90006125","dob":"09/02/1971"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"15","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"16","cat":"wrong_med","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"EPINEPHrine","dose":"4 mg","conc":"16 mcg/mL","exp":"12/19/2026 08:00"},{"id":"17","cat":"wrong_conc","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"50 units","conc":"0.5 unit/mL","exp":"12/19/2026 08:00"},{"id":"18","cat":"wrong_patient","band":{"name":"RIVERA, MARISELA","mrn":"90006125","dob":"09/02/1971"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"19","cat":"wrong_med","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Milrinone","dose":"20 mg","conc":"200 mcg/mL","exp":"12/19/2026 08:00"},{"id":"20","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"21","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"22","cat":"other_bag","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"OKAFOR, DANIEL","mrn":"90004418"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"23","cat":"expired","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/17/2026 23:59"},{"id":"24","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"25","cat":"wrong_patient","band":{"name":"RIVERA, MARISELA","mrn":"90006125","dob":"09/02/1971"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"26","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"27","cat":"wrong_conc","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"50 units","conc":"0.5 unit/mL","exp":"12/19/2026 08:00"},{"id":"28","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"29","cat":"clean","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"100 units","conc":"1 unit/mL","exp":"12/19/2026 08:00"},{"id":"30","cat":"wrong_conc","band":{"name":"RIVERA, MARISOL","mrn":"90001234","dob":"03/14/1964"},"bagpt":{"name":"RIVERA, MARISOL","mrn":"90001234"},"drug":"Insulin regular (human)","dose":"50 units","conc":"0.5 unit/mL","exp":"12/19/2026 08:00"}];
const card=id=>DECK.find(c=>c.id===String(id).padStart(2,'0'));

/* Parse a scanned code: GSSIM:NN:W (wristband) or GSSIM:NN:B (bag) */
function parseScan(txt){const m=/^GSSIM:(\d{2}):([WB])$/.exec(String(txt||'').trim().toUpperCase());return m?{card:m[1],part:m[2]}:null;}

/* BCMA result for a wristband card + bag card against the open chart (CASE) */
function bcma(bandId,bagId){
  const b=card(bandId), g=card(bagId); if(!b||!g) return {ok:false,code:'unknown',msg:'Barcode not recognized.'};
  const res=(ok,code,msg)=>({ok,code,msg});
  if(b.band.mrn!==CASE.mrn) return res(false,'wrong_patient',`Wrong patient. Wristband reads ${b.band.name}, MRN ${b.band.mrn}. The chart open is ${CASE.name}, MRN ${CASE.mrn}.`);
  if(g.bagpt.mrn!==b.band.mrn) return res(false,'other_bag',`This bag is labeled for ${g.bagpt.name}, MRN ${g.bagpt.mrn}. It isn't this patient's.`);
  if(!/^insulin/i.test(g.drug)) return res(false,'wrong_med',`No active order matches ${g.drug} ${g.conc} for this patient. Wrong drug.`);
  if(g.conc!=='1 unit/mL') return res(false,'wrong_conc',`Concentration doesn't match the order: bag is ${g.conc}, order is 1 unit/mL.`);
  const ex=new Date(g.exp.replace(/(\d+)\/(\d+)\/(\d+) (\d+):(\d+)/,'$3-$1-$2T$4:$5'));
  if(ex<new Date(CASE.scenarioDate)) return res(false,'expired',`Product expired ${g.exp}. Don't hang it.`);
  return res(true,'clean','Scan passed: right patient, insulin 1 unit/mL, in date. The scan does not check the pump.');
}
const CATS={clean:'Passed',wrong_patient:'Wrong patient band',wrong_conc:'Wrong concentration',other_bag:"Another patient's bag",expired:'Expired bag',wrong_med:'Wrong drug'};

/* Prediction options for the decoy-card round (index matters: stored as an int) */
const PRED=['It will pass','Wrong patient','Wrong drug or concentration','Expired','Bag for another patient'];
const PRED_OF={clean:0,wrong_patient:1,wrong_med:2,wrong_conc:2,expired:3,other_bag:4};

/* ---------- knowledge checks (click answers; confidence 1–3) ----------
   flag: content to confirm before teaching (policy wording / Keck practice) */
const Q={
 prime:{text:'You hang a new insulin bag on GlucoStabilizer. How much insulin do you prime through the new tubing before connecting?',
   opts:['Just enough to clear the air','At least 20 mL','Priming isn\'t needed for insulin','The whole bag, then replace it'],answer:1,
   why:'Insulin binds to the inside of new PVC tubing. Priming at least 20 mL coats the tubing, so the first hour delivers the dose GS ordered.',ref:'Keck best practice (not written in NA 10-204)',flag:'Keck best practice: confirm wording'},
 second:{text:'When does CP 4-117 require an independent second-RN check on an insulin drip?',
   opts:['At setup only','At setup and every new bag','At setup, every new bag and every rate change','Only when the rate is over 20 units/hr'],answer:2,
   why:'Setup, every new bag, every dose change. The second RN checks product, concentration, rate, pump setup, the BG value and the order for themselves.',ref:'CP 4-117'},
 bgtime:{text:'How recent must the POC BG be when you start the insulin drip?',
   opts:['Within 30 minutes','Within 1 hour','Within 2 hours','Any BG from this shift'],answer:0,
   why:'POC within 30 minutes before insulin, and the same RN tests and treats.',ref:'CP 4-117'},
 confirm:{text:'The meter reads 412 mg/dL. What do you do before entering it into GlucoStabilizer?',
   opts:['Enter 412 and follow GS','Repeat the POC test','Send a STAT lab and wait for it','Call the provider first'],answer:1,
   why:'Results over 400 (or under 50, HI, LO) get a repeat test. If the repeat is within 15%, act on the first result and add the comment “this is a repeat test.” Otherwise send a STAT lab.',ref:'CP 3-402'},
 bcmapump:{text:'BCMA passed on the bag and the wristband. What has the scan confirmed about the pump?',
   opts:['The pump rate matches the order','The pump is programmed for insulin','Nothing. The pump isn\'t connected to Cerner','Only the concentration'],answer:2,
   why:'The Alaris isn\'t integrated with Cerner. The scan checks patient and product. Rate and pump setup are what the second RN checks.',ref:'CP 4-117 · Keck pumps not integrated'},
 hi20:{text:'GlucoStabilizer calls for insulin at 21 units/hr. What else does that trigger?',
   opts:['Nothing, follow GS','Notify the provider, and lab glucose correlation every 6 hours','Cap the pump at 20 units/hr','Switch to the downtime protocol'],answer:1,
   why:'The order set says to notify the provider above 20 units/hr, and CP 4-117 adds lab correlation every 6 hours at 20 units/hr or more.',ref:'Order set · CP 4-117'},
 hypo:{text:'BG is 64 mg/dL on GlucoStabilizer. What comes first?',
   opts:['Lower the insulin rate by half','Hold the insulin and give the D50 GS calculates','Give 25 mL D50 per the standard hypoglycemia protocol','Recheck in 1 hour'],answer:1,
   why:'At 70 or below: insulin on hold, D50 dose per GS (not the SP 19 25/50 mL doses), and the next BG in 15 minutes.',ref:'NA 10-204 · GS'},
 recheck:{text:'You gave the D50 GlucoStabilizer calculated. When is the next BG due?',
   opts:['15 minutes','30 minutes','1 hour','When the patient has symptoms'],answer:0,
   why:'15 minutes after D50. Each snooze or delay is late data for GS.',ref:'NA 10-204 · GS'},
 stopdrip:{text:'The provider orders the transition to subcutaneous insulin. What is the right sequence?',
   opts:['Stop the drip, then give the basal insulin at the next scheduled time','Give the basal SC insulin before the drip comes off, keep GS BG checks for 2 hours, then discontinue GS with a reason','Stop the drip and close GlucoStabilizer with the X','Give the basal SC insulin and close GS right away'],answer:1,
   why:'Basal SC insulin goes in before the drip stops. GlucoStabilizer stays open with BG checks for 2 hours after, then you discontinue it with a reason and log out.',ref:'NA 10-204 Discontinuation',flag:'Confirm the 2-hour wording against NA 10-204'},
 discard:{text:'The insulin drip is discontinued. What happens to the bag and tubing?',
   opts:['Leave it on the pump in case it restarts','Clamp it and keep it at the bedside for 24 hours','Remove it from the pump, disconnect and discard it','Return it to pharmacy'],answer:2,
   why:'Discontinued infusions come off the pump, get disconnected and are discarded promptly, so nobody restarts them by mistake.',ref:'CP 4-117'},
 lock:{text:'You need to step away from the GlucoStabilizer screen. What do you do?',
   opts:['Close it with the X','Lock Program','Leave it open','Log out of PowerChart'],answer:1,
   why:'Lock keeps the BG-due alarm sounding and your login safe. Closing with the X stops the alarm.',ref:'GS Nurse User Steps 3.7'}
};
const PREPOST=['prime','second','hypo','stopdrip'];
const CONF=['Guessing','Fairly sure','Sure'];

/* ---------- transport ---------- */
async function rpcReal(fn,args){
  const r=await fetch(`${SB_URL}/rest/v1/rpc/${fn}`,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args)});
  const t=await r.text(); let j=null; try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok) throw new Error((j&&j.message)||t||r.status);
  return j;
}
/* Mock: same rules as the gs_* SQL functions, kept in localStorage so tabs share it. */
const LS='gsmock'; const ld=()=>{try{return JSON.parse(localStorage.getItem(LS))||{rooms:{},acts:[],seq:0}}catch(e){return{rooms:{},acts:[],seq:0}}}; const sv=d=>localStorage.setItem(LS,JSON.stringify(d));
const up=s=>String(s||'').toUpperCase();
const MOCKFN={
 gs_create_room({p_host_key}){const d=ld();let c;do{c=Array.from({length:4},()=>'ACDEFGHJKMNPQRTUVWXY3479'[Math.floor(Math.random()*24)]).join('')}while(d.rooms[c]);d.rooms[c]={host:p_host_key,state:{seg:'lobby'},players:[],answers:{},roles:{},t:Date.now()};sv(d);return c;},
 gs_get_state({p_code}){const r=ld().rooms[up(p_code)];if(!r)return null;return {...r.state,_t:r.t/1000,joined:r.players.length,roles:r.roles};},
 gs_set_state({p_code,p_host_key,p_state}){const d=ld(),r=d.rooms[up(p_code)];if(!r||r.host!==p_host_key)throw new Error('not host');r.state=p_state;r.t=Date.now();sv(d);},
 gs_join({p_code,p_pid}){const d=ld(),r=d.rooms[up(p_code)];if(!r)throw new Error('no room');if(!r.players.includes(p_pid))r.players.push(p_pid);sv(d);},
 gs_answer({p_code,p_pid,p_qkey,p_choice,p_conf}){const d=ld(),r=d.rooms[up(p_code)];if(!r)throw new Error('no room');const q=r.state.q||{};if(q.qkey!==p_qkey||!q.open)throw new Error('closed');if(p_choice<0||p_choice>=(q.opts||[]).length)throw new Error('bad choice');const k=p_qkey+'|'+p_pid,o=r.answers[k]||{};r.answers[k]={qkey:p_qkey,c:p_choice,f:p_conf??o.f??null};sv(d);},
 gs_counts({p_code,p_qkey}){const r=ld().rooms[up(p_code)];const cells=Object.values(r?r.answers:{}).filter(a=>a.qkey===p_qkey).map(a=>({c:a.c,f:a.f}));return{total:cells.length,cells};},
 gs_claim({p_code,p_pid,p_role}){const d=ld(),r=d.rooms[up(p_code)];if(!r)throw new Error('no room');for(const[k,v]of Object.entries(r.roles))if(v===p_pid&&k!==p_role)throw new Error('already in a role');if(!r.roles[p_role])r.roles[p_role]=p_pid;sv(d);return r.roles[p_role];},
 gs_release({p_code,p_host_key,p_role}){const d=ld(),r=d.rooms[up(p_code)];if(!r||r.host!==p_host_key)throw new Error('not host');if(p_role==='all')r.roles={};else delete r.roles[p_role];sv(d);},
 gs_leave_role({p_code,p_pid}){const d=ld(),r=d.rooms[up(p_code)];if(!r)return;for(const k of Object.keys(r.roles))if(r.roles[k]===p_pid)delete r.roles[k];sv(d);},
 gs_act({p_code,p_pid,p_kind,p_payload}){const d=ld(),r=d.rooms[up(p_code)];if(!r)throw new Error('no room');if(['bcma','step'].includes(p_kind)&&r.roles.primary!==p_pid)throw new Error('not primary');if(['verify','cosign'].includes(p_kind)&&r.roles.second!==p_pid)throw new Error('not second');const id=++d.seq;d.acts.push({id,code:up(p_code),pid:p_pid,kind:p_kind,p:p_payload||{}});r.t=Date.now();sv(d);return id;},
 gs_acts_since({p_code,p_host_key,p_after}){const d=ld(),r=d.rooms[up(p_code)];if(!r||r.host!==p_host_key)throw new Error('not host');return d.acts.filter(a=>a.code===up(p_code)&&a.id>p_after);}
};
const rpc=(fn,args)=>MOCK?Promise.resolve().then(()=>MOCKFN[fn](args)):rpcReal(fn,args);

function uid(){try{return crypto.randomUUID()}catch(e){return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)})}}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roomFromHash=()=>{const m=/^#([A-Z0-9]{4})$/i.exec(location.hash);return m?m[1].toUpperCase():null;};

window.GS={CASE,DECK,card,parseScan,bcma,CATS,PRED,PRED_OF,Q,PREPOST,CONF,rpc,uid,store,esc,roomFromHash,MOCK};
})();
