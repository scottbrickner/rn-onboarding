/* ZOLL R + X live device (from the mockup's live layer). ZDEV.mount(host,{dev:'R'|'X',rh:'vf',drill:true}) → {destroy}. Clicks only. */
window.ZDEV={mount:function(host,opt){opt=opt||{};let alive=true;
host.innerHTML='<div class="zdev"><div class="zdl"><div class="tabs" id="dvtabs"><button data-d="R" aria-pressed="true">R Series · crash cart</button><button data-d="X" aria-pressed="false">X Series · transport</button></div>\n<div class="dv" id="dv-R"><img alt="R Series drawing with live overlay" src="__R_URI__"><canvas></canvas><svg viewBox="0 0 1536 1024"></svg></div>\n<div class="dv" id="dv-X" hidden><img alt="X Series drawing with live overlay" src="__X_URI__"><canvas></canvas><svg viewBox="0 0 1536 1024"></svg></div></div>\n<div class="zside"><h4>Simulator rhythm</h4><div class="grid" id="lv-rh"></div>\n<button id="lv-conv" aria-pressed="false" class="wide">convert: off</button>\n<h4>Room</h4><div class="grid2"><button id="lv-pads" aria-pressed="true">Pads on</button><button id="lv-ready" aria-pressed="true">Readiness: pass</button><button id="lv-lbl" aria-pressed="true">Labels on</button><button id="lv-snd" aria-pressed="false">Sound off</button></div>\n<div class="grid" id="lv-cpr"></div>\n<div class="thr"><span>Capture threshold</span><button id="thr-dn" aria-label="Lower threshold">−5</button><button id="thr-v" aria-pressed="false">hidden</button><button id="thr-up" aria-label="Raise threshold">+5</button><button id="thr-rnd">Rand</button><button id="thr-sim">45</button></div>\n<h4>Find-it drill</h4><button id="lv-drill" aria-pressed="false" class="wide">Find-it drill</button><div id="lv-q" aria-live="polite"></div><div id="lv-fb" aria-live="polite"></div></div></div>';
const $=s=>host.querySelector(s), $$=s=>[...host.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
// ---------- shared patient + room ----------
const RH=[['nsr','NSR',82],['n','S BRDY',36],['hb3','3rd',38],['af','AFIB',150],['flutter','AFLTR',150],['vthi','VT-HI',180],['vtlo','VT-LO',130],['vf','VF',0],['asys','ASYS',0],['pea','NSR · no pulse',70]];
const room={r:'af',hr:168,pads:true,ready:true,thr:45,thrShow:false,convert:false,snd:false,lbl:true,cpr:'off'};
let convHook=null;
const cprArt=T=>room.cpr==='off'?0:(room.cpr==='good'?1.3:0.6)*Math.max(0,Math.sin(2*Math.PI*(110/60)*T))**1.5;
let drill=null; // {dev, items, i, ok, tries}
// ---------- audio ----------
let ac=null;
function beep(f,d,w=0){if(!room.snd)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);const t=ac.currentTime+w;g.gain.setValueAtTime(.08,t);g.gain.setValueAtTime(0,t+d);o.start(t);o.stop(t+d+.02);}catch(e){}}
// ---------- rhythm generator (per device) ----------
const g1=(u,m,s,a)=>a*Math.exp(-((u-m)**2)/(2*s*s));
function tpl(u,k){
 if(k==='p')return (u>0&&u<0.008?1.7:0)+g1(u,0.1,0.04,-0.9)+g1(u,0.17,0.05,0.55)+g1(u,0.42,0.08,-0.4);
 if(k==='spike')return u>0&&u<0.008?1.7:0;
 if(k==='w')return g1(u,0.16,0.045,1)+g1(u,0.3,0.07,-0.55);
 let v=g1(u,0.16,0.012,1)+g1(u,0.14,0.01,-0.12)+g1(u,0.185,0.012,-0.22)+g1(u,0.42,0.05,0.28);
 if(k==='n')v+=g1(u,0.02,0.03,0.14);return v;}
class Gen{
 constructor(){this.nI=0;this.nP=0;this.b=[];this.k=0;}
 reset(t){this.nI=t;this.nP=t;this.b=[];}
 sample(T,d){const r=room.r;
  if(!room.pads&&d.srcPads)return 0;
  const p=d.pacing();let v=0;
  if(r==='vf')v=0.55*Math.sin(2*Math.PI*4.6*T+Math.sin(T*1.3))*(0.6+0.4*Math.sin(2*Math.PI*0.25*T))+0.22*Math.sin(2*Math.PI*7.1*T);
  if(r==='asys')v=0.012*Math.sin(T*9);
  const cap=p&&p.mA>=room.thr&&r!=='vf';
  const vt=r==='vthi'||r==='vtlo';
  const intr=r!=='vf'&&r!=='asys'&&!(cap&&!p.four&&(p.fixed||p.rate>room.hr));
  while(T>=this.nI){if(intr)this.b.push({t:this.nI,k:vt||r==='hb3'?'w':r==='af'||r==='flutter'?'af':'n'});this.nI+=r==='af'?(60/room.hr)*(.65+Math.random()*.7):60/Math.max(room.hr||60,20);}
  while(p&&T>=this.nP){this.k++;const fire=!p.four||this.k%4===0;
   if(fire&&(p.fixed||p.rate>room.hr||r==='asys'))this.b.push({t:this.nP,k:cap&&!p.four?'p':cap?'p':'spike'});this.nP+=60/p.rate;}
  if(!p)this.nP=T;
  if(this.b.length>12)this.b.splice(0,this.b.length-12);
  for(const b of this.b){const u=T-b.t;if(u>=0&&u<1)v+=tpl(u,b.k);}
  if(r==='af')v+=0.05*Math.sin(2*Math.PI*6.8*T)+0.035*Math.sin(2*Math.PI*9.7*T+1);
  if(r==='flutter')v+=0.2-((T*5)%1)*0.4;
  if(r==='hb3'){const pp=T%0.75;v+=g1(pp,0.05,0.025,0.14);}
  return v;}
 rpeak(T,dt){for(const b of this.b){const pk=b.t+(b.k==='p'?0.1:0.16);if(b.k!=='spike'&&pk>=T-dt&&pk<T)return true;}return false;}
}
// ---------- device ----------
const DEF=[120,150,200], JS=[1,2,3,5,7,10,15,20,30,50,70,75,85,100,120,150,200];
const ICON={
 speaker:(add,c)=>{const x=c.x+c.w/2,y=c.y+c.h/2;add('path',{class:'ico',d:`M${x-11} ${y-4}h5l6-6v20l-6-6h-5z M${x+5} ${y-8}l9 16`});},
 home:(add,c)=>{const x=c.x+c.w/2,y=c.y+c.h/2;add('path',{class:'ico',d:`M${x-11} ${y+1}l11-10 11 10 M${x-8} ${y-1}v10h16v-10`});},
 camera:(add,c)=>{const x=c.x+c.w/2,y=c.y+c.h/2;add('path',{class:'ico',d:`M${x-12} ${y-6}h24v14h-24z M${x-5} ${y-6}l2-4h6l2 4`});add('circle',{class:'ico',cx:x,cy:y+1,r:4});},
};
class Dev{
 constructor(id,cfg){Object.assign(this,cfg);this.id=id;this.el=$('#dv-'+id);this.cv=this.el.querySelector('canvas');this.svg=this.el.querySelector('svg');
  this.g=this.cv.getContext('2d');this.buf=document.createElement('canvas');this.gen=new Gen();
  this.s={mode:'off',manual:!this.aedStart,confirm:false,J:120,shot:0,charging:0,charged:false,armT:0,sync:false,analyze:0,pend:false,flash:0,
   pace:{on:false,rate:70,mA:0,fixed:false,four:false},dlg:false,row:0,edit:false,boot:0};
  this.msg='';this.msgT=0;this.t=0;this.x=0;this.py=null;this.py2=null;this.cprT=0;this.idle=0;this.ppi=0;this.cprSeen=false;this.phT=0;this.lastCpr='off';this.s.el=0;
  const [x,y,w,h]=this.screen;Object.assign(this.cv.style,{left:x/15.36+'%',top:y/10.24+'%',width:w/15.36+'%',height:h/10.24+'%'});
  this.build();}
 get srcPads(){return this.s.mode!=='off'&&!(this.s.mode==='pacer')&&this.padsLead!==false;}
 pacing(){const p=this.s.pace;return this.paceActive()?p:null;}
 say(m,sec=3){this.msg=m;this.msgT=sec;}
 build(){
  const add=(tag,at,par=this.svg)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);par.appendChild(e);return e;};
  if(this.extras)this.extras(add);
  for(const c of this.ctl){
   const e=c.r?add('circle',{cx:c.x,cy:c.y,r:c.r,class:'hit',tabindex:0,role:'button','aria-label':c.d||c.l||c.a}):add('rect',{x:c.x,y:c.y,width:c.w,height:c.h,rx:8,class:'hit',tabindex:0,role:'button','aria-label':c.d||c.l||c.a});
   c.el=e;
   const flash=()=>{e.classList.add('press');setTimeout(()=>e.classList.remove('press'),140);};
   const side=ev=>{if(!c.r||!ev||ev.clientX===undefined)return 1;const b=e.getBoundingClientRect();return ev.clientX<b.left+b.width/2?-1:1;};
   if(c.hold){
    e.addEventListener('pointerdown',ev=>{ev.preventDefault();if(drillHit(this,c))return;flash();this.holdStart(c.a);});
    ['pointerup','pointerleave','pointercancel'].forEach(n=>e.addEventListener(n,()=>this.holdEnd(c.a)));
   }else e.addEventListener('click',ev=>{if(drillHit(this,c))return;flash();this.act(c.a,side(ev));});
   e.addEventListener('keydown',k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();k.stopPropagation();if(drillHit(this,c))return;flash();if(c.hold){this.holdStart(c.a);setTimeout(()=>this.holdEnd(c.a),c.a==='shock'?700:3000);}else this.act(c.a,1);}});
   {const ti=document.createElementNS(NS,'title');ti.textContent=c.d||c.l||c.a;e.appendChild(ti);}
   if(c.lab){const L=c.lab,lines=Array.isArray(L.t)?L.t:[L.t];lines.forEach((ln,j)=>{const tx=add('text',{x:L.x,y:L.y+j*(L.s+2)-(lines.length-1)*(L.s+2)/2,class:'leg','text-anchor':'middle','dominant-baseline':'central','font-size':L.s,fill:L.c||'#2f3338'});tx.textContent=ln;});}
   if(c.ico)ICON[c.ico](add,c);
  }}
 holdStart(a){const s=this.s;
  if(a==='shock'){if(s.mode==='off')return;if(!s.charged){this.say(s.charging?'WAIT: CHARGING':'NOT CHARGED');return;}this._ht=setTimeout(()=>{this._ht=null;this.shock();},450);return;}
  if(a==='four'){if(s.mode!=='pacer'||!s.pace.on)return;s.pace.four=true;this.say('4:1 · UNDERLYING RHYTHM',30);}}
 holdEnd(a){const s=this.s;
  if(a==='shock'&&this._ht){clearTimeout(this._ht);this._ht=null;this.say('PRESS AND HOLD SHOCK',2);}
  if(a==='four'&&s.pace.four){s.pace.four=false;this.say('',0);}}
 fit(){const r=this.cv.getBoundingClientRect(),d=devicePixelRatio||1;const W=Math.round(r.width*d),H=Math.round(r.height*d);
  if(W&&(W!==this.cv.width||H!==this.cv.height)){this.cv.width=W;this.cv.height=H;this.buf.width=W;this.buf.height=Math.round(H*(this.lay.tr[1]-this.lay.tr[0]));this.x=0;this.py=null;}}
 charge(force){const s=this.s;if(s.mode==='off')return;if(!force&&!this.defibOK()){this.say(this.chargeBlock||'SELECT DEFIB MODE');return;}
  if(s.charged){this.say('ALREADY CHARGED');return;}
  s.charging=this.chargeSec;s.charged=false;this.say('CHARGING',this.chargeSec);for(let i=0;i<Math.ceil(this.chargeSec/.4);i++)beep(880,.08,i*.4);}
 shock(){const s=this.s;if(!s.charged)return;
  if(s.sync){s.pend=true;this.say('SYNC: SHOCK ON NEXT R WAVE');return;}this.deliver();}
 deliver(){const s=this.s;const wasSync=s.sync;s.flash=.18;if(room.convert&&convHook)setTimeout(convHook,600);s.charged=false;s.pend=false;this.say(room.cpr!=='off'?'⚠ SHOCKED DURING COMPRESSIONS':s.J+'J DELIVERED',5);beep(300,.25);
  if(wasSync){s.sync=false;setTimeout(()=>this.say('SYNC OFF · PRESS '+this.syncName+' AGAIN',6),1400);}
  s.shot=Math.min(s.shot+1,2);if(!wasSync)s.J=DEF[s.shot];this.spike=true;}
 disarm(why){const s=this.s;if(s.charged||s.charging){s.charged=false;s.charging=0;s.pend=false;this.say(why||'DEFIB DISARMED',3);}}
 energy(dir){const s=this.s;const i=JS.indexOf(s.J);s.J=JS[Math.max(0,Math.min(JS.length-1,(i<0?14:i)+dir))];
  if(s.charged||s.charging)this.disarm('ENERGY CHANGED · DISARMED');else this.say('DEFIB '+s.J+'J SEL',2);}
 analyze(){const s=this.s;s.analyze=4;this.say('ANALYZING ECG · STAND CLEAR',4);}
 tick(dt){const s=this.s;
  if(this.msgT>0){this.msgT-=dt;if(this.msgT<=0)this.msg='';}
  if(s.boot>0)s.boot-=dt;
  if(s.charging>0){s.charging-=dt;if(s.charging<=0){s.charging=0;s.charged=true;s.armT=60;this.say('DEFIB '+s.J+'J READY · PRESS SHOCK',60);beep(1000,.9);}}
  if(s.charged){s.armT-=dt;if(s.armT<=0)this.disarm('DEFIB DISARMED (60 s)');}
  if(s.analyze>0){s.analyze-=dt;if(s.analyze<=0&&room.cpr!=='off'){s.analyze=0;this.say('NOISY ECG · RETRY ANALYSIS',5);}else if(s.analyze<=0){s.analyze=0;if((room.r==='vf'||room.r==='vthi')&&room.pads){this.say('SHOCK ADVISED',3);s.J=DEF[s.shot];setTimeout(()=>this.charge(true),900);}else this.say(room.pads?'NO SHOCK ADVISED':'CHECK PADS',4);}}
  if(s.flash>0)s.flash-=dt;
  if(s.mode!=='off'&&s.boot<=0){const on=room.cpr!=='off';
   if(on){this.cprT+=dt;this.idle=0;this.cprSeen=true;this.ppi=Math.min(room.cpr==='good'?1:.5,this.ppi+dt*.4);
    const busy=s.charged||s.charging||s.analyze;
    if(room.cpr==='shallow'){this.phT-=dt;if(this.phT<=0&&!busy){this.say('PUSH HARDER',3);this.phT=15;}}
    if(room.cpr==='good'&&this.lastCpr==='shallow'&&!busy)this.say('GOOD COMPRESSIONS',3);}
   else{this.cprT=0;this.idle+=dt;this.ppi=Math.max(0,this.ppi-dt*.25);this.phT=0;}
   this.lastCpr=room.cpr;}
  this.glowEl.classList.toggle('on',s.charged);
  if(!room.pads&&this.srcPads&&!this.msgT)this.say(Math.floor(performance.now()/1500)%2?'CHECK PADS':'POOR PAD CONTACT',1.4);
  if(!room.pads&&s.mode==='pacer'&&s.pace.on&&s.pace.mA>0&&!this.msgT)this.say(Math.floor(performance.now()/1500)%2?'CHECK PADS':'POOR PAD CONTACT',1.4);
 }
 draw(dt){this.fit();const c=this.g,W=this.cv.width,H=this.cv.height;if(!W)return;this.tick(dt);const s=this.s,L=this.lay;
  this.leds();
  c.fillStyle='#06080a';c.fillRect(0,0,W,H);
  if(s.mode==='off')return;
  const f=n=>Math.round(H*n)+'px "Source Sans 3",sans-serif';
  if(s.boot>0){c.fillStyle='#9fb';c.font='700 '+f(.09);c.textAlign='center';c.textBaseline='middle';c.fillText(this.bootMsg,W/2,H*.5);return;}
  s.el+=dt;
  const b=this.buf,bg=b.getContext('2d'),BH=b.height,pps=W/5;const n=Math.max(1,Math.round(dt*pps));
  const two=this.cprSeen&&this.srcPads&&room.pads;
  bg.lineWidth=Math.max(2,W/320);
  const seg=(x0,y0,x1,y1,col)=>{bg.strokeStyle=col;bg.beginPath();bg.moveTo(x0,y0);bg.lineTo(x1,y1);bg.stroke();};
  for(let i=0;i<n;i++){const step=1/pps;this.t+=step;const e=this.gen.sample(this.t,this);const a=(room.pads||!this.srcPads)?cprArt(this.t):0;
   const sp=this.spike?2.2:0;this.spike=false;
   const v=e+a+sp;
   const fil=e+sp+(this.cprT>2.5?a*.12+(room.cpr!=='off'?0.06*Math.sin(2*Math.PI*5.3*this.t):0):a);
   bg.fillStyle='#06080a';bg.fillRect(this.x+1,0,W/30,BH);
   if(two){const y1=BH*.3-v*BH*.17,y2=BH*.78-fil*BH*.17;
    if(this.py!==null&&this.x>0){seg(this.x-1,this.py,this.x,y1,'#36d27a');if(this.py2!==null)seg(this.x-1,this.py2,this.x,y2,'#ffd84a');}
    this.py=y1;this.py2=y2;}
   else{const y=BH*.6-v*BH*.3;if(this.py!==null&&this.x>0)seg(this.x-1,this.py,this.x,y,'#36d27a');this.py=y;this.py2=null;}
   if((s.sync||s.pend)&&this.gen.rpeak(this.t,step)){bg.fillStyle='#fff';if(this.syncMark==='S'){bg.font='700 '+Math.round(BH*.12)+'px sans-serif';bg.textAlign='center';bg.fillText('S',this.x,BH*.12);}else{bg.beginPath();bg.moveTo(this.x-9,4);bg.lineTo(this.x+9,4);bg.lineTo(this.x,18);bg.fill();}if(s.pend)this.deliver();}
   this.x++;if(this.x>=W){this.x=0;this.py=null;this.py2=null;}}
  const ox=W*(this.tx||0);c.drawImage(b,0,0,W-ox,BH,ox,H*L.tr[0],W-ox,BH);
  c.textBaseline='middle';
  if(two){c.fillStyle='#ffd84a';c.font='600 '+f(.045);c.textAlign='left';c.fillText('FIL',ox+W*.012,H*L.tr[0]+BH*.62);}
  c.textAlign='left';c.fillStyle='#cfd6dc';c.font='600 '+f(.06);
  c.fillText(this.modeName()+'  ·  '+(this.srcPads?'PADS':'II')+'  ×1',W*((this.tx||0)+.03),H*.065);
  c.textAlign='right';c.fillStyle='#36d27a';c.font='700 '+f(.1);
  const p=this.pacing();const capd=p&&p.mA>=room.thr&&!p.four&&(p.fixed||p.rate>room.hr);
  const hr=room.r==='vf'||room.r==='asys'||(!room.pads&&this.srcPads)?'---':capd?p.rate:room.hr;
  c.fillText('HR '+hr,W*.97,H*.07);
  const iy=H*L.info,ix=W*((this.tx||0)+.03);c.textAlign='left';c.font='700 '+f(.072);
  if(this.defibShown()){c.fillStyle=s.charged?'#ff7a1a':'#ff5a5a';c.fillText((s.charged?'DEFIB '+s.J+'J READY':'DEFIB '+s.J+'J SEL')+(s.charging>0?'  '+'▮'.repeat(Math.ceil((this.chargeSec-s.charging)/this.chargeSec*8)):''),ix,iy);}
  if(s.sync){c.fillStyle='#fff';c.fillRect(W*.6,iy-H*.04,W*.13,H*.08);c.fillStyle='#000';c.textAlign='center';c.fillText('SYNC',W*.665,iy);c.textAlign='left';}
  if(this.paceShown()&&!s.dlg){const q=s.pace;c.fillStyle='#4fd1c5';c.fillText((q.fixed?'ASYNC PACE ':'PACE ')+q.rate+' ppm  '+q.mA+' mA'+(q.four?'  4:1':''),ix,this.defibShown()?iy+H*.085:iy);}
  if(two){const cx=W*.74,cy=iy,r=H*.05;const dia=k=>{c.beginPath();c.moveTo(cx,cy-r*k);c.lineTo(cx+r*k,cy);c.lineTo(cx,cy+r*k);c.lineTo(cx-r*k,cy);c.closePath();};
   c.fillStyle='#7fd3ff';if(this.ppi>0){dia(this.ppi);c.fill();}c.strokeStyle='#7fd3ff';c.lineWidth=2;dia(1);c.stroke();
   if(room.cpr==='shallow'){c.fillStyle='#ff5a5a';c.font='700 '+f(.05);c.textAlign='left';c.fillText('DEPTH',cx+r*1.3,cy);}
   if(room.cpr==='off'&&this.idle>3){c.fillStyle='#7fd3ff';c.font='600 '+f(.05);c.textAlign='left';c.fillText('CPR idle '+Math.floor(this.idle/60)+':'+String(Math.floor(this.idle%60)).padStart(2,'0'),cx+r*1.3,cy);}}
  if(this.msg){const red=/CHECK|POOR|SYNC OFF|NOT|HOLD|REMOVE|SELECT DEFIB|DISARMED|PUSH|NOISY|⚠/.test(this.msg);c.font='700 '+f(.062);c.textAlign=L.msgAlign;
   const mx=L.msgAlign==='right'?W*.97:(W+ox)/2,tw=c.measureText(this.msg).width,bx=L.msgAlign==='right'?mx-tw-W*.015:mx-tw/2-W*.015;
   c.fillStyle='rgba(6,8,10,.85)';c.fillRect(bx,H*L.msgY-H*.045,tw+W*.03,H*.09);c.fillStyle=red?'#ff5a5a':'#fff';c.fillText(this.msg,mx,H*L.msgY);}
  if(L.time){c.fillStyle='#9aa4ad';c.font='600 '+f(.045);c.textAlign='left';c.fillText(String(Math.floor(s.el/60)).padStart(2,'0')+':'+String(Math.floor(s.el%60)).padStart(2,'0'),W*.02,H*L.time);}
  this.softkeys(c,W,H,f);
  if(s.dlg)this.drawDlg(c,W,H,f);
  if(s.flash>0){c.fillStyle='rgba(255,255,255,'+(s.flash/.18)+')';c.fillRect(0,0,W,H);}}
}
// ---------- R Series (labels from the R Series Operator's Guide, Fig 2-1) ----------
const R=new Dev('R',{lay:{tr:[.11,.70],msgY:.18,msgAlign:'right',info:.775,time:.855},screen:[295,215,651,440],chargeSec:5,bootMsg:'SELF TEST… ♪♪♪♪',aedStart:false,syncName:'SYNC ON/OFF',
 knob:{x:1183,y:520,pos:{OFF:-90,MONITOR:-55,DEFIB:50,PACER:-114}},
 ctl:[
  {a:'shock',hold:1,x:1191,y:148,r:40,lab:{t:'SHOCK',x:1191,y:148,s:17,c:'#fff'},d:'SHOCK'},
  {a:'analyze',x:1143,y:222,w:87,h:58,lab:{t:'ANALYZE',x:1186,y:251,s:16},d:'ANALYZE'},
  {a:'charge',x:1240,y:222,w:88,h:58,lab:{t:'CHARGE',x:1284,y:251,s:16},d:'CHARGE'},
  {a:'eup',x:1243,y:297,w:90,h:65,lab:{t:'ENERGY',x:1288,y:362,s:14},d:'ENERGY SELECT'},{a:'edn',x:1243,y:362,w:90,h:65,d:'ENERGY SELECT'},
  {a:'knob',x:1183,y:520,r:80,d:'Mode Selector'},
  {a:'k:MONITOR',x:1008,y:470,w:95,h:32,lab:{t:'MONITOR',x:1052,y:488,s:13},d:'MONITOR position'},
  {a:'k:OFF',x:1022,y:504,w:82,h:26,lab:{t:'OFF',x:1058,y:516,s:14,c:'#fff'},d:'OFF position'},
  {a:'k:PACER',x:1022,y:542,w:72,h:26,lab:{t:'PACER',x:1056,y:555,s:13,c:'#fff'},d:'PACER position'},
  {a:'k:DEFIB',x:1262,y:462,w:74,h:26,lab:{t:'DEFIB',x:1298,y:475,s:14,c:'#fff'},d:'DEFIB position'},
  {a:'mA',x:1084,y:688,r:60,lab:{t:'OUTPUT mA',x:1082,y:774,s:15},d:'PACER OUTPUT mA'},
  {a:'rate',x:1255,y:688,r:60,lab:{t:'RATE ppm',x:1253,y:774,s:15},d:'PACER RATE ppm'},
  {a:'four',hold:1,x:1167,y:749,r:24,lab:{t:'4:1',x:1167,y:749,s:14,c:'#fff'},d:'4:1'},
  {a:'side0',x:1007,y:200,w:90,h:52,lab:{t:'LEAD',x:1052,y:226,s:15},d:'LEAD'},
  {a:'side1',x:1007,y:272,w:90,h:52,lab:{t:'SIZE',x:1052,y:298,s:15},d:'SIZE'},
  {a:'side2',x:1007,y:340,w:90,h:52,lab:{t:['ALARM','SUSPEND'],x:1052,y:366,s:13},d:'ALARM SUSPEND'},
  {a:'side3',x:1007,y:408,w:90,h:52,lab:{t:'RECORDER',x:1052,y:434,s:14},d:'RECORDER'},
  {a:'cr',x:1003,y:101,w:122,h:75,lab:{t:'CODE READINESS',x:1064,y:88,s:12,c:'#5a6068'},d:'Code Readiness indicator'},
  ...[0,1,2,3,4,5].map(i=>({a:'sk'+i,x:300+i*107.8,y:698,w:103,h:58,d:'softkey '+(i+1)}))],
 extras(add){
  this.glowEl=add('circle',{cx:1191,cy:148,r:52,class:'glow'});
  const k=this.knob;const gk=add('g',{class:'knobp',style:`transform-origin:${k.x}px ${k.y}px`});
  add('circle',{cx:k.x,cy:k.y,r:70,fill:'#1d1f22'},gk);add('rect',{x:k.x-7,y:k.y-64,width:14,height:56,rx:6,fill:'#f2f2f2'},gk);this.kp=gk;
  {const a=-55*Math.PI/180,k=this.knob;add('line',{x1:k.x+Math.sin(a)*84,y1:k.y-Math.cos(a)*84,x2:k.x+Math.sin(a)*112,y2:k.y-Math.cos(a)*112,stroke:'#2c2f33','stroke-width':16,'stroke-linecap':'round','pointer-events':'none'});}
  this.rw=add('text',{x:1064,y:152,'text-anchor':'middle',style:'font:700 44px sans-serif',fill:'#36d27a'});
  this.led1=add('circle',{cx:895,cy:140,r:16,class:'led',fill:'#4a5560'});this.led2=add('circle',{cx:957,cy:140,r:16,class:'led',fill:'#4a5560'});
  [['BATT',895],['AC',957]].forEach(([s,x])=>{const tx=add('text',{x,y:180,class:'leg','text-anchor':'middle','font-size':12,fill:'#5a6068'});tx.textContent=s;});
  this.mp=add('line',{x1:1084,y1:688,x2:1084,y2:640,stroke:'#fff','stroke-width':10,'stroke-linecap':'round','pointer-events':'none'});
  this.rp=add('line',{x1:1255,y1:688,x2:1255,y2:640,stroke:'#fff','stroke-width':10,'stroke-linecap':'round','pointer-events':'none'});
 },
 defibOK(){const s=this.s;return s.mode==='defib'&&s.manual&&!s.confirm;},
 defibShown(){return this.s.mode==='defib';},
 chargeBlock:'',
 paceActive(){return this.s.mode==='pacer'&&this.s.pace.on;},
 paceShown(){return this.s.mode==='pacer';},
 modeName(){const s=this.s;return s.mode==='pacer'?'PACER':s.mode==='monitor'?'MONITOR':s.manual?'MANUAL DEFIB':'AED';},
 softLabels(){const s=this.s;
  if(s.confirm)return['','','','Confirm','Cancel',''];
  if(s.mode==='defib'&&!s.manual)return['Options','Param','Code Marker','Report Data','Manual Mode',''];
  if(s.mode==='pacer')return['Clear Pace Alarm','Async Pacing On/Off','Code Marker','Report Data','Alarms',''];
  return['Options','Param','Code Marker','Report Data','Alarms',s.mode==='defib'?'Sync On/Off':''];},
 softkeys(c,W,H,f){const L=this.softLabels();c.font='600 '+f(.042);c.textAlign='center';c.textBaseline='middle';
  L.forEach((l,i)=>{if(!l)return;const cx=((300+i*107.8+51)-295)/651*W;c.fillStyle='#2b3138';c.fillRect(cx-W*.078,H*.9,W*.156,H*.09);c.fillStyle='#fff';c.fillText(l,cx,H*.945);});},
 leds(){const on=this.s.mode!=='off';this.led2.setAttribute('fill','#36d27a');this.led1.setAttribute('fill','#36d27a');
  this.rw.textContent=room.ready?'✓':'✕';this.rw.setAttribute('fill',room.ready?'#36d27a':'#ff4040');
  this.kp.style.transform=`rotate(${this.knob.pos[this.s.mode.toUpperCase()]}deg)`;
  const ang=(v,a,b)=>(-135+270*(v-a)/(b-a))*Math.PI/180;const p=this.s.pace;
  const set=(l,cx,a)=>{l.setAttribute('x2',cx+Math.sin(a)*48);l.setAttribute('y2',688-Math.cos(a)*48);};
  set(this.mp,1084,ang(p.mA,0,140));set(this.rp,1255,ang(p.rate,30,180));},
 act(a,side){const s=this.s;beep(1400,.03);
  if(a==='knob'){const o=['OFF','MONITOR','DEFIB','PACER'];a='k:'+o[(o.indexOf(s.mode.toUpperCase())+1)%4];}
  if(a.startsWith('k:')){const m=a.slice(2).toLowerCase();const was=s.mode;if(was===m)return;
   this.disarm();s.mode=m;s.confirm=false;s.sync=false;s.pend=false;s.pace.on=m==='pacer';s.pace.four=false;
   if(was==='off'){s.el=0;this.cprSeen=false;s.boot=1.6;for(let i=0;i<4;i++)beep(1200,.09,.25+i*.22);}
   if(m==='off'){s.manual=!this.aedStart;s.J=120;s.shot=0;s.pace.mA=0;s.pace.rate=70;s.pace.fixed=false;}
   const hint=m==='defib'?(s.manual?'DEFIB '+s.J+'J SEL':'AED · PRESS ANALYZE'):m==='pacer'?'PACE 70 ppm 0 mA':'';
   setTimeout(()=>this.say(hint,3),was==='off'?1700:0);
   this.gen.reset(this.t);return;}
  if(s.mode==='off')return;
  if(a==='cr'){this.say(room.ready?'CODE READINESS: PASSED':'CODE READINESS: FAILED · MANUAL TEST / BIOMED',3);return;}
  if(a==='charge'){if(s.mode!=='defib'){this.say('SELECT DEFIB MODE');return;}if(!s.manual){this.say('AED · PRESS ANALYZE');return;}return this.charge();}
  if(a==='analyze'){if(s.mode!=='defib'){this.say('SELECT DEFIB MODE');return;}if(s.sync){this.say('REMOVE SYNC');return;}return this.analyze();}
  if(a==='eup'||a==='edn'){if(!this.defibOK()){this.say(s.mode==='defib'?'MANUAL MODE TO SELECT ENERGY':'SELECT DEFIB MODE');return;}return this.energy(a==='eup'?1:-1);}
  if(a==='rate'||a==='mA'){if(s.mode!=='pacer'){this.say('TURN SELECTOR TO PACER');return;}const p=s.pace;
   if(a==='rate')p.rate=Math.max(30,Math.min(180,p.rate+side*10));else{const was=p.mA;p.mA=Math.max(0,Math.min(140,p.mA+side*(p.mA>=50?2:10)));if(was<room.thr&&p.mA>=room.thr)this.say('CAPTURE? CHECK PERIPHERAL PULSE',3);}return;}
  if(a.startsWith('sk')){const l=this.softLabels()[+a.slice(2)];
   if(l==='Manual Mode'){s.confirm=true;this.say('CONFIRM MANUAL MODE',6);}
   else if(l==='Confirm'){s.manual=true;s.confirm=false;this.say('DEFIB '+s.J+'J SEL',3);}
   else if(l==='Cancel'){s.confirm=false;this.say('',0);}
   else if(l==='Sync On/Off'){s.sync=!s.sync;if(!s.sync)s.pend=false;if(s.sync){beep(1500,.05);beep(1500,.05,.12);}this.say(s.sync?'SYNC · CHECK MARKERS ON R WAVES':'SYNC OFF',3);}
   else if(l==='Clear Pace Alarm'){this.say('PACE ALARM CLEARED',2);}
   else if(l==='Async Pacing On/Off'){s.pace.fixed=!s.pace.fixed;this.say(s.pace.fixed?'ASYNC PACE':'PACE (DEMAND)',2);}
   else if(l)this.say(l.toUpperCase()+' · not modeled',2);return;}
  if(a.startsWith('side')){const n=['LEAD','SIZE','ALARM SUSPEND','RECORDER'][+a.slice(4)];this.say(n+' · not modeled',2);}
 }});
// ---------- X Series (labels from the X Series Operator's Guide, Fig 2-1, Table 3) ----------
const XQ=['Lead','12-Lead','CO2','Treatment','Sync','Print','More'];
const X=new Dev('X',{lay:{tr:[.13,.60],msgY:.84,msgAlign:'center',info:.68},tx:.17,screen:[503,331,466,330],chargeSec:5,bootMsg:'SELF TEST PASSED ♪♪',syncName:'SYNC',syncMark:'S',
 ctl:[
  {a:'shock',hold:1,x:992,y:738,r:37,lab:{t:'SHOCK',x:992,y:739,s:15,c:'#fff'},d:'SHOCK'},
  {a:'pacer',x:557,y:742,r:34,lab:{t:'PACER',x:557,y:742,s:14,c:'#fff'},d:'PACER'},
  {a:'analyze',x:633,y:719,w:67,h:41,lab:{t:'ANALYZE',x:666,y:740,s:12},d:'ANALYZE'},
  {a:'eup',x:741,y:695,w:57,h:44,lab:{t:'ENERGY',x:770,y:740,s:11},d:'ENERGY SELECT'},{a:'edn',x:741,y:739,w:57,h:44,d:'ENERGY SELECT'},
  {a:'charge',x:841,y:719,w:67,h:41,lab:{t:'CHARGE',x:875,y:740,s:12},d:'CHARGE'},
  {a:'power',x:690,y:70,w:160,h:44,lab:{t:'POWER · top of unit',x:770,y:92,s:15},d:'Power button'},
  {a:'rfu',x:1015,y:318,w:75,h:67,lab:{t:'RFU',x:1052,y:304,s:12,c:'#5a6068'},d:'Ready For Use indicator'},
  {a:'audio',x:1005,y:405,w:47,h:30,ico:'speaker',d:'Audio Pause/Reset'},
  {a:'home',x:1068,y:405,w:47,h:30,ico:'home',d:'Display/Home'},
  {a:'nup',x:1063,y:478,w:55,h:50,d:'Navigation up'},
  {a:'ndn',x:1063,y:530,w:55,h:52,d:'Navigation down'},
  {a:'nsel',x:1028,y:537,r:24,d:'Select'},
  {a:'snap',x:1005,y:605,w:47,h:30,ico:'camera',d:'Snapshot'},
  {a:'nibp',x:1068,y:605,w:47,h:30,lab:{t:'NIBP',x:1091,y:620,s:12},d:'NIBP'},
  ...XQ.map((q,i)=>({a:'sk'+i,x:425,y:334+i*48,w:48,h:38,d:q==='Sync'?'Sync quick access key':q+' key'}))],
 extras(add){this.glowEl=add('circle',{cx:992,cy:738,r:48,class:'glow'});
  this.rw=add('text',{x:1052,y:368,'text-anchor':'middle',style:'font:700 46px sans-serif',fill:'#ddd','pointer-events':'none'});
  },
 defibOK(){return this.s.mode==='defib';},
 defibShown(){return this.s.mode==='defib';},
 paceActive(){return this.s.pace.on&&this.s.mode!=='off';},
 paceShown(){return this.s.pace.on;},
 padsLead:true,
 modeName(){const s=this.s;return s.mode==='defib'?'MANUAL':s.pace.on?'PACER':'MONITOR';},
 softLabels(){const s=this.s;const L=XQ.slice();if(s.charged||s.charging)L[6]='Disarm';return L;},
 softkeys(c,W,H,f){const L=this.softLabels();c.font='600 '+f(.048);c.textAlign='left';c.textBaseline='middle';
  L.forEach((l,i)=>{const cy=((334+i*48+19)-331)/330*H;c.fillStyle=l==='Sync'&&this.s.sync?'#36d27a':'#2b3138';c.fillRect(0,cy-H*.05,W*.155,H*.1);c.fillStyle=l==='Sync'&&this.s.sync?'#000':'#fff';c.fillText(l,W*.012,cy);});},
 rows(){const p=this.s.pace;return[['Mode',p.fixed?'Fixed':'Demand'],['Rate',p.rate+' ppm'],['Output',p.mA+' mA'],[p.on?'Stop Pacer':'Start Pacer','']];},
 drawDlg(c,W,H,f){const s=this.s;c.fillStyle='rgba(20,26,32,.95)';c.fillRect(W*.22,H*.17,W*.74,H*.6);c.strokeStyle='#4fd1c5';c.lineWidth=2;c.strokeRect(W*.22,H*.17,W*.74,H*.6);
  c.fillStyle='#4fd1c5';c.font='700 '+f(.07);c.textAlign='left';c.fillText('Pacer settings',W*.25,H*.24);c.font='600 '+f(.065);
  this.rows().forEach((r,i)=>{const y=H*(.35+i*.1);if(i===s.row){c.fillStyle=s.edit?'#ffd84a':'#3a4652';c.fillRect(W*.24,y-H*.045,W*.7,H*.09);}
   c.fillStyle=i===s.row&&s.edit?'#000':'#fff';c.textAlign='left';c.fillText(r[0],W*.26,y);c.textAlign='right';c.fillText(r[1],W*.92,y);});
  c.fillStyle='#9aa';c.font='600 '+f(.045);c.textAlign='left';c.fillText('▲▼ move · Select = edit/confirm · PACER closes',W*.25,H*.73);},
 leds(){this.rw.textContent=room.ready?'⧗':'⊘';this.rw.setAttribute('fill',room.ready?'#111':'#ff4040');},
 act(a,side){const s=this.s;beep(1400,.03);
  if(a==='power'){if(s.mode==='off'){s.mode='monitor';s.el=0;this.cprSeen=false;s.boot=1.8;beep(1200,.1,.2);beep(1200,.1,.5);this.gen.reset(this.t);}else{Object.assign(s,{mode:'off',dlg:false,edit:false,sync:false,pend:false,charged:false,charging:0,J:120,shot:0});Object.assign(s.pace,{on:false,mA:0,rate:70,fixed:false});}return;}
  if(a==='rfu'){this.say(room.ready?'READY FOR USE':'READINESS COMPROMISED · BIOMED',3);return;}
  if(s.mode==='off')return;
  if(s.dlg&&(a==='nup'||a==='ndn'||a==='nsel')){const p=s.pace,d=a==='nup'?1:-1;
   if(a==='nsel'){if(s.row===3){p.on=!p.on;this.say(p.on?'PACING':'PACER OFF',2);}else s.edit=!s.edit;return;}
   if(!s.edit){s.row=(s.row+(a==='nup'?3:1))%4;return;}
   if(s.row===0)p.fixed=!p.fixed;else if(s.row===1)p.rate=Math.max(30,Math.min(180,p.rate+d*10));else if(s.row===2){const was=p.mA;p.mA=Math.max(0,Math.min(140,p.mA+d*(p.mA>=50?2:10)));if(was<room.thr&&p.mA>=room.thr&&p.on)this.say('CAPTURE? CHECK PERIPHERAL PULSE',3);}return;}
  if(a==='eup'||a==='edn'){if(s.mode!=='defib'){s.mode='defib';this.say('DEFIB '+s.J+'J SEL',3);return;}return this.energy(a==='eup'?1:-1);}
  if(a==='charge'){if(s.mode!=='defib')s.mode='defib';return this.charge();}
  if(a==='analyze'){if(s.sync){this.say('REMOVE SYNC');return;}s.mode='defib';return this.analyze();}
  if(a==='pacer'){s.dlg=!s.dlg;s.edit=false;return;}
  if(a.startsWith('sk')){const l=this.softLabels()[+a.slice(2)];
   if(l==='Sync'){s.sync=!s.sync;if(!s.sync)s.pend=false;if(s.sync&&s.mode!=='defib')s.mode='defib';this.say(s.sync?'SYNC · S MARKERS ON R WAVES':'SYNC OFF',3);}
   else if(l==='Disarm')this.disarm();
   else this.say(l.toUpperCase()+' · not modeled',2);return;}
  this.say(a.toUpperCase()+' · not modeled',2);
 }});
// ---------- find-it drill ----------
const DRILL={R:['SHOCK','CHARGE','ANALYZE','ENERGY SELECT','DEFIB position','PACER position','PACER OUTPUT mA','PACER RATE ppm','4:1','Code Readiness indicator','RECORDER','LEAD'],
 X:['SHOCK','CHARGE','ANALYZE','ENERGY SELECT','PACER','Sync quick access key','Ready For Use indicator','Power button','Lead key','Print key']};
function drillHit(dev,c){if(!drill||drill.dev!==dev.id)return false;const want=drill.items[drill.i];const got=c.d||c.l||c.a;const fb=$('#lv-fb');
 drill.tries++;if(got===want){drill.ok+=drill.tries===1?1:0;fb.innerHTML=`<b class="ok">✓ ${want}</b>`;c.el.classList.add('press');setTimeout(()=>{c.el.classList.remove('press');drill.i++;drill.tries=0;askDrill();},900);}
 else fb.innerHTML=`<b class="no">✗ That's ${got.replace(/ ⚑/,'')}.</b> Try again.`;return true;}
function askDrill(){if(drill.i>=drill.items.length){$('#lv-q').textContent=`Done: ${drill.ok}/${drill.items.length} on the first click.`;$('#lv-fb').textContent='';drill=null;$('#lv-drill').setAttribute('aria-pressed',false);$('#lv-drill').textContent='Find-it drill';host.classList.toggle('nolbl',!room.lbl);return;}
 $('#lv-q').textContent=`Where's ${drill.items[drill.i]}? (${drill.i+1}/${drill.items.length})`;}
// ---------- loop + controls ----------
const D={R,X};let curD='R',last=0;
function loop(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!alive)return;D[curD].draw(dt);requestAnimationFrame(loop);}requestAnimationFrame(loop);
$('#dvtabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;curD=b.dataset.d;$$('#dvtabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));['R','X'].forEach(d=>$('#dv-'+d).hidden=d!==curD);if(drill)stopDrill();drawTry();});
$('#lv-rh').innerHTML=RH.map(r=>`<button data-r="${r[0]}" aria-pressed="${r[0]===room.r}">${r[1]}</button>`).join('');
$('#lv-rh').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const r=RH.find(x=>x[0]===b.dataset.r);room.r=r[0]==='pea'?'nsr':r[0];room.hr=r[2];$$('#lv-rh button').forEach(x=>x.setAttribute('aria-pressed',x===b));R.gen.reset(R.t);X.gen.reset(X.t);});
const convDraw=()=>{$('#lv-conv').setAttribute('aria-pressed',room.convert);$('#lv-conv').textContent=room.convert?'convert: ARMED → NSR':'convert: off';};
$('#lv-conv').onclick=()=>{room.convert=!room.convert;convDraw();};
convHook=()=>{room.convert=false;room.r='nsr';room.hr=82;$$('#lv-rh button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.r==='nsr'));R.gen.reset(R.t);X.gen.reset(X.t);convDraw();};
const tog=(id,k,on,off)=>$(id).addEventListener('click',e=>{room[k]=!room[k];e.currentTarget.setAttribute('aria-pressed',room[k]);e.currentTarget.textContent=room[k]?on:off;if(k==='lbl'&&!drill)host.classList.toggle('nolbl',!room.lbl);});
tog('#lv-pads','pads','Pads on','Pads off');
$('#lv-cpr').innerHTML=[['off','CPR off'],['good','CPR good'],['shallow','Shallow']].map(c=>`<button data-c="${c[0]}" aria-pressed="${c[0]===room.cpr}">${c[1]}</button>`).join('');
$('#lv-cpr').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;room.cpr=b.dataset.c;$$('#lv-cpr button').forEach(x=>x.setAttribute('aria-pressed',x===b));});
const thrDraw=()=>{$('#thr-v').textContent=room.thrShow?room.thr+' mA':'hidden';$('#thr-v').setAttribute('aria-pressed',room.thrShow);};
$('#thr-v').onclick=()=>{room.thrShow=!room.thrShow;thrDraw();};
$('#thr-dn').onclick=()=>{room.thr=Math.max(20,room.thr-5);thrDraw();};$('#thr-up').onclick=()=>{room.thr=Math.min(140,room.thr+5);thrDraw();};
$('#thr-sim').onclick=()=>{room.thr=45;thrDraw();};
$('#thr-rnd').onclick=()=>{room.thr=50+2*Math.floor(Math.random()*21);room.thrShow=false;thrDraw();};thrDraw();tog('#lv-ready','ready','Readiness: pass','Readiness: fail');tog('#lv-lbl','lbl','Labels on','Labels off');tog('#lv-snd','snd','Sound on','Sound off');
function stopDrill(){drill=null;$('#lv-q').textContent='';$('#lv-fb').textContent='';$('#lv-drill').setAttribute('aria-pressed',false);$('#lv-drill').textContent='Find-it drill';host.classList.toggle('nolbl',!room.lbl);}
$('#lv-drill').addEventListener('click',()=>{if(drill){stopDrill();return;}const it=DRILL[curD].slice().sort(()=>Math.random()-.5);drill={dev:curD,items:it,i:0,ok:0,tries:0};$('#lv-drill').setAttribute('aria-pressed',true);$('#lv-drill').textContent='Stop drill';host.classList.add('nolbl');$('#lv-fb').textContent='';askDrill();});
const TRY={R:['Knob → MONITOR or DEFIB: four-beep self test','DEFIB opens in manual mode (Keck default) · BLS staff press ANALYZE','ENERGY SELECT ▲▼ · CHARGE · SHOCK glows · press and hold SHOCK','AF 168 → Sync On/Off (rightmost softkey) → markers → charge → hold SHOCK: fires on the next R wave, then sync drops','PACER → OUTPUT mA (right half raises) until capture (sim default 45 mA; Random for drills) · RATE ppm · hold 4:1','VF + CPR good → FIL trace (See-Thru CPR) and the diamond fill; CPR shallow → PUSH HARDER, DEPTH; CPR off → idle timer','ANALYZE during CPR → NOISY ECG · ANALYZE with sync on → REMOVE SYNC · Pads off → CHECK PADS'],
 X:['POWER (top of unit) → two beeps','ENERGY SELECT opens manual defib · CHARGE (both devices: under 7 s per the manuals) · hold SHOCK','Sync key (5th) → S markers → shock → sync drops; Disarm appears while charged','PACER opens settings: NAV ▲▼ to move, SELECT to edit, Start Pacer','RFU shows the hourglass; toggle Readiness: fail']};
function drawTry(){}
if(opt.rh){const b=host.querySelector('#lv-rh button[data-r="'+opt.rh+'"]');if(b)b.click();}
if(opt.dev==='X')$('#dvtabs button[data-d=X]').click();
if(opt.drill)$('#lv-drill').click();
host.addEventListener('click',e=>e.stopPropagation());
return{destroy(){alive=false;host.innerHTML='';}};
}};
