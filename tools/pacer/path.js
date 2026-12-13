/* ===== Pacing pathway: wire anatomy + connection builder + current path (PACER.path) =====
   Original teaching illustration (generic cables and terminals, no brand marks).
   Click a wire pin, then a terminal, to connect it (click-to-assign, never drag). Click a plug to seat it.
   Connection state feeds the driver (conn / reversed polarity), so the strip and generator respond.
   Each time the generator fires, a pulse travels the real path (slowed for teaching): it stops at a
   break, reaches the wrong chamber if the wires are crossed, and flashes the myocardium on capture.
   opt: wire 'tv'|'epi', toggle (show TV/Epi buttons), empty (start disconnected), ctl (V output stepper),
        lock (no edits; presenter view only) */
(function(P){
  var TV={pins:{d:[352,30,'V','distal'],p:[352,58,'V','proximal']},
    wires:{d:'M352 30 L318 40 C 250 30 165 -6 128 10 L128 150 C 126 190 130 215 150 235 C 175 262 205 300 218 346',
           p:'M352 58 L318 44 C 250 34 168 0 132 14 L132 150 C 130 188 134 212 152 230 C 172 252 192 282 204 318'}};
  var EPI={pins:{a1:[352,92,'A','A wire 1'],a2:[352,120,'A','A wire 2'],v1:[352,300,'V','V wire 1'],v2:[352,328,'V','V wire 2']},
    wires:{a1:'M352 92 L300 92 C 240 92 150 150 104 186',a2:'M352 120 L300 120 C 240 122 160 172 110 214',
           v1:'M352 300 L300 300 C 260 300 230 318 206 334',v2:'M352 328 L300 328 C 270 328 245 322 228 314'}};
  var PORTS={'A-':[446,92],'A+':[446,128],'V-':[446,292],'V+':[446,328]};
  var SOCK={A:[800,110],V:[800,310]};
  function heart(){return '<g class="pa">'+
    '<path d="M112 8 L112 158 L146 162 L146 8" fill="#DCE3EE" stroke="#9fb0c8"/><text x="160" y="40" class="pl">R internal jugular</text><text x="160" y="120" class="pl">SVC</text>'+
    '<path class="hrt" d="M120 150 C 80 160 70 230 95 275 C 120 320 180 360 230 372 C 290 345 335 290 330 220 C 326 165 290 140 250 145 C 215 120 160 125 120 150 Z" fill="#EBC9C9" stroke="#990000" stroke-width="2"/>'+
    '<path d="M120 150 C 80 160 72 230 96 272 C 118 268 150 255 160 230 C 168 200 160 165 120 150 Z" fill="#F3D6D6" stroke="#b55" stroke-width="1"/>'+
    '<path d="M160 230 C 150 255 118 268 96 272 C 120 320 180 360 230 372 C 250 330 262 290 258 250 C 240 220 200 210 160 230 Z" fill="#F7E4E4" stroke="#b55" stroke-width="1"/>'+
    '<text x="108" y="210" class="pc">RA</text><text x="196" y="300" class="pc">RV</text><text x="282" y="232" class="pc">LV</text>'+
    '<path d="M150 232 l12 8 M156 226 l12 8" stroke="#b55" stroke-width="2"/><text x="64" y="300" class="pl">tricuspid</text></g>'}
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
    function draw(){var w=W(),r=eval_(),s='<svg class="psvg pth" viewBox="0 0 960 400" font-family="Source Sans 3,Segoe UI,sans-serif">';
      s+='<defs><clipPath id="pClip"><path d="M120 150 C 80 160 70 230 95 275 C 120 320 180 360 230 372 C 290 345 335 290 330 220 C 326 165 290 140 250 145 C 215 120 160 125 120 150 Z"/></clipPath></defs>';
      s+=heart();
      if(wire==='epi')s+='<line x1="300" y1="20" x2="300" y2="380" stroke="#DDBC68" stroke-width="2" stroke-dasharray="5 5"/><text x="296" y="392" text-anchor="end" class="pl" fill="#9A7B00">skin</text>';
      /* wires */
      Object.keys(w.wires).forEach(function(k){var ch=w.pins[k][2];s+='<path d="'+w.wires[k]+'" fill="none" stroke="'+(ch==='A'?'#3f7fc0':'#333')+'" stroke-width="'+(wire==='tv'?3.2:2.4)+'"/>'});
      if(wire==='tv')s+='<circle cx="218" cy="346" r="5" fill="#222"/><circle cx="204" cy="318" r="4" fill="#555"/><text x="228" y="360" class="pl">distal tip (RV apex)</text><text x="150" y="330" class="pl" text-anchor="end">proximal ring</text>';
      else s+='<text x="60" y="160" class="pl">A wires on RA</text><text x="236" y="352" class="pl">V wires on RV</text>';
      /* pins */
      Object.keys(w.pins).forEach(function(k){var p=w.pins[k],used=Object.keys(map).some(function(q){return map[q]===k});
        s+='<g class="ppin'+(selPin===k?' sel':'')+(used?' used':'')+'" data-p="'+k+'"><rect x="'+(p[0]-4)+'" y="'+(p[1]-7)+'" width="26" height="14" rx="3" fill="'+(p[2]==='A'?'#cfe2f5':'#efe6a8')+'" stroke="#555"/>'+
          '<rect x="'+(p[0]+22)+'" y="'+(p[1]-3)+'" width="12" height="6" fill="#b8bcc0" stroke="#777"/><text x="'+(p[0]+9)+'" y="'+(p[1]-11)+'" text-anchor="middle" class="pp">'+p[3]+'</text></g>'});
      /* terminal blocks + cables + plugs */
      ['A','V'].forEach(function(X){var y=X==='A'?110:310,col=X==='A'?'#3f8fd9':'#d9c100',dim=(wire==='tv'&&X==='A')?' pdim':'';
        s+='<g class="pblk'+dim+'"><rect x="432" y="'+(y-40)+'" width="78" height="80" rx="8" fill="#e9ebed" stroke="#8b9197"/><rect x="432" y="'+(y-40)+'" width="78" height="8" rx="4" fill="'+col+'"/>'+
          '<text x="471" y="'+(y+52)+'" text-anchor="middle" class="pl">'+X+' cable</text>';
        ['-','+'].forEach(function(sg){var pt=PORTS[X+sg],occ=map[X+sg];
          s+='<g class="pport'+(selPin?' armed':'')+'" data-t="'+X+sg+'"><circle cx="'+pt[0]+'" cy="'+pt[1]+'" r="11" fill="#fff" stroke="'+(sg==='-'?'#111':'#c0392b')+'" stroke-width="3"/>'+
            '<text x="'+(pt[0]+24)+'" y="'+(pt[1]+5)+'" class="psg">'+(sg==='-'?'−':'+')+'</text></g>';
          if(occ){var pp=w.pins[occ];s+='<path class="plink" d="M'+(pp[0]+34)+' '+pp[1]+' C '+(pp[0]+60)+' '+pp[1]+' '+(pt[0]-40)+' '+pt[1]+' '+(pt[0]-11)+' '+pt[1]+'" fill="none" stroke="'+(pp[2]===X?'#00695C':'#990000')+'" stroke-width="2.5"/>'}});
        var sk=SOCK[X],px=plug[X]?sk[0]-26:700;
        s+='<path d="M510 '+y+' C 600 '+y+' '+(px-60)+' '+sk[1]+' '+px+' '+sk[1]+'" fill="none" stroke="'+col+'" stroke-width="6" stroke-linecap="round" opacity=".85"/>'+
          '<g class="pplug" data-g="'+X+'"><rect x="'+(px-4)+'" y="'+(sk[1]-11)+'" width="30" height="22" rx="4" fill="#cfd3d7" stroke="#6b7177"/><rect x="'+(px+22)+'" y="'+(sk[1]-5)+'" width="8" height="10" fill="#9aa0a6"/></g></g>'});
      /* generator top edge */
      s+='<rect x="800" y="40" width="130" height="330" rx="18" fill="#cfd3d7" stroke="#8b9197"/><text x="865" y="214" text-anchor="middle" class="pl" transform="rotate(90 865 214)">generator · top edge</text>';
      ['A','V'].forEach(function(X){var sk=SOCK[X];s+='<circle cx="'+(sk[0]+4)+'" cy="'+sk[1]+'" r="14" fill="#1b1f22" stroke="'+(X==='A'?'#5db4ff':'#F2D600')+'" stroke-width="4"/><text x="'+(sk[0]+30)+'" y="'+(sk[1]+6)+'" class="pc">'+X+'</text>'});
      s+='<g class="pfx"></g></svg>';
      el.querySelector('.psvgw').innerHTML=s;G=el.querySelector('.pfx');
      el.querySelectorAll('.ptog button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-w')===wire)});
      status(r);bind()}
    function line(X,r){var t=r[X],gen=plug[X];
      if(wire==='tv'&&X==='A')return '';
      if(!gen&&t.st==='open')return '<div class="ps bad"><b>'+X+':</b> cable not plugged in, wires not connected</div>';
      if(!gen)return '<div class="ps bad"><b>'+X+':</b> cable not plugged into the generator. No output reaches the patient.</div>';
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
    /* ---- current path animation ---- */
    var NSV='http://www.w3.org/2000/svg';
    function route(X){var sk=SOCK[X],y=X==='A'?110:310,w=W(),d='M'+(sk[0]+4)+' '+sk[1];
      if(!plug[X])return {d:d+' L'+(sk[0]-8)+' '+sk[1],end:'spark'};
      d+=' L'+(sk[0]-26)+' '+sk[1]+' C '+(sk[0]-86)+' '+sk[1]+' 600 '+y+' 510 '+y;
      var pt=PORTS[X+'-'],pin=map[X+'-'];d+=' L'+(pt[0]+12)+' '+pt[1];
      if(!pin)return {d:d,end:'spark'};
      var pp=w.pins[pin];d+=' C '+(pt[0]-40)+' '+pt[1]+' '+(pp[0]+60)+' '+pp[1]+' '+(pp[0]+34)+' '+pp[1]+' L'+pp[0]+' '+pp[1];
      d+=' '+w.wires[pin].replace(/^M[\d.]+ [\d.]+/,'');
      var rr=eval_()[X];return {d:d,end:rr.st==='ok'?'tip':(rr.st==='cross'?'wrong':'spark'),ch:pp[2]}}
    function fire(X,back){if(!G||!el.isConnected)return;var r=route(X),pa=document.createElementNS(NSV,'path');pa.setAttribute('d',r.d);pa.setAttribute('fill','none');
      pa.setAttribute('stroke','none');G.appendChild(pa);var L=pa.getTotalLength(),dot=document.createElementNS(NSV,'circle');
      dot.setAttribute('r',back?5:7);dot.setAttribute('fill',back?'#4FA3FF':(X==='A'?'#5db4ff':'#F2C200'));dot.setAttribute('stroke','#fff');dot.setAttribute('stroke-width','2');G.appendChild(dot);
      var t0=performance.now(),dur=back?320:Math.max(240,Math.min(460,L*.9));
      (function anim(now){var u=Math.min(1,(now-t0)/dur);var q=pa.getPointAtLength(back?L*(1-u):L*u);dot.setAttribute('cx',q.x);dot.setAttribute('cy',q.y);
        if(u<1)return requestAnimationFrame(anim);dot.remove();pa.remove();if(!back)hit(q,r,X)})(t0)}
    function hit(q,r,X){if(!G||!el.isConnected)return;var cap=X==='V'?drv.capV():drv.capA();
      if(r.end==='tip'&&cap){var c=document.createElementNS(NSV,'circle');c.setAttribute('cx',q.x);c.setAttribute('cy',q.y);c.setAttribute('fill','#990000');
        c.setAttribute('clip-path','url(#pClip)');G.appendChild(c);var t0=performance.now();
        (function a(now){var u=Math.min(1,(now-t0)/520);c.setAttribute('r',20+190*u);c.setAttribute('opacity',.45*(1-u));if(u<1)requestAnimationFrame(a);else c.remove()})(t0)}
      else{var z=document.createElementNS(NSV,'text');z.setAttribute('x',q.x+8);z.setAttribute('y',q.y-8);z.setAttribute('class','pzap');
        z.textContent=r.end==='tip'?'no capture':(r.end==='wrong'?'wrong chamber':'✕ open');G.appendChild(z);setTimeout(function(){z.remove()},520)}}
    drv.on('vf',function(){fire('V')});drv.on('af',function(){if(wire==='epi')fire('A')});
    drv.on('vs',function(){if(drv.vOk())fire('V',true)});
    preset();draw();
    return {el:el,destroy:function(){G=null;el.remove()},set:function(w){wire=w;preset();draw()}};
  };
})(PACER);
