/* ===== Device face on Scott's supplied drawing (PACER.genImg) =====
   Art: Scott's ChatGPT-generated temporary pacemaker drawing (tools/pacer/device.webp, 618×1344).
   This file only adds transparent click targets and live display overlays; it draws no device art.
   Behaviour mirrors the generic face: knobs open a ▲▼ stepper (click, never drag); ▲▼ keys move
   through the lower-screen rows and the lower dial changes the selected value; lock, pause,
   emergency async (DOO) and power work. opt.live / opt.read as in PACER.gen. */
(function(P){
  var IMG='__DEVICE_URI__',W=618,H=1344,LCD='rgb(211,223,208)',INK='#1f2a24';
  var K={rate:[485,390],ama:[485,505],ma:[485,615],menu:[485,958]};
  var B={lock:[440,672,90,40],enter:[440,740,90,40],up:[440,803,90,40],down:[440,860,90,40],pause:[440,1030,90,40],emerg:[213,150,118,40],power:[440,150,90,40]};
  var LED={ap:[133,232],as:[209,232],vp:[301,232],vs:[377,232]};
  function fmt(v){return v>=10?(+v).toFixed(1):(+v).toFixed(1)}
  function stepOut(v,d){var s=v<1?.1:(v<5?.5:1);return s*d}
  P.genImg=function(host,drv,opt){opt=opt||{};
    var live=opt.live==='all'?['rate','ma','ama','sens','asens','mode','pause','emerg','lock','power']:(opt.live||[]);
    var on=function(k){return live.indexOf(k)>=0},menuLive=on('sens')||on('asens')||on('mode');
    var rows=[['asens','A Sensitivity'],['sens','V Sensitivity'],['mode','Mode Selection']].filter(function(r){return opt.live==='all'||on(r[0])||menuLive});
    var sel=rows.length?Math.max(0,rows.findIndex(function(r){return on(r[0])})):0,locked=false,step=null,stepT=0;
    var el=document.createElement('div');el.className='gcard gimg';
    var s='<svg class="gsvg" viewBox="0 0 '+W+' '+H+'" font-family="Source Sans 3,Segoe UI,sans-serif"><image href="'+IMG+'" x="0" y="0" width="'+W+'" height="'+H+'"/>';
    /* live display overlays (upper screen) */
    s+='<g class="gi-up"><rect x="256" y="372" width="96" height="64" fill="'+LCD+'"/><text class="gi-big" data-t="rate" x="345" y="428" text-anchor="end"></text>'+
      '<rect x="204" y="480" width="148" height="66" fill="'+LCD+'"/><text class="gi-big" data-t="ama" x="345" y="538" text-anchor="end"></text>'+
      '<rect x="204" y="590" width="148" height="66" fill="'+LCD+'"/><text class="gi-big" data-t="ma" x="345" y="648" text-anchor="end"></text>'+
      '<rect x="116" y="661" width="64" height="18" fill="'+LCD+'"/><text class="gi-sm" data-t="mode" x="121" y="676"></text>'+
      '<rect class="gi-lockcover" x="356" y="658" width="26" height="22" fill="'+LCD+'"/>'+
      '<text class="gi-sm gi-pz" x="256" y="356" text-anchor="middle"></text>'+
      /* live battery icon over the drawing's icon: 4 bars ok, 1 bar flashing when low, empty flashing when depleted */
      '<g class="gi-batt"><rect x="225" y="661.5" width="46" height="20" fill="'+LCD+'"/>'+
      '<rect class="gi-bo" x="229" y="663" width="33" height="14" rx="2.5" fill="none" stroke="#1f2a24" stroke-width="2.2"/><rect x="262" y="667" width="3.5" height="6" rx="1" fill="#1f2a24"/>'+
      [0,1,2,3].map(function(i){return '<rect class="gi-bb" data-i="'+i+'" x="'+(232.5+i*7)+'" y="666" width="5.5" height="8" fill="#1f2a24"/>'}).join('')+'</g></g>';
    s+='<rect class="gi-off" x="108" y="287" width="297" height="393" fill="#4d5a55" opacity="0"/>';
    /* lower screen: parameter menu */
    s+='<g class="gi-lo"><rect x="112" y="731" width="290" height="343" fill="'+LCD+'" stroke="#9aa79c"/>'+
      rows.map(function(r,i){return '<g class="gi-row" data-i="'+i+'"><rect x="120" y="'+(744+i*58)+'" width="274" height="48" rx="3"/>'+
        '<text class="gi-rl" x="132" y="'+(775+i*58)+'">'+r[1]+'</text><text class="gi-rv" data-v="'+r[0]+'" x="384" y="'+(775+i*58)+'" text-anchor="end"></text></g>'}).join('')+
      '<text class="gi-hint" x="257" y="1056" text-anchor="middle">▲▼ choose a row · turn the lower dial to change it</text></g>';
    /* LEDs */
    Object.keys(LED).forEach(function(k){s+='<circle class="gi-led" data-l="'+k+'" cx="'+LED[k][0]+'" cy="'+LED[k][1]+'" r="10" fill="'+(k[1]==='p'?'#3BE03B':'#4FA3FF')+'" opacity="0"/>'});
    /* click targets */
    Object.keys(K).forEach(function(k){var lk=k==='menu'?menuLive:on(k);s+='<circle class="gi-hit'+(lk?'':' gi-dim')+'" data-k="'+k+'" cx="'+K[k][0]+'" cy="'+K[k][1]+'" r="46"/>'});
    Object.keys(B).forEach(function(k){var lk=(k==='up'||k==='down'||k==='enter')?menuLive:on(k),b=B[k];
      s+='<rect class="gi-hit'+(lk?'':' gi-dim')+'" data-b="'+k+'" x="'+b[0]+'" y="'+b[1]+'" width="'+b[2]+'" height="'+b[3]+'" rx="8"/>'});
    s+='<g class="gi-step" style="display:none"><rect x="300" y="0" width="120" height="150" rx="14" fill="#1d2226" stroke="#7fe28a" stroke-width="2"/>'+
      '<g class="gi-sb" data-d="1"><rect x="312" y="10" width="96" height="44" rx="8" fill="#3a4148"/><text x="360" y="42" text-anchor="middle">▲</text></g>'+
      '<text class="gi-sv" x="360" y="86" text-anchor="middle"></text>'+
      '<g class="gi-sb" data-d="-1"><rect x="312" y="96" width="96" height="44" rx="8" fill="#3a4148"/><text x="360" y="128" text-anchor="middle">▼</text></g></g>';
    s+='</svg><div class="gread"></div>';
    el.innerHTML=s;host.appendChild(el);
    var sv=el.querySelector('svg');function q(a){return sv.querySelector(a)}
    function rowVal(k){var c=drv.c;return k==='mode'?c.mode:fmt(c[k])+' mV'}
    function paint(){var c=drv.c,off=!!c.off;
      q('[data-t=rate]').textContent=off?'':c.rate;q('[data-t=ama]').textContent=off?'':fmt(c.ama);q('[data-t=ma]').textContent=off?'':fmt(c.ma);
      q('[data-t=mode]').textContent=off?'':c.mode;q('.gi-lockcover').style.display=locked&&!off?'none':'';
      q('.gi-pz').textContent=c.paused?'PAUSED':'';var nb=c.batt==='low'?1:c.batt==='depleted'?0:4;sv.querySelectorAll('.gi-bb').forEach(function(b,i){b.style.display=i<nb?'':'none'});q('.gi-batt').classList.toggle('gi-blink',!off&&nb<4);q('.gi-batt').style.display=off?'none':'';q('.gi-off').setAttribute('opacity',off?.85:0);
      q('.gi-lo').style.display=off?'none':'';
      sv.querySelectorAll('.gi-row').forEach(function(g){var i=+g.getAttribute('data-i');g.classList.toggle('sel',i===sel);g.querySelector('.gi-rv').textContent=rowVal(rows[i][0])});
      if(step)q('.gi-sv').textContent=step==='menu'?(rows[sel]?rowVal(rows[sel][0]):''):(step==='rate'?c.rate:fmt(c[step])+' mA');
      var m=[];if(opt.read){var f=P.MODES[c.mode];
        if(f.pV&&(on('ma')||opt.read==='all'))m.push(drv.capV()?'<span class="ok">V capture</span>':'<span class="bad">No V capture</span>');
        if(f.sV&&(on('sens')||opt.read==='all'))m.push(drv.senseV()?'<span class="ok">V sensing</span>':'<span class="bad">V not sensing</span>');
        if(f.pA&&(on('ama')||opt.read==='all'))m.push(drv.capA()?'<span class="ok">A capture</span>':'<span class="bad">No A capture</span>');
        if(!drv.vOk()&&f.pV)m.push('<span class="bad">V not connected</span>');}
      if(locked)m.unshift('<span class="bad">Locked: press the lock key</span>');
      el.querySelector('.gread').innerHTML=m.join(' · ')}
    function openStep(k){step=k;stepT=Date.now();var g=q('.gi-step'),y=K[k][1]-75;g.setAttribute('transform','translate(-10 '+y+')');g.style.display='';paint()}
    function closeStep(){step=null;q('.gi-step').style.display='none'}
    function change(k,d){var c=drv.c;
      if(k==='rate')drv.set('rate',P.clamp(c.rate+5*d,30,200));
      else if(k==='ama'||k==='ma'){var mx=k==='ma'?25:20;c[k]=P.clamp(Math.round((c[k]+stepOut(c[k],d))*10)/10,0,mx)}
      else if(k==='menu'){var r=rows[sel];if(!r)return;
        if(r[0]==='mode'){var L=P.MODE_LIST,i=L.indexOf(c.mode);drv.set('mode',L[(i-d+L.length)%L.length])}
        else{var arr=r[0]==='sens'?P.V_SENS:P.A_SENS,b=0;for(var j=0;j<arr.length;j++)if(Math.abs(arr[j]-c[r[0]])<Math.abs(arr[b]-c[r[0]]))b=j;c[r[0]]=arr[P.clamp(b-d,0,arr.length-1)]}}}
    function guard(){if(drv.c.off)return false;if(locked){paint();return false}return true}
    sv.querySelectorAll('.gi-hit[data-k]').forEach(function(n){if(n.classList.contains('gi-dim'))return;n.addEventListener('click',function(e){e.stopPropagation();
      if(!guard())return;var k=n.getAttribute('data-k');step===k?closeStep():openStep(k)})});
    sv.querySelectorAll('.gi-sb').forEach(function(n){n.addEventListener('click',function(e){e.stopPropagation();if(!step||!guard())return;change(step,+n.getAttribute('data-d'));stepT=Date.now();paint();drv.emit('tick')})});
    sv.querySelectorAll('.gi-hit[data-b]').forEach(function(n){if(n.classList.contains('gi-dim'))return;n.addEventListener('click',function(e){e.stopPropagation();var b=n.getAttribute('data-b'),c=drv.c;
      if(b==='power'){c.off=!c.off;if(!c.off)drv.resetTimers();closeStep()}
      else if(b==='lock'){if(!c.off)locked=!locked;closeStep()}
      else if(b==='emerg'){if(!c.off){locked=false;drv.emergency()}}
      else if(b==='pause'){if(!c.off)drv.pause(opt.pauseMs||4000)}
      else if((b==='up'||b==='down')&&guard()){sel=P.clamp(sel+(b==='up'?-1:1),0,Math.max(0,rows.length-1))}
      paint();drv.emit('tick')})});
    el.addEventListener('click',function(){closeStep()});
    function blink(k){var l=q('.gi-led[data-l='+k+']');l.setAttribute('opacity',.95);clearTimeout(l._t);l._t=setTimeout(function(){l.setAttribute('opacity',0)},130)}
    /* PACE lights follow the generator firing (af/vf), so a loose connection still flashes PACE with no spike on the monitor */
    drv.on('af',function(){if(!drv.c.off&&drv.c.batt!=='depleted')blink('ap')});drv.on('vf',function(){if(!drv.c.off&&drv.c.batt!=='depleted')blink('vp')});
    ['as','vs'].forEach(function(k){drv.on(k,function(){if(!drv.c.off)blink(k)})});
    var fr=0;drv.on('tick',function(){if(++fr%10===0){paint();if(step&&Date.now()-stepT>6000)closeStep()}});paint();
    return {el:el,paint:paint,destroy:function(){el.remove()}};
  };
})(PACER);
