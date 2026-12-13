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
   Generic drawing: no manufacturer's device, logo or trade dress is reproduced.
   Interaction: click a pin, then a terminal (click-to-assign); click a plug to seat it. */
(function(P){
  var TV={pins:{d:[384,34,'V','distal'],p:[384,62,'V','proximal']},
    wires:{d:'M384 34 L352 40 C 300 44 250 22 200 26 L150 30 L138 34 L138 150 C 136 188 140 214 160 238 C 190 272 236 318 286 364',
           p:'M384 62 L352 46 C 300 50 250 28 202 32 L152 36 L142 40 L142 150 C 140 186 144 210 163 233 C 190 266 230 306 274 350'}};
  var EPI={pins:{a1:[384,108,'A','A wire 1'],a2:[384,136,'A','A wire 2'],v1:[384,300,'V','V wire 1'],v2:[384,328,'V','V wire 2']},
    wires:{a1:'M384 108 L356 108 C 300 108 236 150 196 156',a2:'M384 136 L356 136 C 304 136 244 166 200 172',
           v1:'M384 300 L356 300 C 330 330 330 400 300 404 C 270 406 252 392 236 384',v2:'M384 328 L356 328 C 344 352 344 414 300 418 C 262 420 236 400 214 378'}};
  var PORTS={'A-':[470,92],'A+':[470,130],'V-':[470,292],'V+':[470,330]};
  var SOCK={A:[836,111],V:[836,311]};
  var MYO='M96 150 C 62 178 58 260 84 312 C 110 360 190 398 300 402 C 352 392 372 330 366 262 C 360 204 330 170 300 168 C 290 140 270 120 246 124 C 222 112 196 116 182 132 C 160 128 120 134 96 150 Z';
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
    '<clipPath id="pClip"><path d="'+MYO+'"/></clipPath></defs>'}
  function heart(wire){
    var s='';
    /* great vessels behind */
    s+='<path d="M226 128 C 224 96 230 66 262 54 C 300 42 336 58 340 92 L 340 150 L 322 150 L 322 96 C 318 76 300 70 282 74 C 262 80 252 100 254 130 Z" fill="url(#pArt)" stroke="#7c2622" stroke-width="1.2"/>';   /* aortic arch + descending */
    s+='<path d="M120 0 L120 150 L160 152 L160 0 Z" fill="url(#pVen)" stroke="#4d6391" stroke-width="1.2"/>';   /* SVC from the jugular */
    s+='<path d="M118 330 L118 380 L156 380 L156 322 Z" fill="url(#pVen)" stroke="#4d6391" stroke-width="1.2"/>';   /* IVC */
    s+='<path d="M262 172 C 258 140 266 112 290 100 L 318 92 L 322 106 L 300 116 C 286 126 284 148 290 176 Z" fill="url(#pVen)" stroke="#4d6391" stroke-width="1.2"/>';   /* pulmonary trunk */
    /* myocardium */
    s+='<path d="'+MYO+'" fill="url(#pMyo)" stroke="#6b1f1b" stroke-width="2"/>';
    /* coronaries in their grooves */
    s+='<path d="M200 150 C 176 196 168 250 176 300 C 182 340 210 372 240 386" fill="none" stroke="#e8c87a" stroke-width="6" opacity=".55"/><path d="M200 150 C 176 196 168 250 176 300 C 182 340 210 372 240 386" fill="none" stroke="#8e1f1a" stroke-width="2"/>';
    s+='<path d="M276 176 C 292 230 300 300 306 392" fill="none" stroke="#e8c87a" stroke-width="6" opacity=".55"/><path d="M276 176 C 292 230 300 300 306 392" fill="none" stroke="#8e1f1a" stroke-width="2"/>';
    s+='<path d="M180 136 C 196 124 214 128 226 142 C 214 150 196 152 180 136 Z" fill="#b8473f" stroke="#6b1f1b"/>';   /* RA appendage */
    if(wire==='tv'){
      /* cutaway windows: RA and RV opened to show the cavity and the wire */
      s+='<path d="M98 168 C 78 200 80 270 100 304 C 126 300 160 282 172 252 C 182 222 170 178 138 160 C 124 156 108 160 98 168 Z" fill="url(#pCav)" stroke="#8e2c2a" stroke-width="2.5"/>';
      s+='<path d="M176 250 C 200 236 246 238 276 262 C 300 290 304 340 292 376 C 260 382 224 366 200 340 C 184 318 176 284 176 250 Z" fill="url(#pCav)" stroke="#8e2c2a" stroke-width="2.5"/>';
      s+='<g stroke="#c98278" stroke-width="2" stroke-linecap="round" fill="none"><path d="M210 352 l10 -8 M232 362 l8 -10 M252 368 l4 -12 M270 366 l2 -12 M282 352 l-6 -10 M196 334 l12 -4"/></g>';   /* trabeculae */
      s+='<g fill="#fbe9e4" stroke="#a5605a" stroke-width="1.2"><path d="M166 244 q10 10 22 6 q-6 -12 -22 -6z"/><path d="M168 258 q12 0 18 10 q-14 4 -18 -10z"/><path d="M178 238 q14 -2 20 8 q-12 6 -20 -8z"/></g>';   /* tricuspid leaflets */
      s+='<text x="104" y="232" class="pc">RA</text><text x="226" y="306" class="pc">RV</text><text x="146" y="284" class="pl">tricuspid</text>';
      s+='<text x="112" y="70" class="pl" text-anchor="end">R IJ → SVC</text><text x="160" y="396" class="pl">IVC</text>';
    }else{
      s+='<text x="104" y="232" class="pc" fill="#fff">RA</text><text x="214" y="300" class="pc" fill="#fff">RV</text><text x="322" y="262" class="pc" fill="#fff">LV</text>';
      s+='<text x="190" y="110" class="pl">RA appendage</text><text x="196" y="420" class="pl" text-anchor="end">RV diaphragmatic surface</text>';
    }
    s+='<text x="344" y="80" class="pl">aorta</text><text x="326" y="150" class="pl">pulm. a.</text>';
    return s}
  function catheterExtras(){   /* outside-the-body parts of the transvenous system */
    return '<g><rect x="126" y="2" width="28" height="22" rx="4" fill="#e9ecef" stroke="#7d848b"/>'+   /* introducer hub + valve */
      '<path d="M154 12 C 172 12 176 4 190 4" fill="none" stroke="#c9d2da" stroke-width="5"/><text x="194" y="9" class="pp">sideport</text>'+
      '<path d="M156 28 L200 28" stroke="#d7e3ea" stroke-width="10" opacity=".65"/><text x="212" y="48" class="pp">depth marks · sterile sleeve</text>'+
      '<g fill="#555">'+[0,1,2,3,4].map(function(i){return '<rect x="'+(212+i*18)+'" y="22" width="2" height="7"/>'}).join('')+'</g>'+   /* depth marks */
      '<rect x="340" y="30" width="16" height="36" rx="4" fill="#dfe3e7" stroke="#7d848b"/>'+   /* bifurcation hub */
      '<path d="M344 30 C 342 18 334 12 322 10" fill="none" stroke="#e0b44a" stroke-width="3"/><rect x="300" y="4" width="22" height="12" rx="3" fill="#e0b44a" stroke="#8a6a1c"/>'+
      '<text x="311" y="-6" class="pp" text-anchor="middle">balloon port</text></g>'}
  function tipDetail(){   /* distal tip electrode, ring 1 cm back, deflated balloon */
    return '<g><path d="M276 352 L286 364" stroke="#aab0b6" stroke-width="6" stroke-linecap="round"/>'+
      '<ellipse cx="279" cy="355" rx="7" ry="4" transform="rotate(48 279 355)" fill="#f4e3b5" opacity=".8" stroke="#c9a85b"/>'+
      '<circle cx="287" cy="365" r="4.5" fill="#d5d9dc" stroke="#555"/>'+
      '<path d="M268 341 L274 349" stroke="#d5d9dc" stroke-width="7" stroke-linecap="butt"/><path d="M268 341 L274 349" stroke="#555" stroke-width="7" stroke-dasharray="1 5"/>'+
      '<path d="M292 372 L320 404" stroke="#999" stroke-width="1"/><text x="322" y="416" class="pl">distal tip (−) · RV apex</text>'+
      '<path d="M266 343 L230 412" stroke="#999" stroke-width="1"/><text x="228" y="430" class="pl" text-anchor="end">proximal ring (+) · 1 cm back</text></g>'}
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
    function cable(X){var y=X==='A'?111:311,blk=X==='A'?'url(#pBlkA)':'url(#pBlkV)',col=X==='A'?'#3f8fd9':'#ffffff',sk=SOCK[X],px=plug[X]?sk[0]-44:720,
        dim=(wire==='tv'&&X==='A')?' pdim':'',s='<g class="pblk'+dim+'">';
      /* flat butterfly terminal block */
      s+='<path d="M456 '+(y-46)+' L540 '+(y-46)+' C 556 '+(y-46)+' 566 '+(y-30)+' 566 '+(y-14)+' L566 '+(y+14)+' C 566 '+(y+30)+' 556 '+(y+46)+' 540 '+(y+46)+' L456 '+(y+46)+' C 450 '+(y+46)+' 446 '+(y+40)+' 446 '+(y+34)+' L446 '+(y-34)+' C 446 '+(y-40)+' 450 '+(y-46)+' 456 '+(y-46)+' Z" fill="'+blk+'" stroke="#7d848b" stroke-width="1.4"/>';
      s+='<text x="520" y="'+(y+5)+'" class="pc" text-anchor="middle">'+X+'</text><text x="506" y="'+(y+62)+'" class="pl" text-anchor="middle">'+(X==='A'?'atrial':'ventricular')+' patient cable</text>';
      /* grey 12-ft cable with strain relief and plug (release button + coloured collar) */
      s+='<rect x="564" y="'+(y-7)+'" width="24" height="14" rx="5" fill="#5d646b"/>';
      s+='<path d="M588 '+y+' C 650 '+y+' '+(px-70)+' '+sk[1]+' '+px+' '+sk[1]+'" fill="none" stroke="url(#pCab)" stroke-width="10" stroke-linecap="round"/>';
      s+='<path d="M588 '+(y-2)+' C 650 '+(y-2)+' '+(px-70)+' '+(sk[1]-2)+' '+px+' '+(sk[1]-2)+'" fill="none" stroke="#c9ced3" stroke-width="2" opacity=".7"/>';
      s+='<g class="pplug" data-g="'+X+'"><rect x="'+(px-2)+'" y="'+(sk[1]-12)+'" width="18" height="24" rx="4" fill="#5d646b"/>'+
        '<rect x="'+(px+14)+'" y="'+(sk[1]-13)+'" width="14" height="26" rx="2" fill="'+col+'" stroke="#7d848b"/>'+
        '<rect x="'+(px+28)+'" y="'+(sk[1]-11)+'" width="18" height="22" rx="3" fill="#2f3439"/><rect x="'+(px+31)+'" y="'+(sk[1]-14)+'" width="8" height="4" rx="1" fill="#9aa0a6"/>'+
        (plug[X]?'<text x="'+(px+20)+'" y="'+(sk[1]-20)+'" class="pp" text-anchor="middle">click ✓</text>':'<text x="'+(px+20)+'" y="'+(sk[1]+28)+'" class="pp" text-anchor="middle">click to seat</text>')+'</g>';
      /* touch-proof sockets: black (−) and red (+) */
      ['-','+'].forEach(function(sg){var pt=PORTS[X+sg],ring=sg==='-'?'#1b1b1b':'#c0392b';
        s+='<g class="pport'+(selPin?' armed':'')+'" data-t="'+X+sg+'"><circle cx="'+pt[0]+'" cy="'+pt[1]+'" r="13" fill="'+ring+'"/><circle cx="'+pt[0]+'" cy="'+pt[1]+'" r="6.5" fill="#0d0d0d"/><circle cx="'+pt[0]+'" cy="'+pt[1]+'" r="2.2" fill="#8a9096"/>'+
          '<text x="'+(pt[0]+20)+'" y="'+(pt[1]+6)+'" class="psg">'+(sg==='-'?'−':'+')+'</text></g>'});
      return s+'</g>'}
    function draw(){var w=W(),r=eval_(),s='<svg class="psvg pth" viewBox="0 -22 1000 462" font-family="Source Sans 3,Segoe UI,sans-serif">'+defs();
      s+=heart(wire);
      if(wire==='epi')s+='<line x1="40" y1="398" x2="392" y2="398" stroke="#DDBC68" stroke-width="2" stroke-dasharray="6 5" opacity="0"/>';
      /* wires: TV catheter (off-white, 5 Fr) or unipolar heart wires (fine, insulated, coil electrode at the heart) */
      Object.keys(w.wires).forEach(function(k){var ch=w.pins[k][2];
        if(wire==='tv')s+='<path d="'+w.wires[k]+'" fill="none" stroke="#f1ece2" stroke-width="'+(k==='d'?5:0)+'"/><path d="'+w.wires[k]+'" fill="none" stroke="#8c8578" stroke-width="'+(k==='d'?1.2:0)+'" stroke-dasharray="0"/>';
        else s+='<path d="'+w.wires[k]+'" fill="none" stroke="'+(ch==='A'?'#2f6fb0':'#3a3a3a')+'" stroke-width="2.6"/>'});
      if(wire==='tv'){s+=catheterExtras()+tipDetail()}
      else{
        s+='<path d="M200 157 l-6 -4 m6 4 l-4 6 M204 173 l-6 -4 m6 4 l-4 6" stroke="#2f6fb0" stroke-width="2"/>';
        [[190,154],[196,170],[232,382],[210,376]].forEach(function(c){s+='<path d="M'+(c[0]-10)+' '+c[1]+' q2.5 -6 5 0 t5 0 t5 0 t5 0" fill="none" stroke="#c9ced3" stroke-width="3"/>'});   /* coil electrodes */
        s+='<line x1="356" y1="84" x2="356" y2="350" stroke="#DDBC68" stroke-width="2" stroke-dasharray="6 5"/><text x="352" y="362" class="pl" fill="#9A7B00" text-anchor="end">skin</text>';
      }
      /* pins: broken-needle pin ends (epi) or connector pins on the catheter (TV) */
      Object.keys(w.pins).forEach(function(k){var p=w.pins[k],used=Object.keys(map).some(function(q){return map[q]===k});
        s+='<g class="ppin'+(selPin===k?' sel':'')+(used?' used':'')+'" data-p="'+k+'">'+
          '<rect x="'+(p[0]-6)+'" y="'+(p[1]-7)+'" width="22" height="14" rx="3" fill="'+(p[2]==='A'?'#cfe4f7':'#f4f5f6')+'" stroke="#555"/>'+
          '<rect x="'+(p[0]+16)+'" y="'+(p[1]-2.5)+'" width="18" height="5" rx="2" fill="url(#pPin)" stroke="#6b7177" stroke-width=".8"/>'+
          '<text x="'+(p[0]+5)+'" y="'+(p[1]-11)+'" text-anchor="middle" class="pp">'+p[3]+'</text></g>'});
      s+=cable('A')+cable('V');
      /* connector-pin links */
      Object.keys(map).forEach(function(t){var pp=w.pins[map[t]],pt=PORTS[t];
        s+='<path class="plink" d="M'+(pp[0]+34)+' '+pp[1]+' C '+(pp[0]+56)+' '+pp[1]+' '+(pt[0]-36)+' '+pt[1]+' '+(pt[0]-13)+' '+pt[1]+'" fill="none" stroke="'+(pp[2]===t[0]?'#00695C':'#990000')+'" stroke-width="2.5" stroke-dasharray="'+(pp[2]===t[0]?'0':'6 4')+'"/>'});
      /* generator: connector block on top, shown edge-on */
      s+='<rect x="860" y="36" width="122" height="350" rx="20" fill="url(#pGen)" stroke="#8b9197"/><rect x="842" y="70" width="26" height="280" rx="6" fill="#3a4148"/>';
      ['A','V'].forEach(function(X){var sk=SOCK[X];s+='<circle cx="'+(sk[0]+19)+'" cy="'+sk[1]+'" r="11" fill="#14181b" stroke="'+(X==='A'?'#3f8fd9':'#f4f5f6')+'" stroke-width="4"/><text x="'+(sk[0]+42)+'" y="'+(sk[1]+6)+'" class="pc">'+X+'</text>'});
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
    function route(X){var sk=SOCK[X],y=X==='A'?111:311,w=W(),d='M'+(sk[0]+19)+' '+sk[1];
      if(!plug[X])return {d:d+' L'+(sk[0]-4)+' '+sk[1],end:'spark'};
      d+=' L'+(sk[0]-44)+' '+sk[1]+' C '+(sk[0]-114)+' '+sk[1]+' 650 '+y+' 588 '+y+' L566 '+y;
      var pt=PORTS[X+'-'],pin=map[X+'-'];d+=' L'+(pt[0]+14)+' '+pt[1]+' L'+pt[0]+' '+pt[1];
      if(!pin)return {d:d,end:'spark'};
      var pp=w.pins[pin];d+=' L'+(pt[0]-13)+' '+pt[1]+' C '+(pt[0]-36)+' '+pt[1]+' '+(pp[0]+56)+' '+pp[1]+' '+(pp[0]+34)+' '+pp[1]+' L'+pp[0]+' '+pp[1];
      d+=' '+w.wires[pin].replace(/^M[\d.]+ [\d.]+/,'');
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
