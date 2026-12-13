/* ===== Generic dual-chamber temporary pacemaker face (PACER.gen) =====
   A functionally faithful teaching illustration, NOT a replica of any manufacturer's device: same
   controls and behaviors (rate, A/V output, A/V sensitivity, mode, pause, emergency async, PACE/SENSE
   lights per chamber), original layout and styling, no brand marks. Presenter clicks only (no drag).
   opt.live: controls that are active on this slide; everything else is dimmed and inert.
   Keys: rate ma ama sens asens mode pause emerg   (opt.live='all' for the practice page)
   Colour coding follows the 5392 tip card: atrial = blue, ventricular = white. */
(function(P){
  var NS='http://www.w3.org/2000/svg';
  function fmt(v){return v>=10?Math.round(v)+'':(+v).toFixed(1)}
  function stepOut(v,d){var s=v<1?.1:(v<5?.5:1);return s*d}
  function knobSVG(id,x,y,r,cap,label){
    return '<g class="gk" data-k="'+id+'" transform="translate('+x+' '+y+')">'+
      '<circle r="'+(r+7)+'" fill="url(#gWell)"/>'+
      '<g class="gkr"><circle r="'+r+'" fill="url(#gKnob)" stroke="#5b6066" stroke-width="1"/>'+
      '<circle r="'+(r*.62)+'" fill="'+cap+'" opacity=".95"/>'+
      '<rect x="-2" y="'+(-r+3)+'" width="4" height="'+(r*.42)+'" rx="2" fill="#fff"/></g>'+
      '<text y="'+(r+20)+'" text-anchor="middle" class="gl">'+label+'</text>'+
      (id==='rate'?'':'<text class="glcd2" data-t="'+id+'" y="'+(r+37)+'" text-anchor="middle"></text>')+
      '<g class="gpm"><g class="gbtn" data-k="'+id+'" data-d="-1" transform="translate(-19 '+(r+(id==='rate'?38:57))+')"><rect x="-16" y="-11" width="32" height="22" rx="4"/><text y="5" text-anchor="middle">−</text></g>'+
      '<g class="gbtn" data-k="'+id+'" data-d="1" transform="translate(19 '+(r+(id==='rate'?38:57))+')"><rect x="-16" y="-11" width="32" height="22" rx="4"/><text y="5" text-anchor="middle">+</text></g></g></g>'}
  function ledSVG(id,x,y,label,color){return '<g transform="translate('+x+' '+y+')"><circle class="gled" data-l="'+id+'" r="6" fill="#2a3036" stroke="#11161a" data-on="'+color+'"/><text x="11" y="4" class="gs">'+label+'</text></g>'}
  P.gen=function(host,drv,opt){opt=opt||{};
    var live=opt.live==='all'?['rate','ma','ama','sens','asens','mode','pause','emerg']:(opt.live||[]);
    var on=function(k){return live.indexOf(k)>=0};
    var el=document.createElement('div');el.className='gcard';
    var s='<svg class="gsvg" viewBox="0 0 300 560" xmlns="'+NS+'" font-family="Source Sans 3,Segoe UI,sans-serif">'+
      '<defs><linearGradient id="gBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6e8ea"/><stop offset=".55" stop-color="#c9cdd1"/><stop offset="1" stop-color="#a7adb3"/></linearGradient>'+
      '<linearGradient id="gFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4148"/><stop offset="1" stop-color="#262c31"/></linearGradient>'+
      '<radialGradient id="gKnob" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f4f5f6"/><stop offset=".6" stop-color="#b9bec3"/><stop offset="1" stop-color="#7d838a"/></radialGradient>'+
      '<radialGradient id="gWell" cx=".5" cy=".5" r=".5"><stop offset=".75" stop-color="#1a1f23"/><stop offset="1" stop-color="#3a4148"/></radialGradient>'+
      '<linearGradient id="gSock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d9399"/><stop offset=".5" stop-color="#e9ebed"/><stop offset="1" stop-color="#8d9399"/></linearGradient></defs>'+
      /* sockets on the top edge */
      '<g class="gsock" transform="translate(88 6)"><rect x="-22" y="0" width="44" height="30" rx="6" fill="url(#gSock)" stroke="#6b7177"/><circle cy="15" r="9" fill="#1b1f22" stroke="#5db4ff" stroke-width="3"/><circle class="gcon" data-c="a" cx="0" cy="15" r="3.2" fill="#3BE03B"/><text y="48" text-anchor="middle" class="gt" fill="#1d5f99">A</text></g>'+
      '<g class="gsock" transform="translate(212 6)"><rect x="-22" y="0" width="44" height="30" rx="6" fill="url(#gSock)" stroke="#6b7177"/><circle cy="15" r="9" fill="#1b1f22" stroke="#f4f5f6" stroke-width="3"/><circle class="gcon" data-c="v" cx="0" cy="15" r="3.2" fill="#3BE03B"/><text y="48" text-anchor="middle" class="gt" fill="#3a4148">V</text></g>'+
      /* housing */
      '<rect x="8" y="30" width="284" height="522" rx="26" fill="url(#gBody)" stroke="#8b9197" stroke-width="1.5"/>'+
      '<rect x="22" y="62" width="256" height="474" rx="16" fill="url(#gFace)"/>'+
      /* upper LCD */
      '<rect x="38" y="76" width="224" height="66" rx="5" fill="#0b120d" stroke="#56606a"/>'+
      '<text x="50" y="96" class="glcd s">MODE</text><text class="glcd b" data-t="mode" x="50" y="126">VVI</text>'+
      '<text x="148" y="96" class="glcd s">RATE</text><text class="glcd b" data-t="rate" x="148" y="126">70</text><text x="192" y="126" class="glcd s">ppm</text>'+
      '<g transform="translate(232 88)"><rect width="20" height="10" rx="2" fill="none" stroke="#7fd28a"/><rect class="gbat" x="2" y="2" width="16" height="6" fill="#7fd28a"/></g>'+
      '<text class="glcd s gpz" data-t="paused" x="228" y="134" text-anchor="middle"></text>'+
      knobSVG('ama',72,184,24,'#3f8fd9','A OUTPUT')+knobSVG('rate',150,212,28,'#9aa1a8','RATE')+knobSVG('ma',228,184,24,'#f4f5f6','V OUTPUT')+
      ledSVG('ap',40,322,'A PACE','#3BE03B')+ledSVG('as',40,342,'A SENSE','#4FA3FF')+ledSVG('vp',196,322,'V PACE','#3BE03B')+ledSVG('vs',196,342,'V SENSE','#4FA3FF')+
      /* lower LCD: sensitivity menu */
      '<rect x="38" y="360" width="174" height="96" rx="5" fill="#0b120d" stroke="#56606a"/>'+
      '<g class="grow" data-r="asens"><rect x="42" y="366" width="166" height="26" rx="3"/><text x="50" y="384" class="glcd s">A SENSITIVITY</text><text class="glcd m" data-t="asens" x="202" y="385" text-anchor="end">0.5 mV</text></g>'+
      '<g class="grow" data-r="sens"><rect x="42" y="394" width="166" height="26" rx="3"/><text x="50" y="412" class="glcd s">V SENSITIVITY</text><text class="glcd m" data-t="sens" x="202" y="413" text-anchor="end">2.0 mV</text></g>'+
      '<g class="grow" data-r="mode"><rect x="42" y="422" width="166" height="26" rx="3"/><text x="50" y="440" class="glcd s">MODE SELECT</text><text class="glcd m" data-t="mode2" x="202" y="441" text-anchor="end">VVI</text></g>'+
      '<g class="gbtn gnav" data-n="1" transform="translate(240 380)"><rect x="-20" y="-16" width="40" height="32" rx="5"/><text y="6" text-anchor="middle">▲</text></g>'+
      '<g class="gbtn gnav" data-n="-1" transform="translate(240 432)"><rect x="-20" y="-16" width="40" height="32" rx="5"/><text y="6" text-anchor="middle">▼</text></g>'+
      '<g class="gbtn gpause" transform="translate(92 492)"><rect x="-50" y="-18" width="100" height="36" rx="6"/><text y="6" text-anchor="middle">PAUSE</text></g>'+
      '<g class="gbtn gemerg" transform="translate(210 492)"><rect x="-56" y="-18" width="112" height="36" rx="6"/><text y="2" text-anchor="middle">EMERGENCY</text><text y="14" text-anchor="middle" class="gs2">ASYNC · HIGH OUTPUT</text></g>'+
      '<text x="150" y="520" text-anchor="middle" class="gs">DUAL-CHAMBER TEMPORARY PACEMAKER</text><text x="150" y="531" text-anchor="middle" class="gs">TEACHING ILLUSTRATION</text>'+
      '</svg><div class="gread"></div>';
    el.innerHTML=s;host.appendChild(el);
    var sv=el.querySelector('svg'),sel=on('sens')?'sens':(on('asens')?'asens':(on('mode')?'mode':null));
    function q(a){return sv.querySelector(a)}
    /* dim what isn't live */
    [['ama','.gk[data-k=ama]'],['rate','.gk[data-k=rate]'],['ma','.gk[data-k=ma]'],['asens','.grow[data-r=asens]'],['sens','.grow[data-r=sens]'],['mode','.grow[data-r=mode]'],['pause','.gpause'],['emerg','.gemerg']]
      .forEach(function(p){var n=q(p[1]);if(!on(p[0]))n.classList.add('gdim')});
    if(!on('sens')&&!on('asens')&&!on('mode'))sv.querySelectorAll('.gnav').forEach(function(n){n.classList.add('gdim')});
    function idx(arr,v){var b=0;for(var i=0;i<arr.length;i++)if(Math.abs(arr[i]-v)<Math.abs(arr[b]-v))b=i;return b}
    function paint(){var c=drv.c;
      q('[data-t=mode]').textContent=c.mode;q('[data-t=mode2]').textContent=c.mode;q('[data-t=rate]').textContent=c.rate;
      q('[data-t=ama]').textContent=fmt(c.ama)+' mA';q('[data-t=ma]').textContent=fmt(c.ma)+' mA';
      q('[data-t=asens]').textContent=fmt(c.asens)+' mV';q('[data-t=sens]').textContent=fmt(c.sens)+' mV';
      q('[data-t=paused]').textContent=c.paused?'PAUSED':'';
      q('.gbat').setAttribute('width',c.batt==='ok'?16:(c.batt==='low'?4:1));
      [['rate',30,200],['ama',0,20],['ma',0,25]].forEach(function(p){var v=c[p[0]],a=-150+300*(v-p[1])/(p[2]-p[1]);
        q('.gk[data-k='+p[0]+'] .gkr').setAttribute('transform','rotate('+a+')')});
      sv.querySelectorAll('.grow').forEach(function(r){r.classList.toggle('gsel',r.getAttribute('data-r')===sel)});
      q('.gcon[data-c=a]').setAttribute('fill',drv.aOk()?'#3BE03B':'#FF5A5A');q('.gcon[data-c=v]').setAttribute('fill',drv.vOk()?'#3BE03B':'#FF5A5A');
      var m=[];if(opt.read){var f=P.MODES[c.mode];
        if(f.pV&&(on('ma')||opt.read==='all'))m.push(drv.capV()?'<span class="ok">V capture</span>':'<span class="bad">No V capture</span>');
        if(f.sV&&(on('sens')||opt.read==='all'))m.push(drv.senseV()?'<span class="ok">V sensing</span>':'<span class="bad">V not sensing</span>');
        if(f.pA&&(on('ama')||opt.read==='all'))m.push(drv.capA()?'<span class="ok">A capture</span>':'<span class="bad">No A capture</span>');
        if(!drv.vOk()&&f.pV)m.push('<span class="bad">V not connected</span>');}
      el.querySelector('.gread').innerHTML=m.join(' · ');}
    function act(fn){return function(e){e.stopPropagation();e.preventDefault();fn(this);paint();drv.emit('tick')}}
    sv.querySelectorAll('.gbtn[data-k]').forEach(function(b){var k=b.getAttribute('data-k');if(!on(k))return;
      b.addEventListener('click',act(function(n){var c=drv.c,d=+n.getAttribute('data-d');
        if(k==='rate')drv.set('rate',P.clamp(c.rate+5*d,30,200));
        else{var mx=k==='ma'?25:20;c[k]=P.clamp(Math.round((c[k]+stepOut(c[k],d))*10)/10,0,mx)}}))});
    sv.querySelectorAll('.grow').forEach(function(r){var k=r.getAttribute('data-r');if(!on(k))return;r.addEventListener('click',act(function(){sel=k}))});
    sv.querySelectorAll('.gnav').forEach(function(b){b.addEventListener('click',act(function(n){if(!sel)return;var d=+n.getAttribute('data-n'),c=drv.c;
      if(sel==='mode'){var L=P.MODE_LIST,i=L.indexOf(c.mode);drv.set('mode',L[(i-d+L.length)%L.length])}
      else{var arr=sel==='sens'?P.V_SENS:P.A_SENS,i2=idx(arr,c[sel]);c[sel]=arr[P.clamp(i2-d,0,arr.length-1)]}}))}); /* ▲ = higher number = LESS sensitive (matches policy wording) */
    if(on('pause'))q('.gpause').addEventListener('click',act(function(){drv.pause(opt.pauseMs||4000)}));
    if(on('emerg'))q('.gemerg').addEventListener('click',act(function(){drv.emergency()}));
    function blink(k){var l=q('.gled[data-l='+k+']');l.setAttribute('fill',l.getAttribute('data-on'));clearTimeout(l._t);l._t=setTimeout(function(){l.setAttribute('fill','#2a3036')},130)}
    ['ap','as','vp','vs'].forEach(function(k){drv.on(k,function(){blink(k)})});
    var fr=0;drv.on('tick',function(){if(++fr%10===0)paint()});paint();
    return {el:el,paint:paint,destroy:function(){el.remove()}};
  };
})(PACER);
