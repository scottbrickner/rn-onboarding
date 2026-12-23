  /* ---------- Phones: ONE room, the one P opens. Its QR points at zoll-join.html (make_zoll.py sets CW_JOIN), where each
     person taps Team R Leader, Team X Leader or Everyone else. Pretest and revote run through the crowd-work live layer as
     usual. On a scenario slide this module writes the room's state itself (same host key, read from the live layer's
     saved room), so the two Leader phones get the run's tasks or locks; everyone else sees "eyes on your team".
     Each run is in one of two modes, flipped live with K on the scenario slide:
       tasks: goal prompt read aloud; Hint (or 30 s) shows the button steps; Done asks a device-read proof check.
       locks: questions answered by reading the team's own device; a wrong answer locks the phone for 10 s.
     The R / X keys stay as the manual fallback. crowd-work is untouched.
     Leader votes on a run (server stores choices 0-9, one per voter): each finished item is a separate vote from its own voter id,
     choice 0 = Team R item, 1 = Team X item; 2-5 = R hint on task 1-4, 6-9 = X hint on task 1-4. One vote key per run, mode and reset. ---------- */
  var ZT=(function(){
    var SB='https://ixzjhchfgicxgaqhmkku.supabase.co/rest/v1/rpc/',KEY='sb_publishable_5MEQDil_WX4DGO0SHK099w_mSYoOMYA';
    var last='',lastAt=0,pollT=null,busy=false,OPTS=[];
    for(var n=0;n<10;n++)OPTS.push('');  /* the server stores choices 0-9 only */
    function ON(){return !!window.ZT_ON}  /* set by the live build's loader script, which runs after this one */
    /* The live layer saves its room as cw_host_<room>; read it fresh, since P can open or replace it at any time. */
    function room(){try{var r=JSON.parse(localStorage.getItem('cw_host_'+D.room)||'null');if(r&&r.code&&r.key&&Date.now()-r.at<4*3600e3)return r}catch(e){}return null}
    function rpc(fn,body){return fetch(SB+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){
      if(!r.ok)return r.text().then(function(t){throw new Error(t)});return r.status===204?null:r.text().then(function(t){return t?JSON.parse(t):null})})}
    function team(sc){return D.team&&D.team[sc]}
    function mode(sc){var r=race(sc);if(!r.mode)r.mode=team(sc).mode||'locks';return r.mode}
    function items(sc){return team(sc)[mode(sc)]}
    function qkey(sc){return 'zoll-t:'+sc+':'+mode(sc)+':'+(race(sc).gen||0)}
    function onRun(){var s=CUR;return !!(s&&s.t==='scenario'&&team(s.sc))}
    function stateFor(){
      var s=CUR,r=race(s.sc);
      return {deck:'zoll-team',teams:0,i:i,q:label(s),kind:'vote',open:true,hold:true,sc:s.sc,mode:mode(s.sc),qkey:qkey(s.sc),pt:curStep(),
        t0:r.run?Math.round(performance.timeOrigin+r.t0-r.acc*1000):null,el:Math.round(now(r)),opts:OPTS,nopt:OPTS.length,go:!!(r.run||r.acc>0)};
    }
    /* Only on a scenario slide; every other slide belongs to the live layer. Re-sent every 4 s in case the live layer wrote over it. */
    function push(force){
      var rm=room();if(!ON()||!rm||!onRun()){last='';return}
      var js=JSON.stringify(stateFor());if(js===last&&!force)return;last=js;lastAt=Date.now();
      rpc('cw_set_state',{p_code:rm.code,p_host_key:rm.key,p_state:JSON.parse(js)}).catch(function(){last=''});
    }
    function poll(){
      clearTimeout(pollT);pollT=setTimeout(poll,1500);
      var s=CUR,rm=room();if(s&&s.teamqr)paint();if(!rm||busy||!onRun())return;
      if(Date.now()-lastAt>4000)push(true);
      var r=race(s.sc);if(!(r.run||r.acc>0))return;
      busy=true;var qk=qkey(s.sc);
      rpc('cw_counts',{p_code:rm.code,p_qkey:qk}).then(function(c){busy=false;if(CUR===s&&qkey(s.sc)===qk)take(s,r,c)}).catch(function(){busy=false});
    }
    /* Highest count per team wins (a second Leader phone on the same team can't move it backwards); hint bits add up. */
    function take(s,r,c){
      var L=items(s.sc),pg={R:0,X:0},hm={R:0,X:0},ch=false;
      var cn=(c&&c.counts)||{};pg.R=Math.min(L.length,+cn['0']||0);pg.X=Math.min(L.length,+cn['1']||0);
      for(var v=2;v<=9;v++)if(+cn[v]>0){var T=v<6?'R':'X';hm[T]|=1<<((v-2)%4)}
      r.ph=r.ph||{R:{},X:{}};r.hint=r.hint||{R:0,X:0};
      ['R','X'].forEach(function(T){
        if(pg[T]!==(r.pg||{})[T]||(r.hint[T]|hm[T])!==r.hint[T])ch=true;
        if(mode(s.sc)==='tasks')r.hint[T]|=hm[T];
        for(var j=0;j<pg[T]&&j<L.length;j++){var m=L[j].ms;if(m!=null&&r[T][m]===null&&!r.ph[T]['x'+m]){r[T][m]=now(r);r.ph[T][m]=1;r.ph[T]['x'+m]=1;ch=true}}
      });
      r.pg=pg;if(ch){paintLanes();facPaint()}
    }
    /* Roles slide: plain instructions, no extra QR codes. */
    function panel(){
      var rm=room();
      if(!ON())return '<div class="zqnote">Phones need the live version of this deck (Wi-Fi). Run the races with the R / X keys.</div>';
      return '<div class="zqsteps"><div><b>1</b>Everyone scans the room code'+(rm?' <em>'+rm.code+'</em>':'')+'<small>'+(rm?'P shows it again':'Press P to open the room')+'</small></div>'+
        '<div><b>2</b>Each team\'s Leader taps <em>Team R Leader</em> or <em>Team X Leader</em><small>Everyone else taps Everyone else</small></div>'+
        '<div><b>3</b>Leaders read each task out<small>Hands stay on the device</small></div></div>';
    }
    function paint(){card.querySelectorAll('.zteam').forEach(function(el){el.innerHTML=panel()})}
    function reset(sc){var r=race(sc);r.gen=(r.gen||0)+1;r.ph={R:{},X:{}};r.pg={R:0,X:0};r.hint={R:0,X:0};push()}
    /* K: flip this run between tasks and locks. Splits already stamped stay; the Leader phones start the new mode from item 1. */
    function flip(sc){if(!team(sc))return;var r=race(sc);r.mode=mode(sc)==='tasks'?'locks':'tasks';r.pg={R:0,X:0};r.ph={R:{},X:{}};push();paintLanes();facPaint()}
    function line(){
      if(!ON())return 'Phones: live deck only';var rm=room();if(!rm)return 'Phones: off (P opens the room)';
      var s=CUR,L=s&&s.sc&&team(s.sc),r=L?race(s.sc):null;
      return 'Room '+rm.code+(L?' · Leader phones: <b>'+mode(s.sc).toUpperCase()+'</b> (K flips)'+(r.pg?' · R '+r.pg.R+'/'+items(s.sc).length+' · X '+r.pg.X+'/'+items(s.sc).length:''):'');
    }
    /* Debrief: which tasks each team opened the steps for. */
    function hints(sc){
      var r=race(sc),L=team(sc)&&team(sc).tasks;if(!L||!r.hint||!(r.hint.R||r.hint.X))return '';
      var f=function(T){var a=L.filter(function(x,j){return r.hint[T]&(1<<j)}).map(function(x){return x.goal.replace(/[.(].*$/,'').trim()});return a.length?a.join(' · '):'none'};
      return '<div class="zhn"><b>💡 Hints used</b><span><i>R</i>'+f('R')+'</span><span><i>X</i>'+f('X')+'</span></div>';
    }
    setTimeout(poll,0);
    return {push:push,paint:paint,reset:reset,flip:flip,line:line,hints:hints,mode:mode,items:items,
      on:function(){return ON()&&!!room()},has:function(sc){return ON()&&!!team(sc)}};
  })();
