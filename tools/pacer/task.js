/* ===== Guided threshold tasks + troubleshooting challenges (PACER.TASKS, PACER.task, PACER.CASES, PACER.challenge) =====
   Tasks watch the driver and tick steps as the learner (or facilitator) does them on the device face.
   Steps marked lab:true show only in the standalone lab (the deck asks those as vote questions).
   Values marked ⚑ need clinical sign-off. One chamber at a time: V by default, A behind a toggle. */
(function(P){

  /* ---- stimulation threshold ---- */
  function stim(ch){var A=ch==='A',out=A?'ama':'ma',cap=A?'capA':'capV',intr=A?'atr':'esc';
    return {ch:ch,
      cfg:A?{mode:'AAI',rate:80,ama:10,athr:2,ma:0,thr:3,atr:60,conduct:'normal',asig:2,asens:.5,sig:6,sens:2}
           :{mode:'VVI',rate:70,ma:20,thr:2.5,esc:30,atr:80,sig:6,sens:2},
      live:A?['rate','ama']:['rate','ma'],
      title:A?'Atrial stimulation threshold':'Ventricular stimulation threshold',
      note:A?'AAI shown for clarity; your provider may run it in DDD ⚑. Watch for a P wave after every A spike.':'Watch the monitor, not the box: every spike should pull a wide QRS.',
      steps:[
        {t:'Rate at least 10 above the intrinsic '+(A?'atrial ':'')+'rate',r:'2b.ii',ok:function(d,s){return d.c.rate>=(d.c[intr]||0)+10}},
        {t:'Bring '+(A?'A':'V')+' output down until capture is lost',r:'2b.iii',ok:function(d,s){if(s.done[0]&&!d[cap]())s.lost=true;return !!s.lost}},
        {t:'Back up until 1:1 capture returns: that’s the threshold',r:'2b.iv',ok:function(d,s){if(s.lost&&d[cap]()&&s.thr==null)s.thr=d.c[out];return s.thr!=null}},
        {t:'Set output at the ordered safety margin (often 2–3× ⚑)',r:'per order',lab:true,ok:function(d,s){return s.thr!=null&&d.c[out]>=2*s.thr-1e-9}}],
      result:function(d,s){return s.thr!=null?'Threshold: <b>'+(+s.thr).toFixed(1)+' mA</b>':''}}}

  /* ---- sensing threshold ---- */
  function sens(ch,dep){var A=ch==='A',key=A?'asens':'sens',sig=A?'asig':'sig',arr=A?P.A_SENS:P.V_SENS,senses=A?'senseA':'senseV',intr=A?'atr':'esc';
    var cfg=A?{mode:'AAI',rate:90,ama:5,athr:2,ma:0,thr:3,atr:80,conduct:'normal',asig:2,asens:.5,sig:6,sens:2}
             :{mode:'VVI',rate:70,ma:5,thr:2.5,esc:dep?30:50,atr:80,sig:4,sens:2};
    var t={ch:ch,dep:!!dep,cfg:cfg,live:A?['rate','ama','asens']:['rate','ma','sens'],
      title:(A?'Atrial':'Ventricular')+' sensing threshold'+(dep?' · pacer-dependent':''),
      note:'Higher mV number = less sensitive. Watch the SENSE light and the '+(A?'AS':'VS')+' markers.'};
    if(dep){t.note='No escape rhythm above 30. This is what an attempt looks like when there’s nothing to sense.';
      t.steps=[
        {t:'Lower the rate slowly, watching the monitor',r:'2a',ok:function(d,s){if(d.c.rate<cfg.rate)s.tried=true;return !!s.tried}},
        {t:'Nothing comes through: the heart rate just follows the pacer down. Stop.',r:'',ok:function(d,s){return s.tried&&d.c.rate<=cfg.rate-15}},
        {t:'Return the rate to the order',r:'',ok:function(d,s){if(s.done[1]&&d.c.rate>=cfg.rate)s.back=true;return !!s.back}},
        {t:'Document “unable: pacer-dependent” and tell the provider',r:'NA10-155',ok:function(d,s){return !!s.back}}];
      t.result=function(d,s){return s.back?'Result: <b>not testable</b> — dependent':(s.tried?'<span class="warn">Patient is following the pacer down. Don’t keep going.</span>':'')};
      return t}
    var out=A?'ama':'ma';
    t.steps=[
      {t:'Rate 10 below intrinsic \u00b7 output at its lowest',r:'2a.ii',ok:function(d,s){return d.c.rate<=(d.c[intr]||0)-10&&d.c[out]<=1+1e-9}},
      {t:'Raise the number until SENSE stops flashing',r:'2a.iii',ok:function(d,s){if(!d[senses]())s.lost=true;return !!s.lost}},
      {t:'Come back down until SENSE flashes with every beat: that\u2019s the threshold',r:'2a.iv',ok:function(d,s){if(s.lost&&d[senses]()&&s.thr==null)s.thr=d.c[key];return s.thr!=null}},
      {t:'Set sensitivity to about half that number (more sensitive) \u2691',r:'per order',lab:true,ok:function(d,s){return s.thr!=null&&d.c[key]<=s.thr/2+1e-9&&d[senses]()}},
      {t:'Restore the ordered rate and output',r:'',ok:function(d,s){return s.thr!=null&&d.c.rate>=cfg.rate&&d.c[out]>=cfg[out]-1e-9}}];
    t.result=function(d,s){return s.thr!=null?'Sensing threshold: <b>'+s.thr+' mV</b>':''};
    return t}

  P.TASKS={stim:{V:stim('V'),A:stim('A')},sens:{V:sens('V'),A:sens('A'),Vdep:sens('V',true)}};

  /* Render + watch. host: element for rows (gets .trow children). deck:true hides lab-only steps. */
  P.task=function(host,drv,spec,opt){opt=opt||{};
    var steps=spec.steps.filter(function(x){return !(opt.deck&&x.lab)}),st={done:[]},tm;
    host.innerHTML=steps.map(function(x,i){return '<div class="row tkrow" data-i="'+i+'"><span><i class="tk"></i>'+x.t+'</span><span class="r">'+(x.r||'')+'</span></div>'}).join('')+
      '<div class="tres"></div>';
    function check(){var first=true;steps.forEach(function(x,i){if(st.done[i])return;
        if(first&&x.ok(drv,st)){st.done[i]=true}else if(first){first=false}});
      host.querySelectorAll('.tkrow').forEach(function(r,i){r.classList.toggle('done',!!st.done[i]);r.classList.toggle('now',!!(!st.done[i]&&(i===0||st.done[i-1])))});
      host.querySelector('.tres').innerHTML=spec.result(drv,st)||''}
    drv.on('tick',function(){if(!tm)tm=setTimeout(function(){tm=0;check()},120)});check();
    return {destroy:function(){clearTimeout(tm);host.innerHTML=''}};
  };

  /* ---- troubleshooting challenges: name the problem, pick the fix. Feedback sits under the pick. ---- */
  P.CASES=[
    {k:'c_loc',n:'Spikes, no capture',cfg:{mode:'VVI',rate:70,ma:5,thr:9,esc:30,atr:80},
      dx:[['Failure to capture',1,'Yes. Every spike, no wide QRS behind it.'],['Undersensing',0,'Undersensing puts spikes on top of the patient’s own beats. Here there are no beats to land on.'],
          ['Oversensing',0,'Oversensing means missing spikes. The spikes are all here; they just don’t capture.'],['Failure to pace',0,'The pacer is firing on time. It’s the heart that isn’t answering.']],
      fx:[['Check every connection, raise V output until capture, tell the provider',1,'Right order: circuit first, then output. Threshold has risen; the provider needs to know.',function(d){d.c.ma=10}],
          ['Unplug and replug the cable to see if it helps',0,'Never break the circuit on a dependent patient. Check and tighten, don’t disconnect.'],
          ['Make it more sensitive',0,'Sensitivity doesn’t change capture. Output (mA) does.'],['Lower the rate',0,'Fewer spikes that don’t capture is still no capture.']]},
    {k:'c_under',n:'Spikes on and right after the patient’s beats',cfg:{mode:'VVI',rate:70,ma:6,thr:2.5,esc:78,narrow:true,atr:0,sig:4,sens:8},
      dx:[['Undersensing',1,'Yes. The pacer can’t see the patient’s beats, so it fires on schedule regardless.'],['Oversensing',0,'Oversensing pauses the pacer. This one is firing too much, not too little.'],
          ['Failure to capture',0,'Some of these spikes do capture. The problem is when they fire, not whether they work.'],['Normal pacing',0,'Spikes landing on the patient’s own QRS and T waves are never normal: R-on-T risk.']],
      fx:[['Make it more sensitive: lower the mV number',1,'Yes. Lower mV = more sensitive. Step it down until SENSE flashes with every beat.',function(d){d.c.sens=2}],
          ['Raise the mV number',0,'That makes it less sensitive. It’s already missing beats.'],['Raise the output',0,'Output is fine. The pacer needs to see, not shout.'],['Switch to VOO',0,'Asynchronous pacing makes competition worse, not better.']]},
    {k:'c_over',n:'Pauses when the patient moves',cfg:{mode:'VVI',rate:70,ma:6,thr:2.5,esc:30,atr:80,over:true},
      dx:[['Oversensing',1,'Yes. Muscle noise is being counted as beats, so the pacer holds off.'],['Loose connection',0,'Close look-alike. With oversensing the SENSE light flashes during the pause; with a loose connection the PACE light keeps flashing but no spike reaches the monitor.'],
          ['Failure to capture',0,'There’s no spike in the pauses at all, so this isn’t capture.'],['Undersensing',0,'Undersensing adds spikes. This is missing them.']],
      fx:[['Make it less sensitive: raise the mV number, then reassess',1,'Yes. Higher mV = less sensitive. Tell the provider if pauses continue.',function(d){d.c.over=false;d.c.sens=Math.max(d.c.sens,5)}],
          ['Lower the mV number',0,'That makes it more sensitive and the pauses worse.'],['Raise the output',0,'Output doesn’t affect what the pacer hears.'],['Turn it off and back on',0,'Never on a dependent patient. Fix the sensing.']]},
    {k:'c_loose',n:'Intermittent missing spikes',cfg:{mode:'VVI',rate:70,ma:5,thr:1.5,esc:30,atr:80},flaky:true,
      dx:[['Intermittent loss of output: a connection',1,'Yes. Watch the device: the PACE light flashes on time, but no spike reaches the monitor.'],['Oversensing',0,'Close look-alike. With oversensing, the SENSE light flashes and the PACE light doesn’t.'],
          ['Failure to capture',0,'Failure to capture shows a spike with no QRS. Here the spike itself is missing.'],['Battery failure',0,'A dying battery shows a low-battery warning first and fails steadily, not on and off.']],
      fx:[['Check and tighten every connection: pins, cable, generator',1,'Yes. Trace it end to end; secure the cable so it can’t tug.',function(d){d.flaky=false;d.c.conn.vGen=true}],
          ['Raise the output',0,'More output can’t cross a break in the circuit.'],['Unplug and replug the cable at the generator',0,'Never break the circuit on a dependent patient. Tighten, don’t disconnect.'],['Make it less sensitive',0,'This isn’t a sensing problem.']]},
    {k:'c_batt',n:'Low-battery warning on the device',cfg:{mode:'VVI',rate:70,ma:5,thr:1.5,esc:30,atr:80,batt:'low'},drain:25000,
      dx:[['Battery about to fail',1,'Yes. Low-battery warning now; output stops when it’s depleted.'],['Failure to capture',0,'Capture is fine right now. Look at the device screen.'],
          ['Oversensing',0,'No pauses yet. The warning is on the device, not the strip.'],['Nothing: it’s fine until it stops',0,'Waiting for it to stop on a dependent patient is the wrong lesson.']],
      fx:[['Replace the 9-V battery now, per the device steps; date and time it',1,'Yes. Have the new battery in hand first. The device keeps pacing briefly during the swap ⚑ (check the IFU).',function(d){d.c.batt='ok'}],
          ['Turn it off, then change the battery',0,'Never power down a dependent patient’s pacer to change the battery.'],['Wait for the next shift',0,'The warning means soon. Change it now.'],['Raise the output to compensate',0,'More output drains it faster.']]},
    {k:'c_disl',n:'No capture at max output after a boost in bed',cfg:{mode:'VVI',rate:70,ma:20,thr:30,esc:30,atr:80},
      dx:[['Failure to capture: wire may have moved',1,'Yes. Threshold jumped after the patient moved, which suggests the wire moved too. A changed V1 shape on the 12-lead can back that up.'],['Undersensing',0,'Undersensing is a timing problem. This is spikes with nothing behind them.'],
          ['Low battery',0,'No warning on the device, and the spikes are full size.'],['Oversensing',0,'The spikes are all there. They don’t capture.']],
      fx:[['Max output, check connections, start TCP through the pads, call the provider now',1,'Yes. The pads were on for exactly this. TCP is the bridge; the provider repositions or replaces the wire.',function(d){d.c.src='zoll';d.c.ma=80;d.c.thr=60;d.c.rate=70}],
          ['Reposition the patient and wait',0,'Repositioning might help, but not with a dependent patient losing capture. Bridge first.'],['Make it more sensitive',0,'Sensitivity doesn’t change capture.'],['Unplug and replug to reset',0,'Never break the circuit on a dependent patient.']]}
  ];

  /* host gets the question panel; drv is a driver built from the case cfg. */
  P.challenge=function(host,drv,cs){var tmr=[],stage=0;
    if(cs.flaky){drv.flaky=true;tmr.push(setInterval(function(){if(!drv.flaky)return;drv.c.conn.vGen=false;setTimeout(function(){if(drv.flaky)drv.c.conn.vGen=true},1300+Math.random()*700)},4200))}
    if(cs.drain)tmr.push(setTimeout(function(){if(drv.c.batt==='low')drv.c.batt='depleted'},cs.drain));
    /* options render in a fresh random order each load; data-i keeps the original index */
    function shuf(n){var a=[],i,j,t;for(i=0;i<n;i++)a.push(i);for(i=n-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=a[i];a[i]=a[j];a[j]=t}return a}
    function q(lab,opts,cls){return '<div class="cq '+cls+'"><div class="hl">'+lab+'</div>'+shuf(opts.length).map(function(i){return '<button type="button" class="copt" data-i="'+i+'">'+opts[i][0]+'</button><div class="cfb" hidden></div>'}).join('')+'</div>'}
    host.innerHTML='<div class="cchal"><div class="cscn">'+cs.n+'</div>'+q('1 · What’s the problem?',cs.dx,'cdx')+'<div class="cfx-wrap" hidden>'+q('2 · Best next move?',cs.fx,'cfx')+'</div><div class="cdone" hidden>Fixed. Watch the strip settle, then try another case.</div></div>';
    function wire(sel,opts,onRight){host.querySelectorAll(sel+' .copt').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();
      var i=+b.getAttribute('data-i'),o=opts[i],fb=b.nextElementSibling;
      host.querySelectorAll(sel+' .cfb').forEach(function(x){x.hidden=true});host.querySelectorAll(sel+' .copt').forEach(function(x){x.classList.remove('picked')});
      b.classList.add('picked',o[1]?'right':'wrong');fb.hidden=false;fb.className='cfb '+(o[1]?'ok':'no');fb.textContent=o[2];
      if(o[1])onRight(o);b.blur()})})}
    wire('.cdx',cs.dx,function(){host.querySelector('.cfx-wrap').hidden=false});
    wire('.cfx',cs.fx,function(o){if(o[3])o[3](drv);drv.resetTimers();host.querySelector('.cdone').hidden=false});
    return {destroy:function(){tmr.forEach(function(t){clearInterval(t);clearTimeout(t)});drv.flaky=false;host.innerHTML=''}};
  };
})(PACER);
