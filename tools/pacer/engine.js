/* ===== Temp pacer primer · strip + device + circuit panels (PACER) =====
   Deterministic per-slide states, adapted from the 5392 sim's VVI logic (not the sim itself).
   Capture = output >= threshold. Sensing = sensitivity setting (mV) <= R-wave amplitude (mV).
   Every canvas is pinned absolute inside a sized wrapper; the ResizeObserver watches the wrapper
   (lesson from the PAC build's 125% scaling bug). */
var PACER=(function(){
  var GREEN='#3BE03B',VSPIKE='#F2D600',GRID='#0f2412';
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}

  /* ---- waveform templates (time in s from event, amplitude in "mV") ---- */
  function g(t,mu,sd,a){var x=(t-mu)/sd;return a*Math.exp(-.5*x*x)}
  var TPL={
    P:function(t){return g(t,.04,.022,.13)},
    N:function(t){return g(t,.0,.012,-.12)+g(t,.03,.012,1.05)+g(t,.06,.012,-.25)+g(t,.3,.05,.28)},   /* narrow QRS + T */
    W:function(t){return g(t,.02,.035,1.0)+g(t,.09,.04,-.45)+g(t,.36,.07,-.38)},                      /* wide (ventricular / paced) */
    Z:function(t){return t<0||t>.16?0:(-.9*Math.exp(-t/.03))}                                          /* TCP artifact after the spike */
  };
  var SPAN={P:.1,N:.45,W:.6,Z:.17};

  /* ---- the rhythm engine: VVI-ish timing over a CHB substrate ---- */
  function Engine(cfg){
    this.cfg=cfg;this.t=0;this.ev=[];this.lastV=-1;this.nextP=.2;this.nextEsc=cfg.esc?.6:1e9;
    this.nextPace=cfg.rate?.9:1e9;this.nextNoise=cfg.over?1.4:1e9;this.vbeats=[];
  }
  Engine.prototype.cap=function(){var c=this.cfg;return c.ma>=c.thr};
  Engine.prototype.sensed=function(){var c=this.cfg;return c.sens<=c.sig};
  Engine.prototype.push=function(t,k,amp){this.ev.push({t:t,k:k,a:amp||1});};
  Engine.prototype.vdep=function(t){this.vbeats.push(t);if(this.vbeats.length>8)this.vbeats.shift();var c=this.cfg;
    this.nextEsc=c.esc?t+60/c.esc*(0.96+0.08*((t*7.3)%1)):1e9;};
  Engine.prototype.advance=function(to,hooks){
    var c=this.cfg,me=this;
    while(true){
      var tn=Math.min(this.nextP,this.nextEsc,this.nextPace,this.nextNoise);
      if(tn>to)break;
      if(tn===this.nextP){ if(c.atr)this.push(tn,'P');this.nextP=tn+(c.atr?60/c.atr:1e9);}
      else if(tn===this.nextEsc){                       /* intrinsic ventricular escape */
        this.push(tn,c.narrow?'N':'W');this.vdep(tn);
        if(c.rate&&this.sensed()&&c.mode!=='VOO'){this.nextPace=tn+60/c.rate;hooks.sense&&hooks.sense()}
      }
      else if(tn===this.nextPace){                     /* pacer fires */
        if(!c.rate){this.nextPace=1e9;continue}
        this.push(tn,c.src==='zoll'?'Z':'S');hooks.pace&&hooks.pace();
        var refractory=this.vbeats.length&&tn-this.vbeats[this.vbeats.length-1]<.32;
        if(this.cap()&&!refractory){this.push(tn+.005,'W');this.vdep(tn)}
        this.nextPace=tn+60/c.rate;
      }
      else {                                            /* oversensing: noise burst inhibits pacing */
        this.push(tn,'X');
        if(c.rate&&c.mode!=='VOO'){this.nextPace=tn+.25+60/c.rate;hooks.sense&&hooks.sense()}
        this.nextNoise=tn+2.6+((tn*3.1)%1)*1.2;
      }
    }
    this.t=to;
    var keep=to-12;this.ev=this.ev.filter(function(e){return e.t>keep});
  };
  Engine.prototype.y=function(t){
    var s=0,e,i;
    for(i=0;i<this.ev.length;i++){e=this.ev[i];var d=t-e.t;
      if(e.k==='S'||e.k==='X')continue;
      if(d>=-.12&&d<=(SPAN[e.k]||.6))s+=TPL[e.k](d)*e.a;}
    for(i=0;i<this.ev.length;i++){e=this.ev[i];if(e.k!=='X')continue;var d2=t-e.t;
      if(d2>=0&&d2<.5)s+=.18*Math.sin(d2*190)*Math.sin(d2*37)+.1*Math.sin(d2*410);}
    return s+.012*Math.sin(t*50.3)+.008*Math.sin(t*131);
  };
  Engine.prototype.hr=function(){var b=this.vbeats;if(b.length<3)return '--';
    var n=Math.min(b.length-1,5),d=(b[b.length-1]-b[b.length-1-n])/n;
    if(this.t-b[b.length-1]>2.5*d)return Math.round(60/(this.t-b[b.length-1]));return Math.round(60/d)};

  /* ---- strip monitor (Pattern G card, black screen) ---- */
  function mount(host,cfg,opt){
    opt=opt||{};
    var el=document.createElement('div');el.className='mcard';
    el.innerHTML='<div class="meyb"><span class="mlab"></span><span class="mstate"></span></div>'+
      '<div class="scr"><div class="cw"><canvas></canvas></div><div class="mnum">'+
      '<div class="nhr"><small>HR</small><b>--</b></div>'+
      '<div class="nsrc"><small></small><b></b></div>'+
      '<div class="nnote">Simulated rhythm · teaching only</div></div></div>';
    host.appendChild(el);
    var cw=el.querySelector('.cw'),cv=el.querySelector('canvas'),cx=cv.getContext('2d');
    var E=new Engine(cfg),W=0,H=0,dpr=1,raf=0,last=0,winS=6,lastX=0,blinkers={pace:[],sense:[]};
    function size(){var r=cw.getBoundingClientRect();dpr=window.devicePixelRatio||1;
      W=Math.max(10,Math.round(r.width));H=Math.max(10,Math.round(r.height));
      cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);paintAll()}
    function Y(v){return H*.6-v*H*.2}
    function grid(x0,x1){cx.fillStyle='#000';cx.fillRect(x0,0,x1-x0,H);cx.strokeStyle=GRID;cx.lineWidth=1;
      var step=W/winS/5;for(var x=Math.floor(x0/step)*step;x<x1;x+=step){cx.beginPath();cx.moveTo(x+.5,0);cx.lineTo(x+.5,H);cx.stroke()}}
    function seg(t0,t1){                         /* draw the trace between two sim times */
      var x0=((t0%winS)/winS)*W,x1=((t1%winS)/winS)*W;if(x1<x0){seg(t0,t0+(winS-t0%winS)-1e-6);seg(t1-(t1%winS),t1);return}
      grid(x0,Math.min(W,x1+14));
      cx.strokeStyle=GREEN;cx.lineWidth=2;cx.lineJoin='round';cx.beginPath();
      var n=Math.max(2,Math.ceil((x1-x0)/1.2));
      for(var k=0;k<=n;k++){var t=t0+(t1-t0)*k/n,x=x0+(x1-x0)*k/n,y=Y(E.y(t));k?cx.lineTo(x,y):cx.moveTo(x,y)}
      cx.stroke();
      E.ev.forEach(function(e){if((e.k==='S'||e.k==='Z')&&e.t>=t0&&e.t<t1){var x=((e.t%winS)/winS)*W;
        cx.strokeStyle=VSPIKE;cx.lineWidth=e.k==='Z'?3:2;cx.beginPath();cx.moveTo(x,Y(e.k==='Z'?-1.1:-.1));cx.lineTo(x,Y(e.k==='Z'?2.2:1.7));cx.stroke()}});
    }
    function paintAll(){grid(0,W);var t0=Math.max(0,E.t-winS+.05);if(E.t>0)seg(t0,E.t)}
    var hooks={pace:function(){fire('pace')},sense:function(){fire('sense')}};
    function fire(k){blinkers[k].forEach(function(f){f()})}
    function frame(ts){
      if(!last)last=ts;var dt=Math.min(.1,(ts-last)/1000);last=ts;
      var t0=E.t;E.advance(t0+dt,hooks);seg(t0,E.t);
      el.querySelector('.nhr b').textContent=E.hr();
      raf=requestAnimationFrame(frame);
    }
    function label(){var c=E.cfg;el.querySelector('.mlab').textContent=opt.title||'Lead II';
      el.querySelector('.mstate').textContent=opt.state||'';
      el.querySelector('.nsrc small').textContent=c.src==='zoll'?'ZOLL PACER':(c.rate?'5392 · '+(c.mode||'VVI'):'NOT PACED');
      el.querySelector('.nsrc b').innerHTML=c.rate?c.rate+'<span class="nm"> ppm</span><br>'+c.ma+'<span class="nm"> mA</span>':'—';}
    E.advance(winS*.98,{});                       /* pre-fill so the screen is never blank */
    var ro=new ResizeObserver(size);ro.observe(cw);size();label();raf=requestAnimationFrame(frame);
    return {cfg:E.cfg,eng:E,
      set:function(k,v){E.cfg[k]=v;if(k==='rate')E.nextPace=v?E.t+60/v:1e9;if(k==='over')E.nextNoise=v?E.t+.8:1e9;label()},
      state:function(s){opt.state=s;label()},
      on:function(k,f){blinkers[k].push(f)},
      destroy:function(){cancelAnimationFrame(raf);ro.disconnect();el.remove()}};
  }

  /* ---- compact 5392 face: presenter clicks only, unused controls dimmed ---- */
  function device(host,mon,dev){
    var el=document.createElement('div');el.className='dcard';
    var rows=[['rate','Rate','ppm',30,180,dev.step&&dev.step.rate||5],['ma','V output','mA',0.1,25,dev.step&&dev.step.ma||.5],['sens','V sense','mV',.5,20,dev.step&&dev.step.sens||.5]];
    var live=dev.live||[];
    el.innerHTML='<div class="meyb"><span>Medtronic 5392 · simulated</span><span class="dmode">'+(mon.cfg.mode||'VVI')+'</span></div>'+
      '<div class="dbody"><div class="dleds"><div class="led pace"><i></i>PACE</div><div class="led sense"><i></i>SENSE</div></div>'+
      '<div class="drows">'+rows.map(function(r){var on=live.indexOf(r[0])>=0;return '<div class="drow'+(on?' live':'')+'" data-k="'+r[0]+'"><small>'+r[1]+'</small><b><span class="v"></span> <em>'+r[2]+'</em></b>'+
        (on?'<span class="dbtns"><button data-d="-1">▼</button><button data-d="1">▲</button></span>':'')+'</div>'}).join('')+'</div>'+
      '<div class="dside"><button class="dk'+(live.indexOf('pause')>=0?' live':'')+'" data-a="pause">PAUSE</button><button class="dk doo" data-a="doo" disabled>DOO</button></div></div>'+
      '<div class="dread"></div>';
    host.appendChild(el);
    function fmt(k,v){return k==='rate'?Math.round(v):(+v).toFixed(1)}
    function paint(){rows.forEach(function(r){el.querySelector('[data-k='+r[0]+'] .v').textContent=fmt(r[0],mon.cfg[r[0]])});
      var c=mon.cfg,cap=c.ma>=c.thr,sen=c.sens<=c.sig,msg=[];
      if(dev.read){if(live.indexOf('ma')>=0)msg.push(cap?'<span class="ok">Capture</span>':'<span class="bad">No capture</span>');
        if(live.indexOf('sens')>=0)msg.push(sen?'<span class="ok">Sensing</span>':'<span class="bad">Not sensing</span>');}
      el.querySelector('.dread').innerHTML=msg.join(' · ');}
    el.querySelectorAll('.dbtns button').forEach(function(b){b.onclick=function(e){e.stopPropagation();
      var k=b.parentNode.parentNode.getAttribute('data-k'),r=rows.filter(function(x){return x[0]===k})[0];
      var v=clamp(Math.round((mon.cfg[k]+r[5]*(+b.getAttribute('data-d')))*10)/10,r[3],r[4]);mon.set(k,v);paint();b.blur()}});
    var pz=el.querySelector('[data-a=pause]');
    if(live.indexOf('pause')>=0)pz.onclick=function(e){e.stopPropagation();var r=mon.cfg.rate;if(!r)return;mon.set('rate',0);pz.classList.add('held');
      setTimeout(function(){mon.set('rate',r);pz.classList.remove('held')},4000);pz.blur()};
    function blink(cls){var l=el.querySelector('.led.'+cls);l.classList.add('on');setTimeout(function(){l.classList.remove('on')},140)}
    mon.on('pace',function(){blink('pace')});mon.on('sense',function(){blink('sense')});
    paint();
    return {destroy:function(){el.remove()},paint:paint};
  }

  /* ---- circuit: wire -> cable -> generator, click a joint to (dis)connect ---- */
  function circuit(host,c){
    var el=document.createElement('div');el.className='mcard light';
    el.innerHTML='<div class="meyb"><span>The circuit</span><span class="mstate"></span></div><div class="ptog"><button data-w="tv">Transvenous</button><button data-w="epi">Epicardial</button></div><div class="psvgw"></div>';
    host.appendChild(el);
    var wire=c.wire||'tv',joints={a:true,b:true};
    function svg(){
      var ok=joints.a&&joints.b,J=function(id,x,y){var on=joints[id];return '<g class="jt" data-j="'+id+'" style="cursor:pointer"><circle cx="'+x+'" cy="'+y+'" r="13" fill="'+(on?'#DFF1F1':'#F7E4E4')+'" stroke="'+(on?'#00695C':'#990000')+'" stroke-width="2"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="15" font-weight="900" fill="'+(on?'#00695C':'#990000')+'">'+(on?'✓':'✕')+'</text></g>'};
      var heart='<path d="M70 150 C40 115 40 80 70 75 C88 72 98 85 100 95 C102 85 112 72 130 75 C160 80 160 115 130 150 L100 185 Z" fill="#F7E4E4" stroke="#990000" stroke-width="2"/>';
      var s='<svg class="psvg" viewBox="0 0 540 260" font-family="Source Sans 3,Segoe UI,sans-serif">'+heart;
      if(wire==='tv'){
        s+='<text x="100" y="212" text-anchor="middle" font-size="12" fill="#757575">RV apex</text>'+
           '<path d="M112 150 C140 125 160 112 188 110" fill="none" stroke="#333" stroke-width="3"/>'+
           '<text x="150" y="168" font-size="12" fill="#333" text-anchor="middle">pacing wire</text><text x="150" y="182" font-size="11" fill="#757575" text-anchor="middle">(via the IJ)</text>'+
           '<path d="M224 104 H330 M224 116 H330" stroke="'+(joints.b?'#333':'#CCCCCC')+'" stroke-width="2.5" stroke-dasharray="'+(joints.b?'0':'5 4')+'"/>'+
           '<text x="277" y="92" font-size="12" fill="#333" text-anchor="middle">bridging cable</text>'+
           '<text x="206" y="150" font-size="11" fill="#757575" text-anchor="middle">distal (−) · proximal (+)</text>'+J('a',206,110);
      }else{
        s+='<text x="100" y="212" text-anchor="middle" font-size="12" fill="#757575">A wires (RA) · V wires (RV)</text>'+
           '<path d="M85 95 C120 70 160 70 215 78 M85 102 C120 80 160 84 215 88" fill="none" stroke="#2F6F9F" stroke-width="2.5"/>'+
           '<path d="M110 160 C150 150 170 140 215 132 M110 168 C150 160 170 152 215 142" fill="none" stroke="#333" stroke-width="2.5"/>'+
           '<line x1="175" y1="60" x2="175" y2="190" stroke="#DDBC68" stroke-width="2" stroke-dasharray="4 4"/><text x="178" y="200" font-size="11" fill="#9A7B00">skin · insulated in a glove</text>'+
           '<path d="M215 83 H330 M215 137 H330" stroke="'+(joints.a?'#333':'#CCCCCC')+'" stroke-width="3" stroke-dasharray="'+(joints.a?'0':'5 4')+'"/>'+
           '<text x="270" y="72" font-size="12" fill="#2F6F9F" text-anchor="middle">A bridging cable</text><text x="270" y="160" font-size="12" fill="#333" text-anchor="middle">V bridging cable</text>'+J('a',235,110);
      }
      s+='<rect x="330" y="50" width="150" height="160" rx="8" fill="#F7F7F7" stroke="#757575"/>'+
         '<text x="405" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="#000">5392</text>'+
         '<rect x="345" y="86" width="120" height="44" fill="#000"/><text x="405" y="105" text-anchor="middle" font-size="12" fill="'+(ok?'#3BE03B':'#FF6B6B')+'" font-weight="700">'+(ok?(wire==='tv'?'VVI · 70 · 5 mA':'DDD · 80 · A 5 · V 5'):'NOT CONNECTED')+'</text>'+
         '<text x="405" y="122" text-anchor="middle" font-size="10" fill="#9fb0a0">'+(ok?'pace + sense OK':'check the cable')+'</text>'+
         '<text x="352" y="160" font-size="12" font-weight="700" fill="#2F6F9F">A</text><text x="446" y="160" font-size="12" font-weight="700" fill="#000">V</text>'+
         '<circle cx="372" cy="182" r="7" fill="#fff" stroke="#333"/><text x="372" y="186" text-anchor="middle" font-size="10">−</text><circle cx="392" cy="182" r="7" fill="#fff" stroke="#333"/><text x="392" y="186" text-anchor="middle" font-size="10">+</text>'+
         '<circle cx="420" cy="182" r="7" fill="#fff" stroke="#333"/><text x="420" y="186" text-anchor="middle" font-size="10">−</text><circle cx="440" cy="182" r="7" fill="#fff" stroke="#333"/><text x="440" y="186" text-anchor="middle" font-size="10">+</text>'+
         (wire==='tv'?J('b',318,110):J('b',330,210))+
         '<text x="270" y="250" text-anchor="middle" font-size="12" fill="#757575">Click a joint to disconnect / reconnect</text></svg>';
      el.querySelector('.psvgw').innerHTML=s;
      el.querySelector('.mstate').textContent=ok?'Connected':'Not connected';
      el.querySelectorAll('.jt').forEach(function(n){n.onclick=function(e){e.stopPropagation();var id=n.getAttribute('data-j');joints[id]=!joints[id];svg()}});
      el.querySelectorAll('.ptog button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-w')===wire)});
    }
    el.querySelectorAll('.ptog button').forEach(function(b){b.onclick=function(e){e.stopPropagation();wire=b.getAttribute('data-w');joints={a:true,b:true};svg();b.blur()}});
    svg();
    return {destroy:function(){el.remove()}};
  }
  return {mount:mount,device:device,circuit:circuit,Engine:Engine};
})();
