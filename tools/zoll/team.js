  /* ---------- Team phones: this deck also hosts a second room for zoll-team.html. One Leader phone per team (R / X)
     scans its own QR code. Each run is in one of two modes, flipped live with K on the scenario slide:
       tasks: goal prompts the Leader reads aloud; Hint (or 30 s) shows the button steps; Done stamps the split.
       locks: questions answered by reading the team's own device; a wrong answer locks the phone for 10 s.
     The R / X keys stay as the manual fallback. Same cw_* RPCs as the crowd-work live layer; crowd-work is untouched.
     Choice on the team room: team * 1024 + hint mask * 32 + items done (R = 0, X = 1). One vote key per run, mode and reset. ---------- */
  var ZT=(function(){
    var SB='https://ixzjhchfgicxgaqhmkku.supabase.co/rest/v1/rpc/',KEY='sb_publishable_5MEQDil_WX4DGO0SHK099w_mSYoOMYA';
    var RK='zoll_team_room',room=null,last='',pollT=null,busy=false,OPTS=[],ov=null;
    for(var n=0;n<2048;n++)OPTS.push('');
    function ON(){return !!window.ZT_ON}  /* set by the live build's loader script, which runs after this one */
    function rpc(fn,body){return fetch(SB+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){
      if(!r.ok)return r.text().then(function(t){throw new Error(t)});return r.status===204?null:r.text().then(function(t){return t?JSON.parse(t):null})})}
    function save(){try{room?localStorage.setItem(RK,JSON.stringify(room)):localStorage.removeItem(RK)}catch(e){}}
    function load(){try{var r=JSON.parse(localStorage.getItem(RK)||'null');if(r&&Date.now()-r.at<4*3600e3)return r}catch(e){}return null}
    function hostKey(){var a=new Uint8Array(18);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(b){return('0'+b.toString(16)).slice(-2)}).join('')}
    function team(sc){return D.team&&D.team[sc]}
    function mode(sc){var r=race(sc);if(!r.mode)r.mode=team(sc).mode||'locks';return r.mode}
    function items(sc){return team(sc)[mode(sc)]}
    function qkey(sc){return 'zoll-t:'+sc+':'+mode(sc)+':'+(race(sc).gen||0)}
    function stateFor(){
      var s=CUR,base={deck:'zoll-team',teams:0,i:i,q:s?label(s):''};
      if(s&&s.t==='scenario'&&team(s.sc)){var r=race(s.sc);
        return Object.assign(base,{kind:'vote',open:true,hold:true,sc:s.sc,mode:mode(s.sc),qkey:qkey(s.sc),pt:curStep(),t0:r.run?Math.round(Date.now()-now(r)*1000):null,el:Math.round(now(r)),opts:OPTS,nopt:OPTS.length,go:!!(r.run||r.acc>0)})}
      return Object.assign(base,{kind:'wait',open:false,deb:!!(s&&s.t==='debrief')});
    }
    function push(){if(!ON()||!room)return;var st=stateFor(),js=JSON.stringify(st);if(js===last)return;last=js;
      rpc('cw_set_state',{p_code:room.code,p_host_key:room.key,p_state:st}).catch(function(){last=''})}
    function poll(){
      clearTimeout(pollT);pollT=setTimeout(poll,1500);
      var s=CUR;if(!room||busy||!s||s.t!=='scenario'||!team(s.sc))return;
      var r=race(s.sc);if(!(r.run||r.acc>0))return;
      busy=true;var qk=qkey(s.sc);
      rpc('cw_counts',{p_code:room.code,p_qkey:qk}).then(function(c){busy=false;if(CUR===s&&qkey(s.sc)===qk)take(s,r,c)}).catch(function(){busy=false});
    }
    /* Highest count per team wins (a second phone on the same team can't move it backwards); hint bits add up. */
    function take(s,r,c){
      var L=items(s.sc),pg={R:0,X:0},hm={R:0,X:0},ch=false;
      Object.keys((c&&c.counts)||{}).forEach(function(k){var v=+k,t=Math.floor(v/1024),rem=v%1024,T=t===0?'R':t===1?'X':null;if(!T)return;
        if(rem%32>pg[T])pg[T]=rem%32;hm[T]|=Math.floor(rem/32)});
      r.ph=r.ph||{R:{},X:{}};r.hint=r.hint||{R:0,X:0};
      ['R','X'].forEach(function(T){
        if(pg[T]!==(r.pg||{})[T]||(r.hint[T]|hm[T])!==r.hint[T])ch=true;
        if(mode(s.sc)==='tasks')r.hint[T]|=hm[T];
        for(var j=0;j<pg[T]&&j<L.length;j++){var m=L[j].ms;if(m!=null&&r[T][m]===null&&!r.ph[T]['x'+m]){r[T][m]=now(r);r.ph[T][m]=1;r.ph[T]['x'+m]=1;ch=true}}
      });
      r.pg=pg;if(ch){paintLanes();facPaint()}
    }
    function url(t){return location.href.replace(/[?#].*$/,'').replace(/[^/]*$/,'')+'zoll-team.html?c='+room.code+'&t='+t}
    function qr(u){try{var q=qrcode(0,'M');q.addData(u);q.make();return q.createSvgTag({cellSize:6,margin:1,scalable:true})}catch(e){return '<div class="zqx">'+u+'</div>'}}
    function panel(){
      if(!ON())return '<div class="zqoff">Team phones need the live version of this deck (Wi-Fi). Run the races with the R / X keys.</div>';
      if(!room)return '<button type="button" class="btn zqopen">📱 Open team phones (T)</button><div class="zqnote">One phone per team, held by the Leader / Recorder.</div>';
      return ['R','X'].map(function(t){return '<div class="zq"><div class="zqqr">'+qr(url(t))+'</div><div><b>Team '+t+'</b><small>'+(t==='R'?'R Series · crash cart':'X Series · transport')+'</small><span>Leader scans this one</span></div></div>'}).join('')+
        '<div class="zqnote">Team room <b>'+room.code+'</b> · prompts or locks open on Go · <button type="button" class="zqnew">new room</button></div>';
    }
    function paint(){
      card.querySelectorAll('.zteam').forEach(function(el){el.innerHTML=panel()});
      if(ov)ov.querySelector('.zqbody').innerHTML=panel();
    }
    function open(fresh){
      if(!ON())return;
      if(room&&!fresh){paint();return}
      var k=hostKey();
      rpc('cw_create_room',{p_host_key:k}).then(function(code){
        room={code:code,key:k,at:Date.now()};save();last='';push();poll();paint();
      }).catch(function(){alert('Couldn’t reach the voting server. Run the races with the R / X keys.')});
    }
    function toggle(){
      if(!ov){ov=document.createElement('div');ov.className='zqov';ov.innerHTML='<div class="zqin"><div class="lh">Team phones</div><div class="zqbody"></div><button type="button" class="btn zqclose">Close</button></div>';stage.appendChild(ov)}
      var on=ov.classList.toggle('on');if(on){if(!room)open(false);paint()}
    }
    stage.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.classList.contains('zqopen')){e.stopPropagation();open(false)}
      else if(b.classList.contains('zqnew')){e.stopPropagation();if(confirm('Start a new team room? Phones will need to scan again.'))open(true)}
      else if(b.classList.contains('zqclose')){e.stopPropagation();ov.classList.remove('on')}
    },true);
    function reset(sc){var r=race(sc);r.gen=(r.gen||0)+1;r.ph={R:{},X:{}};r.pg={R:0,X:0};r.hint={R:0,X:0};push()}
    /* K: flip this run between tasks and locks. Splits already stamped stay; the phones start the new mode from item 1. */
    function flip(sc){if(!team(sc))return;var r=race(sc);r.mode=mode(sc)==='tasks'?'locks':'tasks';r.pg={R:0,X:0};r.ph={R:{},X:{}};push();paintLanes();facPaint()}
    function line(){
      if(!ON())return 'Team phones: live deck only';if(!room)return 'Team phones: off (T opens them)';
      var s=CUR,L=s&&s.sc&&team(s.sc),r=L?race(s.sc):null;
      return 'Team room '+room.code+(L?' · phones: <b>'+mode(s.sc).toUpperCase()+'</b> (K flips)'+(r.pg?' · R '+r.pg.R+'/'+items(s.sc).length+' · X '+r.pg.X+'/'+items(s.sc).length:''):'');
    }
    /* Debrief: which tasks each team opened the steps for. */
    function hints(sc){
      var r=race(sc),L=team(sc)&&team(sc).tasks;if(!L||!r.hint||!(r.hint.R||r.hint.X))return '';
      var f=function(T){var a=L.filter(function(x,j){return r.hint[T]&(1<<j)}).map(function(x){return x.goal.replace(/[.(].*$/,'').trim()});return a.length?a.join(' · '):'none'};
      return '<div class="zhn"><b>💡 Hints used</b><span><i>R</i>'+f('R')+'</span><span><i>X</i>'+f('X')+'</span></div>';
    }
    room=load();setTimeout(function(){if(ON()&&room){push();poll()}},0);
    return {push:push,toggle:toggle,paint:paint,reset:reset,flip:flip,line:line,hints:hints,mode:mode,items:items,
      on:function(){return ON()&&!!room},has:function(sc){return ON()&&!!team(sc)}};
  })();
