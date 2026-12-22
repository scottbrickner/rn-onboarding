  /* ===== ZOLL R + X primer controller (forked from the temp pacer primer's). Replaces the shell's max/build/apply;
     go/next/back/menu/keys unchanged. Adds slide types scenario (monitor + race lanes), debrief (splits, prompts,
     checklist, teaching points), device (live R/X overlays) and pads. ?len=full adds slides marked "full";
     slides marked "core" show only in the 45-minute run. ===== */
  var LEN=(new URLSearchParams(location.search).get('len')==='full')?'full':'core';
  S=S.filter(function(s){return LEN==='full'?!s.core:!s.full});
  var stage=$('.stage'),pstrip=$('.pstrip'),VIZ=null,MON=null,CUR=null;
  var SECS=[];S.forEach(function(s){if(s.sec&&SECS.indexOf(s.sec)<0)SECS.push(s.sec)});
  function max(s){
    if(s.t==='title'||s.t==='score'||s.t==='tally'||s.t==='scenario'||s.t==='device')return 0;
    if(s.t==='prompt')return s.z?1:0;
    if(s.hold)return 0;
    if(s.t==='poll'||s.t==='trivia')return 1;
    if(s.t==='debrief')return 2;
    if(s.t==='list'||s.t==='pads')return s.rows.length+(s.z?1:0);
    return 0;
  }
  window.DECKAPI={get:function(){return {i:i,st:st,s:S[i]}}};
  function label(s){return s.m||(s.q||s.h||'').replace(/<[^>]+>/g,'')}
  function furniture(s){
    var k=SECS.indexOf(s.sec);
    $('.rail .eb').textContent=s.sec||'';
    $('.rail .ix').textContent=k<0?'':('0'+k).slice(-2);
    var tp=$('.tpill');tp.textContent=LEN==='full'?'60 MIN':'45 MIN';
  }
  /* Through-line strip: the patient stays on screen from admit to transport. */
  function strip(key){
    var p=key&&D.pts&&D.pts[key];
    stage.classList.toggle('haspt',!!p);
    if(!p){pstrip.innerHTML='';return}
    var c=function(l,v,cls){return '<div class="sc '+(cls||'')+'"><small>'+l+'</small><b>'+v+'</b></div>'};
    pstrip.innerHTML='<div class="sid"><b>'+(D.who||'Patient')+'</b><span>'+(D.whoSub||'mock patient')+'</span></div>'+
      c('Time',p.t,'tm')+c('Rhythm',p.rh,'wide')+c('HR',p.hr)+c('BP',p.bp)+(p.st?c('Status',p.st,'st'):'');
  }
  function killViz(){if(VIZ&&VIZ.destroy)VIZ.destroy();VIZ=null;if(MON)MON.destroy();MON=null}

  /* ---------- race state (shared by a scenario slide and its debrief) ---------- */
  var RACE={},FAC=null;
  function fmt(x){return Math.floor(x/60)+':'+('0'+Math.floor(x%60)).slice(-2)}
  function race(id){var sc=D.sc[id];if(!RACE[id])RACE[id]={R:sc.ms.map(function(){return null}),X:sc.ms.map(function(){return null}),run:false,t0:0,acc:0,step:0,tk:{R:sc.ck.map(function(){return false}),X:sc.ck.map(function(){return false})},shown:false,all:false};return RACE[id]}
  function now(r){return r.acc+(r.run?(performance.now()-r.t0)/1000:0)}
  function lastT(a){var t=a.filter(function(v){return v!==null});return t.length?Math.max.apply(null,t):null}
  function mark(r,k,m){if(m===undefined)m=r[k].indexOf(null);if(m<0)return;r[k][m]=r[k][m]===null?now(r):null;paintLanes()}
  function undo(r,k){var m=-1,b=-1;r[k].forEach(function(v,j){if(v!==null&&v>=b){b=v;m=j}});if(m>=0){r[k][m]=null;paintLanes()}}
  function paintLanes(){
    var s=CUR,box=card.querySelector('.zlanes');if(!box)return;var r=race(s.sc),sc=D.sc[s.sc];
    box.innerHTML=['R','X'].map(function(k){var nx=r[k].indexOf(null);
      return '<div class="zlane'+(nx<0?' done':'')+'"><div class="zid">'+k+'</div><div><b>Team '+k+'</b><small>'+(k==='R'?'R Series · crash cart':'X Series · transport')+'</small><div class="zms">'+
      sc.ms.map(function(m,j){var v=r[k][j],ph=v!==null&&r.ph&&r.ph[k][j];return '<button type="button" class="zchip'+(v!==null?' done':j===nx?' nx':'')+(ph?' ph':'')+'" data-k="'+k+'" data-m="'+j+'">'+m+(v!==null?'<i>'+fmt(v)+'</i>':'')+'</button>'}).join('')+
      (ZT&&ZT.on()&&ZT.has(s.sc)?'<small class="zpg">📱 '+((r.pg||{})[k]||0)+' / '+ZT.items(s.sc).length+' '+ZT.mode(s.sc)+'</small>':'')+
      '</div></div><div class="zt">'+(lastT(r[k])===null?'—':fmt(lastT(r[k])))+'</div></div>'}).join('');
  }
  function setPt(key){
    strip(key);var p=D.pts[key];if(!p||!card.querySelector('.zmon'))return;
    card.querySelector('.zrh').textContent=p.rh;
    var v=card.querySelectorAll('.zvit b');v[0].textContent=p.hr;v[1].textContent=p.bp;v[2].textContent=p.sp||'—';
    if(MON)MON.set(p.r,typeof p.hr==='number'?p.hr:0);
    facPaint();
  }
  function curStep(){var s=CUR;if(!s||!s.sc)return null;var sc=D.sc[s.sc];return sc.steps?sc.steps[race(s.sc).step]:null}
  function nextCue(){var s=CUR;if(!s||s.t!=='scenario')return;var sc=D.sc[s.sc],r=race(s.sc);if(sc.steps&&r.step<sc.steps.length-1){r.step++;setPt(sc.steps[r.step])}}
  /* Facilitator overlay (F): the simulator cue now and next. Hidden unless asked for. */
  function facPaint(){
    if(!FAC)return;var s=CUR;
    if(!s||!s.sc||!D.sc[s.sc].steps){FAC.innerHTML='<b>Facilitator</b><p>No simulator cue on this slide.</p>'+(ZT?'<p class="fk">'+ZT.line()+'</p>':'')+'<p class="fk">G clock · R / X milestone (Shift undoes) · N next cue · V checklist · W all actions · T team phones · F hide</p>';return}
    var sc=D.sc[s.sc],r=race(s.sc),p=D.pts[sc.steps[r.step]],n=sc.steps[r.step+1];
    FAC.innerHTML='<b>Facilitator · '+(s.m||s.sc)+'</b><div class="fc">'+(p&&p.cue||'')+'</div><small>Next cue (N)</small><div class="fn2">'+(n?D.pts[n].cue:'— end of scenario')+'</div>'+(ZT?'<p class="fk">'+ZT.line()+'</p>':'')+'<p class="fk">G clock · R / X milestone (Shift undoes) · N next cue · Z reset · K tasks/locks · T team phones · F hide</p>';
  }
  function facToggle(){if(!FAC){FAC=document.createElement('div');FAC.className='zfac';stage.appendChild(FAC)}FAC.classList.toggle('on');facPaint()}
  /* ---------- debrief ---------- */
  function preMiss(key,cb){
    var x=ALL.filter(function(z){return z.k===key})[0];
    if(!x||!window.CWLIVE||!CWLIVE.counts||!CWLIVE.hasRoom())return cb(null);
    CWLIVE.counts(D.id+':'+key).then(function(r){var n=x.o.length,t=0,c=0;if(r&&r.counts)Object.keys(r.counts).forEach(function(ch){var v=r.counts[ch];t+=v;if((+ch)%n===x.a)c+=v});cb(t?(t-c)+' of '+t+' missed':null)},function(){cb(null)});
  }
  function paintDebrief(){
    var s=CUR,sc=D.sc[s.sc],r=race(s.sc);
    var all=r.R.concat(r.X).filter(function(v){return v!==null}),mx=Math.max.apply(null,[30].concat(all)),best=null;
    card.querySelector('.zspl').innerHTML=sc.ms.map(function(m,j){var a=r.R[j],b=r.X[j],gap=(a!==null&&b!==null)?Math.round(b-a):null;
      if(gap!==null&&(!best||Math.abs(gap)>Math.abs(best.g)))best={m:m,g:gap};
      return '<div class="zsp"><span class="nm">'+m+'</span><i class="br" style="width:'+(a===null?0:Math.max(2,a/mx*100))+'%"></i><span class="tv">R '+(a===null?'—':fmt(a))+'</span><i class="br x" style="width:'+(b===null?0:Math.max(2,b/mx*100))+'%"></i><span class="tv">X '+(b===null?'—':fmt(b))+(gap!==null&&Math.abs(gap)>=15?' <em>Δ'+Math.abs(gap)+'s</em>':'')+'</span></div>'}).join('');
    var vs=best&&Math.abs(best.g)>=1?'Biggest gap: <b>'+best.m+'</b>. Team '+(best.g>0?'X':'R')+' was '+Math.abs(best.g)+' s later. The device or the team?':'Fills in from the race splits.';
    card.querySelector('.zp2').innerHTML=vs;
    var hn=card.querySelector('.zhn');if(hn)hn.remove();if(ZT&&ZT.hints(s.sc))card.querySelector('.zspl').insertAdjacentHTML('afterend',ZT.hints(s.sc));
    var ck=function(k){var n=r.tk[k].filter(Boolean).length,miss=sc.ck.some(function(c,j){return c[2]&&!r.tk[k][j]});return{n:n,miss:miss}},K={R:ck('R'),X:ck('X')};
    var fin=function(k){var v=r[k][sc.ms.length-1];return v===null?9999:v},rank=function(k){return (K[k].miss?-1e5:0)+K[k].n*1e4-fin(k)};
    var w=!r.shown?'Checklist hidden · '+sc.ck.length+' actions, '+sc.ck.filter(function(c){return c[2]}).length+' safety ✱ · press V':(K.R.miss&&K.X.miss)?'No winner: both teams had a safety miss':'Round: '+(rank('R')===rank('X')?'Tie':rank('R')>rank('X')?'Team R':'Team X')+' · checklist first, time second';
    card.querySelector('.zwin').textContent=w;
    var tb=card.querySelector('.zck');
    tb.innerHTML=!r.shown?'':sc.ck.map(function(c,j){if(!r.all&&!c[2])return '';return '<div class="zcr"><span>'+(c[2]?'<em>✱</em> ':'')+c[0]+'<small>'+c[1]+(c[3]?' <u data-pre="'+c[3]+'"></u>':'')+'</small></span>'+['R','X'].map(function(k){return '<button type="button" data-k="'+k+'" data-j="'+j+'" class="'+(r.tk[k][j]?'on':'')+'">'+(r.tk[k][j]?'✓':k)+'</button>'}).join('')+'</div>'}).join('')+
      (r.shown&&sc.ck.some(function(c){return !c[2]})?'<button type="button" class="zmore">'+(r.all?'Safety items only':'Show all '+sc.ck.length+' actions (W)')+'</button>':'');
    tb.querySelectorAll('u[data-pre]').forEach(function(u){preMiss(u.getAttribute('data-pre'),function(t){u.textContent=t?'· Pretest: '+t:''})});
  }
  /* ---------- build ---------- */
  function build(s){
    killViz();CUR=s;
    var h='',ptk=s.pt||null;
    if(s.t==='tally'){
      h='<div class="tally"><div class="lh">'+s.h+'</div><div class="tsplit"><div><div class="tbig">—</div><div class="hl">Room catch rate · case decisions</div><div class="tsw"></div></div><div class="tbars"></div></div></div>';
    }else if(s.t==='title'){
      h='<div class="tt"><div class="hl">'+(s.l||'')+'</div><div class="th">'+s.h+'</div><div class="ts">'+(s.s||'')+'</div>'+(s.len?'<div class="zlen">Run length: <a href="?len=core'+location.hash+'"'+(LEN==='core'?' class="on"':'')+'>45 min · core</a><a href="?len=full'+location.hash+'"'+(LEN==='full'?' class="on"':'')+'>60 min · full</a></div>':'')+'</div>';
    }else if(s.t==='prompt'){
      h='<div class="pr"><div class="hl">'+(s.l||'Discuss')+'</div><div class="pq">'+s.q+'</div>'+(s.teamqr?'<div class="zteam"></div>':'')+(s.z?'<div class="zing" data-st="1"><b class="ml">So what</b>'+s.z+'</div>':'')+'</div>';
    }else if(s.t==='poll'||s.t==='trivia'){
      var lab=s.l||'📱 Your call';if(s.conf)lab+=' <span class="ch">· then: sure or guessing?</span>';
      h='<div class="qrow"><div><div class="hl">'+lab+'</div><div class="q">'+s.q+'</div></div></div><div class="tiles'+(s.o.length<=4?' two':'')+'">';
      s.o.forEach(function(o){h+='<div class="tile"><span class="e">'+o[0]+'</span><span>'+o[1]+'</span></div>'});
      h+='</div>';
      if(s.t==='trivia'&&!s.hold){if(s.conf)h+='<div class="cwrong" style="display:none"></div>';h+='<div class="ans" data-st="1"><b class="ml">Answer</b>'+s.r+'</div>'}
      if(s.fn)h+='<div class="fn" data-st="'+(s.hold?0:1)+'">'+s.fn+'</div>';
    }else if(s.t==='list'){
      h='<div class="lh">'+s.h+'</div><div class="rows">';
      s.rows.forEach(function(r,k){h+='<div class="row" data-st="'+(k+1)+'"><span>'+r[0]+'</span><span class="r">'+(r[1]||'')+'</span></div>'});
      h+='</div>';if(s.z)h+='<div class="zing" data-st="'+(s.rows.length+1)+'"><b class="ml">So what</b>'+s.z+'</div>';
      if(s.fn)h+='<div class="fn">'+s.fn+'</div>';
    }else if(s.t==='pads'){
      h='<div class="lh">'+s.h+'</div><div class="zpads"><figure><img src="__ONESTEP_URI__" alt="OneStep CPR pad set, drawing"><figcaption>OneStep CPR · senses and paces, CPR sensor</figcaption></figure><figure><img src="__PROPADZ_URI__" alt="Radiolucent pad pair, drawing"><figcaption>Pro-Padz · add ECG leads for demand pacing</figcaption></figure><div class="rows">';
      s.rows.forEach(function(r,k){h+='<div class="row" data-st="'+(k+1)+'"><span>'+r[0]+'</span><span class="r">'+(r[1]||'')+'</span></div>'});
      h+='</div></div>';
    }else if(s.t==='device'){
      h='<div class="lh zdh">'+s.h+'</div><div class="zdhost"></div>';
    }else if(s.t==='scenario'){
      var sc=D.sc[s.sc],r=race(s.sc);ptk=sc.steps?sc.steps[r.step]:ptk;
      h='<div class="lh">'+sc.title+'</div><div class="zsc">'+(sc.steps?'<div class="zmon"><div class="zmhd"><span>II · 25 mm/s</span><span class="zrh"></span></div><canvas class="zcv"></canvas><div class="zvit"><div><small>HR</small><b></b></div><div><small>NIBP</small><b></b></div><div><small>SpO₂</small><b></b></div></div><div class="zgoal">'+sc.goal+'</div></div>':
        '<div class="zmon zno"><div class="zgoal big">'+sc.goal+'</div>'+(sc.notes?'<div class="rows">'+sc.notes.map(function(n){return '<div class="row"><span>'+n[0]+'</span><span class="r">'+n[1]+'</span></div>'}).join('')+'</div>':'')+'</div>')+
        '<div class="zrt"><div class="zclk"><small>Scenario clock · G</small><div class="zclock">0:00</div><div class="ztg">'+sc.target+'</div></div><div class="zlanes"></div></div></div>';
    }else if(s.t==='debrief'){
      var sc2=D.sc[s.sc];
      h='<div class="lh">'+s.h+'</div><div class="zpr"><div><small>1 · Reactions</small><p>One word per team: how did that feel?</p></div><div class="lead"><small>2 · R vs X</small><p class="zp2"></p></div><div><small>3 · Take-home</small><p><b>'+sc2.take+'</b></p></div></div>'+
        '<div class="zdb"><div class="zdl2"><b class="ml">Splits · time from Go</b><div class="zspl"></div></div><div class="zdr"><div class="zwin"></div><div class="zck"></div><div class="ztp" data-st="2"><b class="ml">Teaching points</b>'+sc2.pts.map(function(p){return '<div class="row"><span><b>'+p[0]+'</b> '+p[1]+'</span><span class="r">'+p[2]+'</span></div>'}).join('')+'</div></div></div>';
    }
    card.innerHTML=h;furniture(s);strip(ptk);if(s.teamqr&&ZT)ZT.paint();
    if(s.t==='device'){VIZ=ZDEV.mount(card.querySelector('.zdhost'),s.dev||{})}
    if(s.t==='scenario'){
      var sc3=D.sc[s.sc];
      if(sc3.steps){MON=ZMON.mount(card.querySelector('.zcv'));setPt(sc3.steps[race(s.sc).step])}
      paintLanes();clockTick();
    }
    if(s.t==='debrief')paintDebrief();
    if(s.t==='tally')tally();
    facPaint();
    card.classList.remove('anim');void card.offsetWidth;card.classList.add('anim');
  }
  function clockTick(){var el=card.querySelector('.zclock');if(!el||!CUR||!CUR.sc)return;el.textContent=fmt(now(race(CUR.sc)));requestAnimationFrame(clockTick)}
  card.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||!CUR)return;
    if(b.classList.contains('zchip')){e.stopPropagation();mark(race(CUR.sc),b.getAttribute('data-k'),+b.getAttribute('data-m'));return}
    if(b.classList.contains('zmore')){e.stopPropagation();var r=race(CUR.sc);r.all=!r.all;paintDebrief();return}
    if(b.hasAttribute('data-j')){e.stopPropagation();var r2=race(CUR.sc),k=b.getAttribute('data-k'),j=+b.getAttribute('data-j');r2.tk[k][j]=!r2.tk[k][j];paintDebrief()}
  });
  /* ZOLL keys: G clock, R/X milestones (Shift undoes), N next cue, Z reset, V checklist, W all actions, F facilitator. */
  document.addEventListener('keydown',function(e){
    if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;
    var k=e.key.toLowerCase(),s=CUR;if(!s)return;
    if(k==='f'){facToggle();return}
    if(k==='t'&&ZT){ZT.toggle();return}
    if(!s.sc)return;var r=race(s.sc);
    if(s.t==='scenario'){
      if(k==='g'){if(r.run){r.acc=now(r);r.run=false}else{r.t0=performance.now();r.run=true}if(ZT)ZT.push()}
      else if(k==='r'||k==='x'){e.shiftKey?undo(r,k.toUpperCase()):mark(r,k.toUpperCase())}
      else if(k==='n'){nextCue();if(ZT)ZT.push()}
      else if(k==='k'&&ZT)ZT.flip(s.sc);
      else if(k==='z'){r.run=false;r.acc=0;r.R=r.R.map(function(){return null});r.X=r.X.map(function(){return null});if(ZT)ZT.reset(s.sc);paintLanes()}
    }else if(s.t==='debrief'){
      if(k==='v'){r.shown=!r.shown;r.all=false;paintDebrief()}
      else if(k==='w'&&r.shown){r.all=!r.all;paintDebrief()}
    }
  });
  /* Room catch rate: % correct per case decision, from the anonymous vote counts. No names, no teams. */
  function tally(){
    var box=card.querySelector('.tbars'),keys=S.filter(function(x){return x.t==='trivia'&&x.case});
    if(!window.CWLIVE||!CWLIVE.counts||!CWLIVE.hasRoom()){card.querySelector('.tbig').innerHTML='';box.innerHTML='<div class="bnote">No live room this session. Run the revote with hands.</div>';return}
    box.innerHTML='<div class="bnote">Counting the room…</div>';
    Promise.all(keys.map(function(x){return CWLIVE.counts(D.id+':'+x.k).then(function(r){return [x,r]},function(){return [x,null]})})).then(function(rs){
      var tot=0,ok=0,sureWrong=0,confTot=0,h='';
      rs.forEach(function(p){
        var x=p[0],r=p[1],n=x.o.length,t=0,c=0,sw=0;
        if(r&&r.counts)Object.keys(r.counts).forEach(function(ch){var v=r.counts[ch],a=(+ch)%n,cf=Math.floor(+ch/n);t+=v;if(a===x.a)c+=v;else if(x.conf&&cf===0)sw+=v});
        tot+=t;ok+=c;sureWrong+=sw;if(x.conf)confTot+=t;
        var pc=t?Math.round(c/t*100):null;
        h+='<div class="trow"><span class="tl">'+label(x)+'</span><span class="tb"><i style="width:'+(pc||0)+'%"></i></span><span class="tp">'+(pc===null?'—':pc+'%')+'</span></div>';
      });
      var big=tot?Math.round(ok/tot*100):null,sw=confTot?Math.round(sureWrong/confTot*100):null;
      card.querySelector('.tbig').innerHTML=big===null?'—':big+'%';
      card.querySelector('.tsw').innerHTML=sw===null?'':'Confidently wrong on the revote: <b>'+sw+'%</b> of answers. Room-level only, no names.';
      box.innerHTML=h;
    });
  }
  function apply(){
    var s=S[i];
    card.querySelectorAll('[data-st]').forEach(function(e){e.classList.toggle('off',st<+e.getAttribute('data-st'))});
    if(s.t==='debrief'){var r=race(s.sc);if(st>=1&&!r.shown){r.shown=true;paintDebrief()}card.classList.toggle('zst2',st>=2)}
    if(s.t==='trivia'&&!s.hold){
      card.querySelectorAll('.tile').forEach(function(t,k){t.classList.toggle('right',st>=1&&k===s.a);t.classList.toggle('wrong',st>=1&&k!==s.a)});
    }
    var m=max(s);
    $('.next').textContent=s.hold?(i<S.length-1?'Lock & move on ▶':'✅ Done'):st<m?(s.t==='trivia'?'Reveal answer ✅':(s.t==='debrief'?(st?'Teaching points ▶':'Checklist ▶'):'Reveal ▶')):(i<S.length-1?'Next ▶':'☰ Menu');
    $('.all').style.visibility=st<m?'visible':'hidden';
    $('.back').style.visibility=(i||st)?'visible':'hidden';
    $('.count').textContent=(i+1)+' / '+S.length;
    $('.sec').textContent=s.sec||'';
    $('.sec').style.display='none';
    if(window.CWLIVE)CWLIVE.sync();
    if(ZT)ZT.push();
  }
