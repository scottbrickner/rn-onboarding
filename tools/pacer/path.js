/* ===== Pacing pathway v3: anatomy + connection builder + current path (PACER.path) =====
   Fidelity sources (studio Researcher, 2026-12-13):
   - 5392 tip card, Connector Setup: patient cables plug into the connector block on top of the generator
     (one receptacle A, one V; click on insertion; tug to check); leads then go + to + and − to −;
     sockets colour-coded BLUE = atrium, WHITE = ventricle.
   - 5392 compatible-components card: reusable patient cables = grey 12 ft cable, flat terminal block
     with red (+) and black (−) touch-proof sockets, A block blue / V block white; StreamLine heart wires
     are mostly UNIPOLAR (one bipolar coaxial model): coiled electrode segment, fine insulated lead.
   - Balloon-tipped bipolar transvenous catheter, 5 Fr: distal tip electrode, second electrode 1 cm
     proximal, depth markers, balloon inflation syringe (BD spec sheet).
   - CTSNet: atrial wires on the right atrial appendage; ventricular wires on the diaphragmatic surface of
     the RV; wires exit through the skin and the needle is cut, leaving the pin end.
   Generic drawing: no manufacturer's device, logo or trade dress is reproduced. Heart art: Scott's supplied illustration.
   Cables: surgical-cable style (insulated spring clips, red + / black −) per Scott's reference photo.
   Interaction: click a pin, then a terminal (click-to-assign); click a plug to seat it. */
(function(P){
  var TV={pins:{d:[384,34,'V','distal'],p:[384,62,'V','proximal']},
    wires:{d:'M384 34 L352 40 C 300 44 210 6 150 6 L104 8 L96 20 L96 130 C 92 172 98 204 118 232 C 142 264 172 306 208 358',
           p:'M384 62 L352 46 C 300 50 212 12 152 12 L108 14 L100 24 L100 130 C 96 170 102 200 121 228 C 144 258 168 292 198 344'}};
  var EPI={pins:{a1:[384,108,'A','A wire 1'],a2:[384,136,'A','A wire 2'],v1:[384,300,'V','V wire 1'],v2:[384,328,'V','V wire 2']},
    wires:{a1:'M384 108 L356 108 C 300 108 170 96 110 120',a2:'M384 136 L356 136 C 300 136 170 126 102 132',
           v1:'M384 300 L356 300 C 330 340 300 414 204 410',v2:'M384 328 L356 328 C 340 362 300 426 178 404'}};
  var PORTS={'A-':[470,92],'A+':[470,130],'V-':[470,292],'V+':[470,330]};
  var SOCK={A:[836,111],V:[836,311]};
  var HEART='__HEART_URI__';
  function defs(){return '<defs>'+
    '<radialGradient id="pMyo" cx=".45" cy=".4" r=".75"><stop offset="0" stop-color="#d86a5c"/><stop offset=".6" stop-color="#b3453d"/><stop offset="1" stop-color="#7c2622"/></radialGradient>'+
    '<radialGradient id="pCav" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#f7d6cf"/><stop offset="1" stop-color="#d99a90"/></radialGradient>'+
    '<linearGradient id="pVen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6d86b8"/><stop offset=".5" stop-color="#9fb4dc"/><stop offset="1" stop-color="#5f78aa"/></linearGradient>'+
    '<linearGradient id="pArt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8483f"/><stop offset=".5" stop-color="#e0857a"/><stop offset="1" stop-color="#a63c34"/></linearGradient>'+
    '<linearGradient id="pCab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9afb5"/><stop offset=".45" stop-color="#6f767d"/><stop offset="1" stop-color="#4b5157"/></linearGradient>'+
    '<linearGradient id="pBlkA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe4f7"/><stop offset="1" stop-color="#8fbde6"/></linearGradient>'+
    '<linearGradient id="pBlkV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9dde1"/></linearGradient>'+
    '<linearGradient id="pGen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e7e9eb"/><stop offset="1" stop-color="#a9afb5"/></linearGradient>'+
    '<linearGradient id="pPin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f2"/><stop offset=".5" stop-color="#9aa1a8"/><stop offset="1" stop-color="#d5d9dc"/></linearGradient>'+
    '<clipPath id="pClip"><ellipse cx="200" cy="268" rx="160" ry="150" transform="rotate(-22 200 268)"/></clipPath></defs>'}
  function heart(wire){   /* anatomical cutaway supplied by Scott; wires and labels are drawn over it */
    var s='<image href="'+HEART+'" x="0" y="-12" width="389" height="440" preserveAspectRatio="xMidYMid meet"/>';
    var L=function(x,y,t,a){return '<text x="'+x+'" y="'+y+'" class="plab"'+(a?' text-anchor="'+a+'"':'')+'>'+t+'</text>'};
    s+=L(64,200,'RA')+L(150,322,'RV')+L(262,300,'LV');
    if(wire==='tv')s+=L(86,40,'SVC','end')+L(130,262,'tricuspid')+L(92,392,'IVC','end');
    else s+=L(132,96,'RA appendage')+L(178,436,'RV diaphragmatic surface','middle');
    return s}
  function catheterExtras(){   /* outside-the-body parts, per Scott's rendering of the unit's TVP: white Y hub, black/red pin leads, clear balloon line with stopcock */
    return '<g><rect x="84" y="-16" width="26" height="20" rx="4" fill="#e9ecef" stroke="#7d848b"/>'+   /* introducer hub + valve */
      '<path d="M110 -8 C 124 -8 128 -16 142 -16" fill="none" stroke="#c9d2da" stroke-width="5"/><text x="146" y="-12" class="pp">sideport</text>'+
      '<path d="M112 8 L150 8" stroke="#d7e3ea" stroke-width="10" opacity=".65"/>'+
      '<g fill="#1f4d3a">'+[0,1,2,3,4].map(function(i){return '<rect x="'+(170+i*18)+'" y="3" width="2" height="7"/>'}).join('')+'</g><text x="170" y="24" class="pp">depth marks</text>'+
      '<path d="M352 34 C 346 36 342 40 340 44" fill="none" stroke="#1d1f22" stroke-width="3"/><path d="M352 62 C 346 58 342 52 340 48" fill="none" stroke="#c0392b" stroke-width="3"/>'+   /* pin leads */
      '<path d="M336 38 C 330 24 318 14 304 12" fill="none" stroke="#d6dde3" stroke-width="4"/><path d="M336 38 C 330 24 318 14 304 12" fill="none" stroke="#f4f7f9" stroke-width="1.5"/>'+   /* balloon line */
      '<rect x="288" y="4" width="18" height="14" rx="3" fill="#f1f4f6" stroke="#8b949c"/><rect x="294" y="-6" width="6" height="12" rx="2" fill="#f1f4f6" stroke="#8b949c"/>'+   /* stopcock */
      '<text x="296" y="-12" class="pp" text-anchor="middle">balloon port</text>'+
      '<path d="M326 36 L344 30 L350 48 L340 54 Z" fill="#f2f4f5" stroke="#9aa2a9" stroke-width="1.2"/><circle cx="341" cy="41" r="1.8" fill="#c9cfd4"/></g>'}   /* Y hub */
  function tipDetail(){   /* black distal tip electrode, balloon (deflated once placed) just behind it, black ring 1 cm back */
    return '<g><path d="M200 348 L206 356" stroke="#e8eef2" stroke-width="8" stroke-linecap="round" opacity=".75"/>'+
      '<circle cx="208" cy="358.5" r="4" fill="#222" stroke="#000"/>'+
      '<path d="M193 338 L198 345" stroke="#222" stroke-width="7"/>'+
      '<path d="M212 364 L240 414" stroke="#555" stroke-width="1"/><text x="242" y="426" class="plab sm">distal tip (−) · RV apex</text>'+
      '<path d="M192 341 L150 404" stroke="#555" stroke-width="1"/><text x="148" y="418" class="plab sm" text-anchor="end">proximal ring (+) · 1 cm back</text></g>'}
  P.path=function(host,drv,opt){opt=opt||{};
    var wire=opt.wire||'tv',map={},plug={A:false,V:false},selPin=null,G=null;
    var el=document.createElement('div');el.className='mcard light pcard';
    el.innerHTML='<div class="meyb"><span>'+(opt.title||'From generator to heart muscle')+'</span><span class="mstate"></span></div>'+
      (opt.toggle?'<div class="ptog"><button data-w="tv">Transvenous</button><button data-w="epi">Epicardial</button></div>':'')+
      (opt.ctl?'<div class="pctl">V output <button data-o="-1">▼</button><b class="pma"></b><button data-o="1">▲</button><span class="pthr"></span></div>':'')+
      '<div class="psvgw"></div><div class="pstat"></div>';
    host.appendChild(el);
    function preset(){map={};selPin=null;
      if(opt.empty){plug={A:false,V:false};return}
      if(wire==='tv'){map['V-']='d';map['V+']='p';plug={A:false,V:true}}
      else{map['A-']='a1';map['A+']='a2';map['V-']='v1';map['V+']='v2';plug={A:true,V:true}}}
    function W(){return wire==='tv'?TV:EPI}
    function eval_(){var w=W(),r={};
      ['A','V'].forEach(function(X){var n=map[X+'-'],p=map[X+'+'];
        if(!n||!p){r[X]={st:'open'};return}
        var cn=w.pins[n][2],cp=w.pins[p][2];
        if(cn!==cp){r[X]={st:'mixed'};return}
        if(cn!==X){r[X]={st:'cross',to:cn};return}
        r[X]={st:'ok',rev:(wire==='tv'&&n==='p')}});
      var c=drv.c;c.conn.aGen=plug.A;c.conn.vGen=plug.V;c.conn.aLead=r.A.st==='ok';c.conn.vLead=r.V.st==='ok';c.rev.v=!!(r.V.rev);c.rev.a=false;
      return r}
    function clipSVG(X,sg,tx,ty){   /* insulated tapered connector boot (per Scott's cable rendering): tip socket at (tx,ty), tail to the right */
      var boot=sg==='-'?'#2a2d31':'#c4302b',hi=sg==='-'?'#565b61':'#e66a5e',lo=sg==='-'?'#16181b':'#8f1f1b',L=62;
      var body='M'+(tx+2)+' '+(ty-6)+' L'+(tx+L)+' '+(ty-11)+' Q'+(tx+L+8)+' '+ty+' '+(tx+L)+' '+(ty+11)+' L'+(tx+2)+' '+(ty+6)+' Q'+(tx-3)+' '+ty+' '+(tx+2)+' '+(ty-6)+' Z';
      return '<g class="pport'+(selPin?' armed':'')+'" data-t="'+X+sg+'"><rect x="'+(tx-4)+'" y="'+(ty-16)+'" width="'+(L+28)+'" height="46" fill="#fff" fill-opacity="0"/>'+
        '<path d="'+body+'" fill="'+boot+'" stroke="'+lo+'" stroke-width="1"/>'+
        '<path d="M'+(tx+6)+' '+(ty-4)+' L'+(tx+L-4)+' '+(ty-8)+'" stroke="'+hi+'" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>'+
        [0,1,2,3,4].map(function(i){var x=tx+14+i*8;return '<path d="M'+x+' '+(ty-5-i*.6)+' L'+x+' '+(ty+5+i*.6)+'" stroke="'+lo+'" stroke-width="1" opacity=".6"/>'}).join('')+
        '<rect x="'+(tx+L-14)+'" y="'+(ty-12)+'" width="9" height="24" rx="2" fill="#1d2023"/>'+   /* collar band */
        '<rect x="'+(tx+L+2)+'" y="'+(ty-6)+'" width="10" height="12" rx="3" fill="'+boot+'" stroke="'+lo+'"/>'+   /* tail */
        '<circle cx="'+(tx+3)+'" cy="'+ty+'" r="3.2" fill="#c9a24a" stroke="#6b5420"/><circle cx="'+(tx+3)+'" cy="'+ty+'" r="1.4" fill="#2a2418"/>'+   /* tip socket */
        '<text x="'+(tx+30)+'" y="'+(ty+26)+'" class="psg" text-anchor="middle">'+(sg==='-'?'−':'+')+'</text></g>'}
    function tipPos(X,sg){var w=W(),pin=map[X+sg];if(pin){var p=w.pins[pin];return [p[0]+34,p[1]]}return PORTS[X+sg]}
    function cable(X){var y=X==='A'?111:311,sheath=X==='A'?'#3fa7d6':'#6b5f5a',hiC=X==='A'?'#9fd8f0':'#b3a9a4',
        collar=X==='A'?'#3f8fd9':'#e9ecef',sk=SOCK[X],px=plug[X]?sk[0]-46:720,jx=580,
        dim=(wire==='tv'&&X==='A')?' pdim':'',s='<g class="pblk'+dim+'">';
      /* sheath from the Y-junction to the plug */
      s+='<path d="M'+jx+' '+y+' C 650 '+y+' '+(px-70)+' '+sk[1]+' '+px+' '+sk[1]+'" fill="none" stroke="'+sheath+'" stroke-width="8" stroke-linecap="round"/>';
      s+='<path d="M'+jx+' '+(y-2)+' C 650 '+(y-2)+' '+(px-70)+' '+(sk[1]-2)+' '+px+' '+(sk[1]-2)+'" fill="none" stroke="'+hiC+'" stroke-width="1.6" opacity=".8"/>';
      s+='<rect x="'+(jx-10)+'" y="'+(y-7)+'" width="20" height="14" rx="6" fill="#2b2f33"/>';   /* split boot */
      s+='<text x="'+(jx+40)+'" y="'+(y-14)+'" class="pl">'+(X==='A'?'atrial':'ventricular')+' cable</text>';
      ['-','+'].forEach(function(sg){var t=tipPos(X,sg);
        s+='<path d="M'+(jx-8)+' '+(y+(sg==='-'?-3:3))+' C '+(jx-50)+' '+(y+(sg==='-'?-3:3))+' '+(t[0]+120)+' '+t[1]+' '+(t[0]+74)+' '+t[1]+'" fill="none" stroke="#8f8580" stroke-width="3.2"/>';
        s+=clipSVG(X,sg,t[0],t[1])});
      if(!map[X+'-']&&!map[X+'+']){var p1=PORTS[X+'-'],p2=PORTS[X+'+'];s+='<rect x="'+(p1[0]+40)+'" y="'+(p1[1]+8)+'" width="12" height="'+(p2[1]-p1[1]-16)+'" rx="2" fill="#b9bec3" stroke="#7d848b"/><circle cx="'+(p1[0]+46)+'" cy="'+((p1[1]+p2[1])/2)+'" r="2.5" fill="#e9ecef" stroke="#7d848b"/>'}
      /* inline connector plug: ribbed black body, coloured collar */
      s+='<g class="pplug" data-g="'+X+'"><rect x="'+(px-4)+'" y="'+(sk[1]-28)+'" width="56" height="62" fill="#fff" fill-opacity="0"/>'+
        '<path d="M'+px+' '+(sk[1]-8)+' L'+(px+8)+' '+(sk[1]-11)+' L'+(px+32)+' '+(sk[1]-11)+' L'+(px+32)+' '+(sk[1]+11)+' L'+(px+8)+' '+(sk[1]+11)+' L'+px+' '+(sk[1]+8)+' Z" fill="#202326" stroke="#0e1012"/>'+
        '<rect x="'+(px+12)+'" y="'+(sk[1]-15)+'" width="14" height="7" rx="2" fill="#2c3035" stroke="#0e1012"/>'+
        [0,1,2,3].map(function(i){return '<rect x="'+(px+14+i*3)+'" y="'+(sk[1]-14)+'" width="1.2" height="5" fill="#5b6168"/>'}).join('')+
        '<rect x="'+(px+32)+'" y="'+(sk[1]-9)+'" width="8" height="18" rx="2" fill="'+collar+'" stroke="#7d848b"/>'+
        '<rect x="'+(px+40)+'" y="'+(sk[1]-7)+'" width="9" height="14" rx="2" fill="#16181b"/>'+
        (plug[X]?'<text x="'+(px+20)+'" y="'+(sk[1]-16)+'" class="pp" text-anchor="middle">click ✓</text>':'<text x="'+(px+20)+'" y="'+(sk[1]+26)+'" class="pp" text-anchor="middle">click to seat</text>')+'</g>';
      return s+'</g>'}
    function draw(){var w=W(),r=eval_(),s='<svg class="psvg pth" viewBox="0 -22 1000 462" font-family="Source Sans 3,Segoe UI,sans-serif">'+defs();
      s+=heart(wire);
      if(wire==='epi')s+='<line x1="40" y1="398" x2="392" y2="398" stroke="#DDBC68" stroke-width="2" stroke-dasharray="6 5" opacity="0"/>';
      /* wires: TV catheter (off-white, 5 Fr) or unipolar heart wires (fine, insulated, coil electrode at the heart) */
      Object.keys(w.wires).forEach(function(k){var ch=w.pins[k][2];
        if(wire==='tv'&&k==='d'){var cath=w.wires[k].replace(/^M384 34 L352 40/,'M340 44');   /* green catheter body from the hub inward */
          s+='<path d="'+cath+'" fill="none" stroke="#2f6b52" stroke-width="6.5" stroke-linecap="round"/><path d="'+cath+'" fill="none" stroke="#5aa883" stroke-width="4" stroke-linecap="round"/><path d="'+cath+'" fill="none" stroke="#9fd3b8" stroke-width="1.2" opacity=".7"/>'}
        else s+='<path d="'+w.wires[k]+'" fill="none" stroke="'+(ch==='A'?'#2f6fb0':'#3a3a3a')+'" stroke-width="2.6"/>'});
      if(wire==='tv'){s+=catheterExtras()+tipDetail()}
      else{
        [[118,118],[110,130],[212,409],[186,404]].forEach(function(c){s+='<path d="M'+(c[0]-10)+' '+c[1]+' q2.5 -6 5 0 t5 0 t5 0 t5 0" fill="none" stroke="#c9ced3" stroke-width="3"/>'});   /* coil electrodes */
        s+='<line x1="356" y1="84" x2="356" y2="350" stroke="#DDBC68" stroke-width="2" stroke-dasharray="6 5"/><text x="352" y="362" class="pl" fill="#9A7B00" text-anchor="end">skin</text>';
      }
      /* pins: broken-needle pin ends (epi) or connector pins on the catheter (TV) */
      Object.keys(w.pins).forEach(function(k){var p=w.pins[k],used=Object.keys(map).some(function(q){return map[q]===k});
        s+='<g class="ppin'+(selPin===k?' sel':'')+(used?' used':'')+'" data-p="'+k+'">'+
          '<rect x="'+(p[0]-6)+'" y="'+(p[1]-7)+'" width="22" height="14" rx="3" fill="'+(wire==='tv'?(k==='d'?'#1f2124':'#c0392b'):(p[2]==='A'?'#cfe4f7':'#f4f5f6'))+'" stroke="'+(wire==='tv'?'#111':'#555')+'"/>'+
          '<rect x="'+(p[0]+16)+'" y="'+(p[1]-2.5)+'" width="18" height="5" rx="2" fill="url(#pPin)" stroke="#6b7177" stroke-width=".8"/>'+
          '<text x="'+(p[0]+5)+'" y="'+(p[1]-11)+'" text-anchor="middle" class="pp">'+p[3]+'</text></g>'});
      s+=cable('A')+cable('V');
      /* generator: connector block on top, shown edge-on */
      s+='<rect x="860" y="36" width="122" height="350" rx="20" fill="url(#pGen)" stroke="#8b9197"/><rect x="842" y="70" width="34" height="280" rx="6" fill="#33393f"/>';
      ['A','V'].forEach(function(X){var sk=SOCK[X],cx=sk[0]+19;s+='<rect x="'+(cx-17)+'" y="'+(sk[1]-21)+'" width="34" height="42" rx="6" fill="'+(X==='A'?'#3f8fd9':'#e4e7ea')+'"/>'+
        '<circle cx="'+cx+'" cy="'+sk[1]+'" r="12" fill="#c9cdd1" stroke="#7d848b" stroke-width="2"/><circle cx="'+cx+'" cy="'+sk[1]+'" r="8" fill="#14181b"/>'+
        '<circle cx="'+(cx-3)+'" cy="'+(sk[1]-2)+'" r="1.6" fill="#d4b26a"/><circle cx="'+(cx+3)+'" cy="'+(sk[1]-2)+'" r="1.6" fill="#d4b26a"/><circle cx="'+cx+'" cy="'+(sk[1]+3)+'" r="1.6" fill="#d4b26a"/>'+
        '<text x="'+(cx+28)+'" y="'+(sk[1]+6)+'" class="pc">'+X+'</text>'});
      s+='<text x="935" y="212" text-anchor="middle" class="pl" transform="rotate(90 935 212)">generator · connector block (top)</text>';
      s+='<g class="pfx"></g></svg>';
      el.querySelector('.psvgw').innerHTML=s;G=el.querySelector('.pfx');
      el.querySelectorAll('.ptog button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-w')===wire)});
      status(r);bind()}
    function line(X,r){var t=r[X],gen=plug[X];
      if(wire==='tv'&&X==='A')return '';
      if(!gen&&t.st==='open')return '<div class="ps bad"><b>'+X+':</b> cable not seated in the generator, wires not connected. Seat the cable first (generator off), then the wires.</div>';
      if(!gen)return '<div class="ps bad"><b>'+X+':</b> cable not seated in the generator. Push until it clicks, then tug gently.</div>';
      if(t.st==='open')return '<div class="ps bad"><b>'+X+':</b> circuit open. A wire isn’t in its terminal.</div>';
      if(t.st==='mixed')return '<div class="ps bad"><b>'+X+':</b> one A wire and one V wire on the same cable. Each pair goes to its own cable.</div>';
      if(t.st==='cross')return '<div class="ps bad"><b>'+X+':</b> '+t.to+' wires are on the '+X+' cable. The '+X+' output is pacing the wrong chamber.</div>';
      if(t.rev)return '<div class="ps warn"><b>'+X+':</b> polarity reversed. It may still pace, often at a higher threshold. Distal goes to (−).</div>';
      return '<div class="ps ok"><b>'+X+':</b> connected'+(wire==='tv'?' · distal (−) · proximal (+)':'')+'</div>'}
    function status(r){el.querySelector('.pstat').innerHTML=line('A',r)+line('V',r);
      var ok=(wire==='tv'||r.A.st==='ok'&&plug.A)&&r.V.st==='ok'&&plug.V;el.querySelector('.mstate').textContent=ok?'Connected':'Check the circuit';
      if(opt.ctl){el.querySelector('.pma').textContent=(+drv.c.ma).toFixed(1)+' mA';el.querySelector('.pthr').textContent='threshold '+drv.c.thr+' mA*'+(drv.c.rev.v?' (×1.5 reversed)':'')}
      if(opt.onChange)opt.onChange(r)}
    function bind(){if(opt.lock)return;
      el.querySelectorAll('.ppin').forEach(function(n){n.onclick=function(e){e.stopPropagation();var k=n.getAttribute('data-p');selPin=selPin===k?null:k;draw()}});
      el.querySelectorAll('.pport').forEach(function(n){n.onclick=function(e){e.stopPropagation();var t=n.getAttribute('data-t');
        if(selPin){Object.keys(map).forEach(function(q){if(map[q]===selPin)delete map[q]});map[t]=selPin;selPin=null}else delete map[t];draw()}});
      el.querySelectorAll('.pplug').forEach(function(n){n.onclick=function(e){e.stopPropagation();var X=n.getAttribute('data-g');plug[X]=!plug[X];draw()}})}
    el.querySelectorAll('.ptog button').forEach(function(b){b.onclick=function(e){e.stopPropagation();wire=b.getAttribute('data-w');
      drv.set('mode',wire==='tv'?'VVI':'DDD');preset();draw();b.blur()}});
    el.querySelectorAll('.pctl button').forEach(function(b){b.onclick=function(e){e.stopPropagation();var c=drv.c,d=+b.getAttribute('data-o');
      var st=c.ma<1?.1:(c.ma<5?.5:1);c.ma=P.clamp(Math.round((c.ma+st*d)*10)/10,0,25);status(eval_());b.blur()}});
    /* ---- current path animation (slowed for teaching) ---- */
    var NSV='http://www.w3.org/2000/svg';
    function route(X){var sk=SOCK[X],y=X==='A'?111:311,w=W(),d='M'+(sk[0]+19)+' '+sk[1],jx=580;
      if(!plug[X])return {d:d+' L'+(sk[0]-4)+' '+sk[1],end:'spark'};
      d+=' L'+(sk[0]-46)+' '+sk[1]+' C '+(sk[0]-116)+' '+sk[1]+' 650 '+y+' '+jx+' '+y;
      var t=tipPos(X,'-'),pin=map[X+'-'];
      d+=' L'+(jx-8)+' '+(y-3)+' C '+(jx-60)+' '+(y-3)+' '+(t[0]+90)+' '+t[1]+' '+(t[0]+48)+' '+t[1]+' L'+t[0]+' '+t[1];
      if(!pin)return {d:d,end:'spark'};
      var pp=w.pins[pin];d+=' L'+pp[0]+' '+pp[1]+' '+w.wires[pin].replace(/^M[\d.]+ [\d.]+/,'');
      var rr=eval_()[X];return {d:d,end:rr.st==='ok'?'tip':(rr.st==='cross'?'wrong':'spark')}}
    function fire(X,back){if(!G||!el.isConnected)return;var r=route(X),pa=document.createElementNS(NSV,'path');pa.setAttribute('d',r.d);pa.setAttribute('fill','none');
      pa.setAttribute('stroke','none');G.appendChild(pa);var L=pa.getTotalLength(),dot=document.createElementNS(NSV,'circle');
      dot.setAttribute('r',back?5:7);dot.setAttribute('fill',back?'#4FA3FF':(X==='A'?'#5db4ff':'#F2C200'));dot.setAttribute('stroke','#fff');dot.setAttribute('stroke-width','2');G.appendChild(dot);
      var t0=performance.now(),dur=back?320:Math.max(260,Math.min(520,L*.55));
      (function anim(now){var u=Math.min(1,(now-t0)/dur);var q=pa.getPointAtLength(back?L*(1-u):L*u);dot.setAttribute('cx',q.x);dot.setAttribute('cy',q.y);
        if(u<1)return requestAnimationFrame(anim);dot.remove();pa.remove();if(!back)hit(q,r,X)})(t0)}
    function hit(q,r,X){if(!G||!el.isConnected)return;var cap=X==='V'?drv.capV():drv.capA();
      if(r.end==='tip'&&cap){var c=document.createElementNS(NSV,'circle');c.setAttribute('cx',q.x);c.setAttribute('cy',q.y);c.setAttribute('fill','#ffd9a0');
        c.setAttribute('clip-path','url(#pClip)');G.appendChild(c);var t0=performance.now();
        (function a(now){var u=Math.min(1,(now-t0)/560);c.setAttribute('r',16+230*u);c.setAttribute('opacity',.55*(1-u));if(u<1)requestAnimationFrame(a);else c.remove()})(t0)}
      else{var z=document.createElementNS(NSV,'text');z.setAttribute('x',q.x+8);z.setAttribute('y',q.y-8);z.setAttribute('class','pzap');
        z.textContent=r.end==='tip'?'no capture':(r.end==='wrong'?'wrong chamber':'✕ open');G.appendChild(z);setTimeout(function(){z.remove()},560)}}
    drv.on('vf',function(){fire('V')});drv.on('af',function(){if(wire==='epi')fire('A')});
    drv.on('vs',function(){if(drv.vOk())fire('V',true)});
    preset();draw();
    return {el:el,destroy:function(){G=null;el.remove()},set:function(w){wire=w;preset();draw()}};
  };
})(PACER);
