/* ===== Temp pacer primer · pacing engine + strip (PACER) =====
   Clinical logic ported from Scott's 5392 simulator (pacemaker-sim): MODES table, LRI / VA / AVI / URI
   timing, A 200 ms / V 260 ms refractories, sensing = signal mV >= sensitivity setting, capture =
   output >= threshold, conducted / escape beats, oversensing every 340 ms. Ticks at 4 ms.
   Teaching extensions (not in the sim): reversed polarity raises the effective threshold 1.5x;
   src:'zoll' draws transcutaneous pacing (big spike + artifact) on the V channel.
   Every canvas sits absolute inside a sized wrapper; the ResizeObserver watches the wrapper. */
var PACER=(function(){
  var MODES={DDD:{pA:1,pV:1,sA:1,sV:1,track:1},DDI:{pA:1,pV:1,sA:1,sV:1,track:0},DOO:{pA:1,pV:1,sA:0,sV:0,track:0},
    AAI:{pA:1,pV:0,sA:1,sV:0,track:0},AOO:{pA:1,pV:0,sA:0,sV:0,track:0},VVI:{pA:0,pV:1,sA:0,sV:1,track:0},
    VOO:{pA:0,pV:1,sA:0,sV:0,track:0},OOO:{pA:0,pV:0,sA:0,sV:0,track:0}};
  var MODE_LIST=['DDD','DDI','DOO','AAI','AOO','VVI','VOO','OOO'];
  var A_SENS=[10,8,6,5,4,3,2,1.5,1.2,1,.8,.6,.5,.4],V_SENS=[20,15,10,8,6,5,4,3,2,1.5,1.2,1,.8];
  var DT=4,WIN=6000,NS=WIN/DT;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function shape(k,t){switch(k){
    case 'P':return t<0||t>100?0:.17*Math.sin(Math.PI*t/100);
    case 'Pp':return t<0||t>100?0:.15*Math.sin(Math.PI*t/100);
    case 'Qn':if(t<0||t>74)return 0;if(t<10)return -.08*(t/10);if(t<28)return -.08+1.23*((t-10)/18);if(t<46)return 1.15-1.45*((t-28)/18);return -.3+.3*((t-46)/28);
    case 'Qw':if(t<0||t>140)return 0;var v=.92*Math.sin(Math.PI*t/132);if(t<26)v-=.55*(1-t/26);return v;
    case 'Tn':return t<0||t>170?0:.24*Math.sin(Math.PI*t/170);
    case 'Tw':return t<0||t>185?0:-.27*Math.sin(Math.PI*t/185);
    case 'Z':return t<0||t>160?0:-.9*Math.exp(-t/30);
    case 'X':return t<0||t>420?0:.16*Math.sin(t*.19)*Math.sin(t*.037)+.09*Math.sin(t*.41);}return 0}
  var DUR={P:102,Pp:102,Qn:76,Qw:142,Tn:172,Tw:187,Z:162,X:422};

  /* cfg keys (all optional): mode rate ma(V mA) ama thr(V thr) athr sens(V mV) asens sig(V mV) asig
     atr(atrial rate) conduct('none'|'normal') pr esc(ventricular escape rate) narrow over overA avi upper
     pvarp src batt conn{aGen,aLead,vGen,vLead} rev{a,v} */
  function Driver(cfg){
    var d=this;d.c=Object.assign({mode:'VVI',rate:70,ma:5,ama:5,thr:1,athr:1,sens:2,asens:.5,sig:6,asig:2,atr:0,conduct:'none',pr:160,
      esc:0,narrow:false,over:false,overA:false,avi:170,upper:110,pvarp:300,src:'gen',batt:'ok',paused:false},cfg||{});
    d.c.conn=Object.assign({aGen:true,aLead:true,vGen:true,vLead:true},cfg&&cfg.conn);d.c.rev=Object.assign({a:false,v:false},cfg&&cfg.rev);
    d.T=0;d.lastA=-9e9;d.lastV=-9e9;d.tA=-9e9;d.tV=-9e9;d.av=false;d.avT=0;d.pend=[];d.waves=[];d.lastOv=0;d.lastOa=0;d.dep=[];
    d.ys=new Float32Array(NS);d.sp=new Int8Array(NS);d.k=0;d.beats=[];d.subs={ap:[],as:[],vp:[],vs:[],af:[],vf:[],tick:[]};d.raf=0;d.last=0;d.alive=true;
    d.resetTimers();
    for(var i=0;i<NS;i++)d.step();          /* pre-fill one window so a fresh screen is never blank */
    var loop=function(ts){if(!d.alive)return;if(!d.last)d.last=ts;var n=Math.min(40,Math.floor((ts-d.last)/DT));d.last+=n*DT;
      for(var j=0;j<n;j++)d.step();d.emit('tick');d.raf=requestAnimationFrame(loop)};
    d.raf=requestAnimationFrame(loop);
  }
  var D=Driver.prototype;
  D.on=function(k,f){this.subs[k].push(f)};
  D.emit=function(k){var s=this.subs[k];for(var i=0;i<s.length;i++)s[i]()};
  D.destroy=function(){this.alive=false;cancelAnimationFrame(this.raf)};
  D.resetTimers=function(){var r=this.c.rate||70;this.tV=this.T-60000/r;this.tA=this.T-60000/r;this.av=false};
  D.f=function(){return MODES[this.c.mode]||MODES.OOO};
  D.aOk=function(){var c=this.c.conn;return c.aGen&&c.aLead};
  D.vOk=function(){var c=this.c.conn;return c.vGen&&c.vLead};
  D.vThrEff=function(){return this.c.thr*(this.c.rev.v?1.5:1)};
  D.aThrEff=function(){return this.c.athr*(this.c.rev.a?1.5:1)};
  D.capV=function(){return this.c.ma>=this.vThrEff()};
  D.capA=function(){return this.c.ama>=this.aThrEff()};
  D.senseV=function(){return this.c.sig>=this.c.sens};
  D.senseA=function(){return this.c.asig>=this.c.asens};
  D.wave=function(k,t0){this.waves.push({k:k,t:t0})};
  D.aDep=function(src){if(this.T-this.lastA<200)return;this.lastA=this.T;this.wave(src==='paced'?'Pp':'P',this.T);
    this.dep.push('A');if(this.c.conduct==='normal')this.pend.push(this.T+this.c.pr)};
  D.vDep=function(wide){if(this.T-this.lastV<260)return;this.lastV=this.T;this.wave(wide?'Qw':'Qn',this.T);
    this.wave(wide?'Tw':'Tn',this.T+(wide?150:300));this.dep.push('V');this.beats.push(this.T)};
  D.intrinsic=function(){var c=this.c;
    if(c.atr>0&&this.T-this.lastA>=60000/c.atr)this.aDep('intrinsic');
    for(var i=this.pend.length-1;i>=0;i--)if(this.T>=this.pend[i]){this.vDep(false);this.pend.splice(i,1)}
    if(c.esc>0&&this.T-this.lastV>=60000/c.esc)this.vDep(!c.narrow)};
  D.pace=function(ch){var c=this.c,out=c.batt!=='depleted';this.emit(ch==='A'?'af':'vf');   /* af/vf: generator fired, connected or not */
    if(ch==='A'){this.tA=this.T;if(this.f().pV){this.av=true;this.avT=this.T}
      if(out&&this.aOk()){this.spk=1;this.emit('ap');if(this.capA())this.aDep('paced')}}
    else{this.tV=this.T;this.av=false;
      if(out&&this.vOk()){this.spk=c.src==='zoll'?3:2;this.emit('vp');if(c.src==='zoll')this.wave('Z',this.T);if(this.capV())this.vDep(true)}}};
  D.device=function(){var c=this.c,f=this.f();
    if(c.off||c.paused||!c.rate)return;
    var LRI=60000/c.rate,VA=Math.max(120,LRI-c.avi),URI=60000/c.upper;
    for(var i=0;i<this.dep.length;i++){var ch=this.dep[i];
      if(ch==='A'&&f.sA&&this.aOk()&&this.senseA()){this.emit('as');this.tA=this.T;if(f.track&&this.T-this.tV>c.pvarp){this.av=true;this.avT=this.T}}
      if(ch==='V'&&f.sV&&this.vOk()&&this.senseV()){this.emit('vs');this.tV=this.T;this.av=false}}
    if(f.sV&&c.over&&this.vOk()&&this.T-this.lastOv>=340){this.lastOv=this.T;this.emit('vs');this.tV=this.T;this.av=false}
    if(f.sA&&c.overA&&this.aOk()&&this.T-this.lastOa>=300){this.lastOa=this.T;this.emit('as');this.tA=this.T;if(f.track){this.av=true;this.avT=this.T}}
    if(f.pA&&c.ama>0){var due=f.pV?(!this.av&&this.T>=this.tV+VA&&this.T>=this.tA+VA):(this.T>=this.tA+LRI);if(due)this.pace('A')}
    if(f.pV&&c.ma>0){var dv=f.pA?((this.av&&this.T>=this.avT+c.avi&&this.T>=this.tV+URI)||this.T>=this.tV+LRI):(this.T>=this.tV+LRI);if(dv)this.pace('V')}};
  D.step=function(){var c=this.c;this.T+=DT;this.spk=0;this.dep.length=0;this.intrinsic();this.device();
    if(c.over&&this.T-this.lastOv<4)this.wave('X',this.T);
    var v=.012*Math.sin(this.T*.0013);
    for(var i=this.waves.length-1;i>=0;i--){var w=this.waves[i],t=this.T-w.t;v+=shape(w.k,t);if(t>DUR[w.k])this.waves.splice(i,1)}
    this.ys[this.k%NS]=v;this.sp[this.k%NS]=this.spk;this.k++;
    while(this.beats.length&&this.beats[0]<this.T-6000)this.beats.shift()};
  D.hr=function(){var b=this.beats;if(b.length<2)return b.length?Math.round(60000/Math.max(1,this.T-b[0])):0;
    var n=b.length-1;return Math.round(60000/((b[n]-b[0])/n))};
  D.set=function(k,v){this.c[k]=v;if(k==='mode'||k==='rate'){this.resetTimers()}this.emit('tick')};
  D.pause=function(ms){var d=this;d.c.paused=true;clearTimeout(d.pt);d.pt=setTimeout(function(){d.c.paused=false;d.resetTimers();d.emit('tick')},ms||4000)};
  D.emergency=function(){var c=this.c;c.mode='DOO';c.rate=Math.max(c.rate,80);c.ama=20;c.ma=25;this.resetTimers()};

  /* ---- strip monitor (Pattern G card, black screen), sweep-drawn from the driver's sample ring ---- */
  function strip(host,drv,opt){opt=opt||{};
    var el=document.createElement('div');el.className='mcard';
    el.innerHTML='<div class="meyb"><span class="mlab">'+(opt.title||'Lead II')+'</span><span class="mstate">'+(opt.state||'')+'</span></div>'+
      '<div class="scr"><div class="cw"><canvas></canvas></div><div class="mnum">'+
      '<div class="nhr"><small>HR</small><b>--</b></div><div class="nsrc"><small></small><b></b></div>'+
      '<div class="nnote">Simulated rhythm · teaching only</div></div></div>';
    host.appendChild(el);
    var cw=el.querySelector('.cw'),cv=el.querySelector('canvas'),cx=cv.getContext('2d'),W=1,H=1,fr=0;
    function size(){var r=cw.getBoundingClientRect(),dpr=window.devicePixelRatio||1;W=Math.max(10,r.width);H=Math.max(10,r.height);
      cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0);draw()}
    function draw(){
      cx.fillStyle='#000';cx.fillRect(0,0,W,H);
      var g=W/30;cx.strokeStyle='#0c2412';cx.lineWidth=1;cx.beginPath();
      for(var x=0;x<W;x+=g){cx.moveTo(x+.5,0);cx.lineTo(x+.5,H)}for(var y=H%g;y<H;y+=g){cx.moveTo(0,y+.5);cx.lineTo(W,y+.5)}cx.stroke();
      var mid=H*.58,px=H*.24,head=drv.k,gap=40,i,k,x0;
      cx.strokeStyle='#3BE03B';cx.lineWidth=2;cx.lineJoin='round';cx.beginPath();var pen=false;
      for(i=gap;i<NS;i++){k=head-NS+i;if(k<0)continue;var s=k%NS;x0=s/NS*W;
        if(s===0||!pen){cx.moveTo(x0,clamp(mid-drv.ys[s]*px,4,H-4));pen=true}else cx.lineTo(x0,clamp(mid-drv.ys[s]*px,4,H-4))}
      cx.stroke();
      for(i=gap;i<NS;i++){k=head-NS+i;if(k<0)continue;var q=k%NS,sp=drv.sp[q];if(!sp)continue;x0=q/NS*W;
        cx.strokeStyle=sp===1?'#5db4ff':'#F2D600';cx.lineWidth=sp===3?3:1.8;cx.beginPath();
        cx.moveTo(x0,mid-px*(sp===3?2:1.55));cx.lineTo(x0,mid+px*(sp===3?1.1:.25));cx.stroke()}
      if(++fr%6===0)label()}
    function label(){var c=drv.c,hr=drv.hr();el.querySelector('.nhr b').textContent=hr?hr:'--';
      el.querySelector('.nsrc small').textContent=c.off?'GENERATOR OFF':c.src==='zoll'?'TCP':(c.paused?'PAUSED':(c.rate&&c.mode!=='OOO'?c.mode:'NOT PACED'));
      el.querySelector('.nsrc b').innerHTML=c.rate&&c.mode!=='OOO'?c.rate+'<span class="nm"> ppm</span><br>'+(+c.ma).toFixed(c.ma<10?1:0)+'<span class="nm"> mA</span>':'—'}
    drv.on('tick',draw);var ro=new ResizeObserver(size);ro.observe(cw);size();
    return {el:el,state:function(s){el.querySelector('.mstate').textContent=s},destroy:function(){ro.disconnect();el.remove()}};
  }
  return {Driver:Driver,strip:strip,MODES:MODES,MODE_LIST:MODE_LIST,A_SENS:A_SENS,V_SENS:V_SENS,clamp:clamp};
})();
