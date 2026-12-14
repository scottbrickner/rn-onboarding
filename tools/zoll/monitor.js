/* ZOLL primer · projector patient monitor (sweep-drawn ECG on canvas).
   ZMON.mount(canvas) → {set(rhythm,hr), sync(on), destroy()}.
   Rhythms: nsr, n (sinus/brady), hb3 (3rd-degree block), af, flutter, vthi, vtlo, vf, asys, paced, pea (organized, no pulse). */
window.ZMON={mount:function(c){
  var g=c.getContext('2d'),W=0,H=0,x=0,t=0,last=0,rh='af',hr=150,next=0,beats=[],py=null,alive=true,syn=false;
  function g1(u,m,s,a){return a*Math.exp(-((u-m)*(u-m))/(2*s*s))}
  function fit(){var r=c.getBoundingClientRect(),d=window.devicePixelRatio||1;W=c.width=Math.round(r.width*d);H=c.height=Math.round(r.height*d);g.fillStyle='#0b0d10';g.fillRect(0,0,W,H);x=0;py=null}
  function rr(){if(rh==='af')return (60/hr)*(0.65+Math.random()*0.7);return 60/Math.max(hr,1)}
  function tpl(u,k){
    if(k==='w')return g1(u,0.16,0.045,1)+g1(u,0.3,0.07,-0.55);
    if(k==='paced')return (u>0.10&&u<0.108?1.6:0)+g1(u,0.2,0.04,-0.9)+g1(u,0.27,0.05,0.5)+g1(u,0.5,0.07,-0.35);
    var v=g1(u,0.16,0.012,1)+g1(u,0.14,0.01,-0.12)+g1(u,0.185,0.012,-0.22)+g1(u,0.42,0.05,0.28);
    if(k!=='af')v+=g1(u,0.02,0.03,0.14);return v}
  function kind(){return rh==='paced'?'paced':(rh==='af'||rh==='flutter')?'af':(rh==='hb3'||rh==='vthi'||rh==='vtlo')?'w':'n'}
  function val(T){
    if(rh==='vf')return 0.55*Math.sin(2*Math.PI*4.6*T+Math.sin(T*1.3))*(0.6+0.4*Math.sin(2*Math.PI*0.25*T))+0.22*Math.sin(2*Math.PI*7.1*T);
    if(rh==='asys')return 0.015*Math.sin(T*9);
    while(T>=next){beats.push(next);next+=rr();if(beats.length>8)beats.shift()}
    var v=0,k=kind();beats.forEach(function(b){var u=T-b;if(u>=0&&u<0.9)v+=tpl(u,k)});
    if(rh==='af')v+=0.05*Math.sin(2*Math.PI*6.8*T)+0.035*Math.sin(2*Math.PI*9.7*T+1);
    if(rh==='flutter')v+=0.2-((T*5)%1)*0.4;
    if(rh==='hb3'){var pp=T%0.75;v+=g1(pp,0.05,0.025,0.14)}
    return v}
  function frame(now){if(!alive)return;var dt=Math.min(0.05,(now-last)/1000||0);last=now;
    if(!W){fit();if(!W){requestAnimationFrame(frame);return}}
    var pps=W/6,steps=Math.max(1,Math.round(dt*pps));
    g.lineWidth=Math.max(2,W/420);g.strokeStyle='#36d27a';
    for(var i=0;i<steps;i++){t+=1/pps;var y=H*0.58-val(t)*H*0.32;
      g.fillStyle='#0b0d10';g.fillRect(x+1,0,W/40,H);
      if(py!==null&&x>0){g.beginPath();g.moveTo(x-1,py);g.lineTo(x,y);g.stroke()}
      if(syn&&rh!=='vf'&&rh!=='asys')beats.forEach(function(b){if(Math.abs(t-(b+0.16))<0.5/pps){g.fillStyle='#fff';g.beginPath();g.moveTo(x-7,H*0.08);g.lineTo(x+7,H*0.08);g.lineTo(x,H*0.16);g.fill()}});
      py=y;x++;if(x>=W){x=0;py=null}}
    requestAnimationFrame(frame)}
  function rs(){W=0}
  addEventListener('resize',rs);requestAnimationFrame(frame);
  return{set:function(r,h){rh=r==='pea'?'n':r==='brady'?'n':r;hr=h||(r==='pea'?70:60);next=t;beats=[]},
    sync:function(v){syn=!!v},
    destroy:function(){alive=false;removeEventListener('resize',rs)}};
}};
