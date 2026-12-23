  /* ===== Alarm game controller (replaces the shell's max/build/apply; go/next/back/menu/keys unchanged) ===== */
  var stage=$('.stage'),pstrip=$('.pstrip'),KILL=null,SIM=window.ALSIM,KEYS=['hh','hl','ml'];
  /* Per-patient state. use(s) points A (engine), O (options), PT (case), L (limits) at the slide's patient. */
  var LS={1:{hh:null,hl:null,ml:null},3:{hh:null,hl:null,ml:null}},RS={},PICK={},A,O,PT,L,N0=1;
  function use(s){N0=s.pt===3?3:1;A=SIM.P[N0];PT=D.pts[N0];O=PT.opts;L=LS[N0]}
  use({pt:1});
  var SECS=[];ALL.forEach(function(s){if(s.sec&&SECS.indexOf(s.sec)<0)SECS.push(s.sec)});
  function max(s){
    if(s.t==='prompt')return s.z?1:0;
    if(s.t==='unit'||s.t==='tally')return 0;
    if(s.hold)return 0;
    if(s.t==='trivia'||s.t==='ruler')return 1;
    if(s.t==='list')return s.rows.length+(s.z?1:0);
    return 0;
  }
  window.DECKAPI={get:function(){return {i:i,st:st,s:S[i]}}};
  function label(s){return s.m||(s.q||s.h||'').replace(/<[^>]+>/g,'')}
  /* Limits the shift runs on. Anything not voted yet uses the widest choice, like leftovers from the last patient. */
  function lim(){return {hh:L.hh||PT.old.hh,hl:L.hl||PT.old.hl,ml:L.ml||PT.old.ml}}
  function setL(k,v){if(L[k]!==v){L[k]=v;RS[N0]=null}}
  function result(){return RS[N0]||(RS[N0]=A.run(lim()))}
  function furniture(s){
    var k=SECS.indexOf(s.sec);
    $('.rail .eb').textContent=s.sec||'';
    $('.rail .ix').textContent=k<0?'':('0'+k).slice(-2);
    var tp=$('.tpill');tp.textContent=s.pill||'CORE';tp.className='pill tpill'+(s.pill?' alt':'');
    stage.classList.toggle('armed',s.t==='play'||s.t==='huddle'||s.t==='unit');
  }
  function strip(s){
    var on=s.pt===1||s.pt===3;stage.classList.toggle('haspt',on);
    if(!on){pstrip.innerHTML='';return}
    var c=function(l,v,cls){return '<div class="sc '+(cls||'')+'"><small>'+l+'</small><b>'+v+'</b></div>'},q=function(k){return L[k]==null?'—':L[k]};
    pstrip.innerHTML='<div class="sid"><b>'+PT.name+'</b><span>'+PT.sub+'</span></div>'+c(PT.t0+' HR',PT.hr0)+c(PT.t0+' MAP',PT.map0)+c('MAP goal','≥ 65')+
      c('Your HR limits',q('hl')+' – '+q('hh'),'lm')+c('Your MAP low',q('ml'),'lm');
  }
  /* ---- live room: start the huddle on the phone vote if there is one ---- */
  function fromVotes(done){
    if(!window.CWLIVE||!CWLIVE.counts||!CWLIVE.hasRoom||!CWLIVE.hasRoom())return;
    Promise.all(S.filter(function(x){return x.lim&&x.pt===N0}).map(function(x){return CWLIVE.counts(D.id+':'+x.k).then(function(r){
      var b=-1,bv=0;if(r&&r.counts)Object.keys(r.counts).forEach(function(c){if(r.counts[c]>bv){bv=r.counts[c];b=+c}});
      if(b>=0&&!PICK[N0+x.lim])setL(x.lim,O[x.lim].o[b][0]);},function(){})})).then(done);
  }
  function huddle(s){
    var box=card.querySelector('.hud');
    function paint(){
      box.innerHTML=KEYS.map(function(k){return '<div class="hc"><h3>'+O[k].n+'</h3><p>'+(k==='ml'?'Now '+PT.map0:'Now '+PT.hr0)+'</p>'+O[k].o.map(function(o){return '<button class="ho'+(L[k]===o[0]?' on':'')+'" aria-pressed="'+(L[k]===o[0])+'" data-k="'+k+'" data-v="'+o[0]+'">'+o[0]+'</button>'}).join('')+'</div>'}).join('');
      box.querySelectorAll('.ho').forEach(function(b){b.onclick=function(){PICK[N0+b.dataset.k]=1;setL(b.dataset.k,+b.dataset.v);paint();strip(s)}});
      strip(s);
    }
    card.querySelectorAll('.pre .btn').forEach(function(b){b.onclick=function(){b.dataset.p.split(',').forEach(function(v,n){PICK[N0+KEYS[n]]=1;setL(KEYS[n],+v)});paint();b.blur()}});
    paint();fromVotes(paint);
  }
  /* ---- the shift: 240 minutes in 60 seconds ---- */
  function play(s){
    var m=0,ME=N0,LM=lim(),ev=A.run(LM).ev,run=false,sp=4,go=null,over=false,quiet={},checks=[],tm=0,acc=0,last=0,beepAt=0,rec=0;
    RS[ME]=null;
    var q=function(x){return card.querySelector(x)},msg=q('.pm');
    function vit(){var h=A.HR[m],p=A.MAP[m];return {hr:h,map:p}}
    var stop=SIM.screen(q('canvas'),vit,PT.af);
    function finish(t){over=true;run=false;var R=A.run(LM,go==null?null:go);R.go=go;R.checks=checks.length;RS[ME]=R;msg.innerHTML=t;paint()}
    function paint(){
      var v=vit(),o=over&&go!=null?[]:A.out(LM,m),live=o.filter(function(k){return !quiet[k]});
      KEYS.forEach(function(k){if(o.indexOf(k)<0)quiet[k]=0});
      q('.h b').textContent=v.hr;q('.m b').textContent=v.map;q('.mc').textContent=A.clock(m);
      q('.h').classList.toggle('al',live.some(function(k){return k!=='ml'}));q('.m').classList.toggle('al',live.indexOf('ml')>=0);
      var t={hh:'HR '+v.hr+' > '+LM.hh,hl:'HR '+v.hr+' < '+LM.hl,ml:'MAP '+v.map+' < '+LM.ml},ab=q('.ab');
      ab.className='ab'+(o.length?' on':'')+(live.length?'':' q');ab.textContent=o.map(function(k){return t[k]}).join('   ·   ')+(o.length&&!live.length?'  (silenced)':'');
      q('.tw').innerHTML=A.timeline(LM,{ev:ev,go:null},{now:m,h:150});
      q('[data-a=run]').textContent=over?'Shift over':run?'Pause':m?'Resume':'Start the shift';
      q('[data-a=run]').disabled=over;q('[data-a=go]').disabled=over||!m;q('[data-a=sil]').disabled=over||!live.length;q('[data-a=end]').disabled=over;
      q('[data-a=mute]').textContent=SIM.mute()?'Sound off':'Sound on';
      return live;
    }
    function tick(ts){
      if(!card.contains(q('canvas')||null))return;
      tm=requestAnimationFrame(tick);
      if(!last)last=ts;var d=Math.min(.2,(ts-last)/1000);last=ts;
      if(!run)return;
      acc+=d*sp;var ch=false;while(acc>=1&&m<A.N-1){acc--;m++;ch=true}
      if(ch){var lv=paint();if(lv.length&&ts>beepAt){SIM.beep(lv.length>1);beepAt=ts+1100}}
      if(m>=A.N-1)finish(PT.found.replace('{map}',A.MAP[m]));
    }
    function act(a){
      if(a==='run'&&!over){SIM.wake();run=!run;last=0;if(run)msg.innerHTML='Hear one? Decide: see the patient, or silence it.'}
      if(a==='go'&&!over&&m){
        if(m>=A.ONSET){go=m;finish('<b>'+A.clock(m)+'.</b> '+PT.go+', HR '+A.HR[m]+', MAP '+A.MAP[m]+'. Provider called. '+(m<A.LOST?'You got there before MAP fell under goal.':'Under goal for '+(m-A.LOST)+' min already.'));return}
        checks.push(m);A.out(LM,m).forEach(function(k){quiet[k]=1});msg.innerHTML='<b>'+A.clock(m)+'.</b> '+PT.fine+' Nothing to fix. <b>Trips so far: '+checks.length+'</b>';
      }
      if(a==='sil'&&!over){A.out(LM,m).forEach(function(k){quiet[k]=1});msg.innerHTML='<b>'+A.clock(m)+'.</b> Silenced. Nobody looked.'}
      if(a==='end'&&!over){m=A.N-1;finish('<b>Skipped to '+A.clock(A.N-1)+'.</b> Nobody went in. MAP '+A.MAP[m]+'.');return}
      if(a==='mute')SIM.mute(!SIM.mute());
      if(a==='x2')sp=sp===4?8:4,q('[data-a=x2]').textContent=sp===4?'1× speed':'2× speed';
      paint();
    }
    card.querySelectorAll('.pbt').forEach(function(b){b.onclick=function(){act(b.dataset.a);b.blur()}});
    function key(e){var k={g:'go',z:'sil',v:'mute',r:'run'}[e.key.toLowerCase()];if(k&&!menu.classList.contains('on')&&!e.metaKey&&!e.ctrlKey)act(k)}
    document.addEventListener('keydown',key);
    paint();tm=requestAnimationFrame(tick);
    KILL=function(){stop();cancelAnimationFrame(tm);document.removeEventListener('keydown',key)};
  }
  function kstat(v,t,bad){return '<div class="'+(bad?'bad':'')+'"><b>'+v+'</b><span>'+t+'</span></div>'}
  function debrief(){
    var r=result(),full=A.run(lim()),go=r.go,f=full.first,un=go==null?A.N-1-A.LOST:Math.max(0,go-A.LOST);
    var h=r.total===0?PT.silent:r.noise>=4?'You heard plenty. Most of it was noise.':!f?'It alarmed. Never about the thing that mattered.':f.m<A.LOST?(r.noise?'Some noise, then it earned its keep.':'Quiet until it mattered.'):'It spoke up, but late.';
    return '<div class="lh">'+h+'</div><div class="ks">'+
      kstat(r.total,'alarms'+(go!=null?' before you went in':' in four hours'))+
      kstat(r.noise,'noise: nothing new was wrong',r.noise>=4)+
      kstat(f?A.clock(f.m):'Never',f?'first alarm that mattered'+(full.nth>1?' (alarm number '+full.nth+')':''):'an alarm that mattered',!f||f.m>=A.LOST)+
      kstat(un+' min','under MAP goal',un>0)+'</div>'+
      A.timeline(lim(),{ev:full.ev,go:go},{debrief:1,h:300})+
      '<div class="key"><span><i style="background:#C79A00"></i>Noise</span><span><i style="background:#00695C"></i>Alarm that mattered</span><span>Dashed lines: your limits</span><span>'+PT.course+' '+A.clock(A.LOST)+'</span></div>';
  }
  function compare(s){
    var B=PT.best,you=lim(),R=[['Your room',you,1],['Too tight',{hh:120,hl:105,ml:65}],['Too wide',{hh:150,hl:50,ml:50}],['Individualized',B]];
    return '<div class="lh">'+s.h+'</div><table class="ct"><thead><tr><th>Limits</th><th>HR</th><th>MAP low</th><th>Noise alarms</th><th>First one that mattered</th><th>Compared with losing MAP goal</th></tr></thead><tbody>'+R.map(function(x){
      var r=A.run(x[1]),f=r.first;return '<tr class="'+(x[2]?'you':'')+'"><td>'+x[0]+'</td><td>'+x[1].hl+' – '+x[1].hh+'</td><td>'+x[1].ml+'</td><td>'+r.noise+'</td><td>'+(f?A.clock(f.m)+(r.nth>1?' · alarm number '+r.nth:''):'Never')+'</td><td>'+(!f?'No warning':r.late<0?-r.late+' min before':r.late===0?'Right as it happens':r.late+' min after')+'</td></tr>'}).join('')+
      '</tbody></table><div class="zing"><b class="ml">So what</b>Tight limits do catch him early. The catch is whether anyone still believes the monitor by then.</div>';
  }
  function answers(s){
    return '<div class="lh">'+s.h+'</div><div class="hud">'+KEYS.map(function(k){return '<div class="hc"><h3>'+O[k].n+'</h3><p>'+O[k].ref+'</p>'+O[k].o.map(function(o){return '<div class="ho'+(PT.best[k]===o[0]?' good':'')+'">'+(L[k]===o[0]?'<em class="yr" style="font-style:normal">Your room</em>':'')+o[0]+'<span>'+o[1]+'</span></div>'}).join('')+'</div>'}).join('')+'</div>'+(s.z?'<div class="zing"><b class="ml">And the fourth question</b>'+s.z+'</div>':'')+(s.fn?'<div class="fn">'+s.fn+'</div>':'');
  }
  function ruler(s){
    function row(n,sub,lo,hi,ref,a,b,marks){
      var X=function(v){return 10+830*(v-lo)/(hi-lo)},t='<svg viewBox="0 0 850 96"><rect x="10" y="40" width="830" height="16" fill="#F7E4E4"/><rect x="'+X(a)+'" y="40" width="'+(X(b)-X(a))+'" height="16" fill="#DFF1F1"/>';
      t+='<line x1="'+X(ref)+'" x2="'+X(ref)+'" y1="32" y2="64" stroke="#000" stroke-width="3"/><text x="'+X(ref)+'" y="24" text-anchor="middle" font-weight="700">'+ref+' now</text>';
      t+='<text x="'+X(a)+'" y="24" text-anchor="middle" fill="#00695C" font-weight="700">'+a+' (−20%)</text><text x="'+X(b)+'" y="24" text-anchor="middle" fill="#00695C" font-weight="700">'+b+' (+20%)</text>';
      marks.forEach(function(q){t+='<g data-st="1"><path d="M'+X(q[0])+' 58 l-7 12 h14z" fill="'+(q[2]?'#990000':'#000')+'"/><text x="'+X(q[0])+'" y="88" text-anchor="'+(q[2]?'end':'middle')+'" dx="'+(q[2]?12:0)+'" font-weight="700" fill="'+(q[2]?'#990000':'#000')+'">'+q[1]+'</text></g>'});
      return '<div class="rl"><div><h3>'+n+'</h3><p>'+sub+'</p></div>'+t+'</svg></div>';
    }
    return '<div class="lh">'+s.h+'</div><div class="rul">'+row('Heart rate','AF swings 95–126',70,150,110,88,132,[[90,'90'],[130,'130']])+row('MAP','Ordered goal ≥ 65',50,96,73,58,88,[[60,'60 passes the math',1],[65,'65 = goal']])+'</div><div class="zing" data-st="1"><b class="ml">So what</b>'+s.z+'</div>';
  }
  /* ---- Patient 2: four rooms. mode start = alarms come up one by one; mode order = click rooms in the order the room calls ---- */
  var ORD=[],UON=false;
  function unitH(s){
    return '<div class="lh">'+s.h+'</div><div class="ug">'+D.unit.map(function(r,k){return '<button class="ur '+r.c+'" data-r="'+k+'"><span class="uh"><b>'+r.n+'</b><em></em></span><span class="ua">'+r.a+'</span><span class="ud">'+r.d+'</span><span class="uf"></span></button>'}).join('')+'</div><div class="pc">'+
      (s.mode==='start'?'<button class="pbt k" data-u="go">Start the alarms</button>':'<button class="pbt k" data-u="show">Show the reasoning</button><button class="pbt" data-u="clr">Start over</button>')+'<div class="pm"></div><button class="pbt" data-u="mute">'+(SIM.mute()?'Sound off':'Sound on')+'</button></div>';
  }
  function unit(s){
    var cs=[].slice.call(card.querySelectorAll('.ur')),msg=card.querySelector('.pm'),tm=[],n=0,shown=false;
    function light(k){cs[k].classList.add('lit')}
    function paint(){
      cs.forEach(function(c,k){var p=ORD.indexOf(k);c.querySelector('em').textContent=p<0?'':p+1;c.classList.toggle('sel',p>=0);
        c.querySelector('.uf').innerHTML=shown?'<b>'+D.unit[k].rank+'.</b> '+D.unit[k].f:'';c.classList.toggle('ok',shown&&D.unit[k].rank===p+1)});
      card.querySelector('.ug').classList.toggle('shown',shown);
      if(s.mode==='order')msg.innerHTML=shown?(ORD.length===4?'<b>'+ORD.filter(function(k,p){return D.unit[k].rank===p+1}).length+' of 4</b> in the suggested order. ':'')+'You are one person. Order is where you go. Everyone else gets sent.':ORD.length<4?'Click the rooms in the order you would go.':'Locked. Now defend it.';
    }
    function sound(){tm.push(setInterval(function(){var lit=cs.map(function(c,k){return k}).filter(function(k){return cs[k].classList.contains('lit')});if(lit.length&&!menu.classList.contains('on'))SIM.dev(D.unit[lit[n++%lit.length]].s)},750))}
    if(s.mode==='start'){
      cs.forEach(function(c){c.disabled=true});msg.textContent='You are at the desk. Listen, then decide.';
      if(UON){cs.forEach(function(c,k){light(k)});card.querySelector('[data-u=go]').disabled=true}
      card.querySelector('[data-u=go]').onclick=function(){this.disabled=true;SIM.wake();UON=true;D.seq.forEach(function(k,p){tm.push(setTimeout(function(){light(k);SIM.dev(D.unit[k].s);if(p===3)msg.innerHTML='<b>Four alarms, one of you.</b> Next slide: vote.'},p*2500))});sound()};
    }else{
      cs.forEach(function(c,k){light(k);c.onclick=function(){if(shown)return;var p=ORD.indexOf(k);if(p>=0)ORD.splice(p,1);else ORD.push(k);paint();c.blur()}});
      card.querySelector('[data-u=show]').onclick=function(){shown=true;paint();this.blur()};
      card.querySelector('[data-u=clr]').onclick=function(){shown=false;ORD=[];paint();this.blur()};
    }
    card.querySelector('[data-u=mute]').onclick=function(){SIM.mute(!SIM.mute());this.textContent=SIM.mute()?'Sound off':'Sound on';this.blur()};
    paint();
    KILL=function(){tm.forEach(function(t){clearTimeout(t);clearInterval(t)})};
  }
  /* ---- Round 1 vs Round 2, percent correct per decision. Anonymous counts only. ---- */
  function tally(s){
    var box=card.querySelector('.tbox'),live=window.CWLIVE&&CWLIVE.counts&&CWLIVE.hasRoom&&CWLIVE.hasRoom(),keys=[];
    D.pairs.forEach(function(p){keys.push(p[1],p[2])});
    var by=function(k){return ALL.filter(function(x){return x.k===k})[0]};
    function one(k){var x=by(k);
      if(!live)return Promise.resolve(PICK[k]==null?null:{c:PICK[k]===x.a?1:0,t:1});
      return CWLIVE.counts(D.id+':'+k).then(function(r){var c=0,t=0;if(r&&r.counts)Object.keys(r.counts).forEach(function(q){t+=r.counts[q];if(+q===x.a)c+=r.counts[q]});return t?{c:c,t:t}:null},function(){return null})}
    box.innerHTML='<div class="bnote">Counting…</div>';
    Promise.all(keys.map(one)).then(function(v){
      var sum=function(o){var c=0,t=0;v.forEach(function(r,n){if(r&&n%2===o){c+=r.c;t+=r.t}});return t?Math.round(c/t*100):null},pc=function(r){return r?Math.round(r.c/r.t*100):null},f=function(x){return x==null?'—':x+'%'};
      var bar=function(x,n){return '<div class="tb2 r'+n+'"><span>Round '+n+'</span><i><u style="width:'+(x||0)+'%"></u></i><b>'+f(x)+'</b></div>'};
      box.innerHTML='<div class="tw2"><div class="tn2"><b>'+f(sum(0))+'<span>→</span>'+f(sum(1))+'</b><p>correct, Round 1 to Round 2</p><p class="sm">'+(live?'Room level. No names.':'No live room. This is only what was clicked on this screen, not a room score.')+'</p></div><div class="tr2">'+D.pairs.map(function(p,n){return '<div class="tq"><h3>'+p[0]+'</h3>'+bar(pc(v[n*2]),1)+bar(pc(v[n*2+1]),2)+'</div>'}).join('')+'</div></div>';
    });
  }
  function build(s){
    if(KILL){KILL();KILL=null}
    use(s);
    var h='';
    if(s.t==='title')h='<div class="tt"><div class="hl">'+(s.l||'')+'</div><div class="th">'+s.h+'</div><div class="ts">'+(s.s||'')+'</div></div>';
    else if(s.t==='prompt')h='<div class="pr"><div class="hl">'+(s.l||'Discuss')+'</div><div class="pq">'+s.q+'</div>'+(s.z?'<div class="zing" data-st="1"><b class="ml">What you have</b>'+s.z+'</div>':'')+'</div>';
    else if(s.t==='trivia'){
      h='<div class="qrow"><div><div class="hl">'+(s.l||'Vote on your phone')+'</div><div class="q">'+s.q+'</div></div></div><div class="tiles'+(s.o.length===4?' two':s.lim?' big':'')+'">';
      s.o.forEach(function(o,k){h+='<div class="tile'+(o[2]?' fbk':'')+'"'+(s.hold?' data-c="'+k+'" role="button" tabindex="0"':'')+'><span class="e">'+o[0]+'</span><span>'+o[1]+(o[2]?'<span class="fb" data-st="1">'+o[2]+'</span>':'')+'</span></div>'});
      h+='</div>'+(s.hold?'':'<div class="ans" data-st="1"><b class="ml">So what</b>'+s.r+'</div>')+(s.fn?'<div class="fn">'+s.fn+'</div>':'');
    }else if(s.t==='list'){
      h='<div class="lh">'+s.h+'</div><div class="rows">';s.rows.forEach(function(r,k){h+='<div class="row" data-st="'+(k+1)+'"><span>'+r[0]+'</span><span class="r">'+(r[1]||'')+'</span></div>'});
      h+='</div>'+(s.z?'<div class="zing" data-st="'+(s.rows.length+1)+'"><b class="ml">Your move</b>'+s.z+'</div>':'')+(s.fn?'<div class="zing"><b class="ml">Who can do this</b>'+s.fn+'</div>':'');
    }else if(s.t==='huddle')h='<div class="lh">'+s.h+'</div><div class="fn">'+s.fn+'</div><div class="hud"></div><div class="pre">Facilitator shortcuts <button class="btn" data-p="'+PT.tight+'">Too tight</button><button class="btn" data-p="'+PT.wide+'">'+PT.wideN+'</button><button class="btn" data-p="'+KEYS.map(function(k){return PT.best[k]}).join()+'">Individualized</button></div>';
    else if(s.t==='play'){var q=lim();h='<div class="play"><div class="ms"><div class="ab" role="status"></div><div class="mc"></div><canvas></canvas><div class="mn"><div class="h"><span><small>HR</small><b></b></span><i>'+q.hh+'<br>'+q.hl+'</i></div><div class="m"><span><small>ART mean</small><b></b></span><i>low<br>'+q.ml+'</i></div><div class="s"><span><small>SpO₂</small><b>97</b></span><i>low<br>90</i></div></div></div><div class="tw"></div><div class="pc"><button class="pbt k" data-a="run"></button><button class="pbt" data-a="go">See the patient</button><button class="pbt" data-a="sil">Silence</button><div class="pm">Four hours in one minute. Alarms fire on the limits above.</div><button class="pbt" data-a="x2">1× speed</button><button class="pbt" data-a="mute"></button><button class="pbt" data-a="end">Skip to '+A.clock(A.N-1)+'</button></div></div>';}
    else if(s.t==='debrief')h=debrief();
    else if(s.t==='compare')h=compare(s);
    else if(s.t==='answers')h=answers(s);
    else if(s.t==='ruler')h=ruler(s);
    else if(s.t==='unit')h=unitH(s);
    else if(s.t==='tally')h='<div class="lh">'+s.h+'</div><div class="tbox"></div>';
    card.innerHTML=h;furniture(s);strip(s);
    if(s.t==='huddle')huddle(s);
    if(s.t==='play')play(s);
    if(s.t==='unit')unit(s);
    if(s.t==='tally')tally(s);
    if(s.hold)card.querySelectorAll('[data-c]').forEach(function(t){
      var pick=function(){var k=+t.dataset.c;PICK[s.k]=k;if(s.lim){setL(s.lim,O[s.lim].o[k][0]);strip(s)}card.querySelectorAll('.tile').forEach(function(x,n){x.classList.toggle('pick',n===k)})};
      t.onclick=pick;t.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();pick()}};
      if(PICK[s.k]===+t.dataset.c)t.classList.add('pick')});
    card.classList.remove('anim');void card.offsetWidth;card.classList.add('anim');
  }
  function apply(){
    var s=S[i];
    card.querySelectorAll('[data-st]').forEach(function(e){e.classList.toggle('off',st<+e.getAttribute('data-st'))});
    if(s.t==='trivia'&&!s.hold)card.querySelectorAll('.tile').forEach(function(t,k){t.classList.toggle('right',st>=1&&k===s.a);t.classList.toggle('wrong',st>=1&&k!==s.a)});
    var m=max(s);
    $('.next').textContent=s.hold?'Lock and move on ▶':st<m?(s.t==='trivia'?'Reveal answer':'Reveal ▶'):(i<S.length-1?'Next ▶':'☰ Menu');
    $('.all').style.visibility=st<m?'visible':'hidden';
    $('.back').style.visibility=(i||st)?'visible':'hidden';
    $('.count').textContent=(i+1)+' / '+S.length;
    $('.sec').textContent=s.sec||'';$('.sec').style.display='none';
    if(window.CWLIVE)CWLIVE.sync();
  }
