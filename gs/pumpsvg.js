/* Unbranded pump front (Scott, Dec 2026) with {{...}} placeholders, incl. tubing slots behind each channel face */
const PUMP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 20 940 690" class="pumpsvg" role="img" aria-labelledby="title description" focusable="false">
  <title id="title">Dual-channel infusion pump simulator</title>
  <desc id="description">Front elevation of an unbranded infusion controller and two pump modules. The central LCD and channel readouts have editable blank values. Each control has a stable ID.</desc>
  <defs>
    <linearGradient id="housing" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#f1f4f5"/>
      <stop offset="1" stop-color="#e3e9ec"/>
    </linearGradient>
    <linearGradient id="door" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#e3eaee"/>
      <stop offset="1" stop-color="#dbe3e8"/>
    </linearGradient>
  </defs>
  <style>
    @keyframes tubeflow{to{stroke-dashoffset:-28}} .tube-flow{animation:tubeflow 1.4s linear infinite} @media (prefers-reduced-motion:reduce){.tube-flow{animation:none}}
    text { font-family: Inter, "Segoe UI", Arial, sans-serif; pointer-events: none; }
    .device-label { font-size: 14px; font-weight: 700; letter-spacing: 1.15px; }
    .module-label { font-size: 12px; font-weight: 700; letter-spacing: .8px; }
    .key-label { font-size: 11px; font-weight: 720; letter-spacing: .15px; }
    .micro-key { font-size: 9px; font-weight: 750; letter-spacing: .1px; }
    .key-number { font-size: 18px; font-weight: 650; }
    .caption { font-size: 10px; font-weight: 700; letter-spacing: .65px; }
    .screen-value { font-family: ui-monospace, "SFMono-Regular", Consolas, monospace; font-size: 20px; font-weight: 650; }
    [data-control] { cursor: pointer; } [data-control]:focus{outline:none} [data-control]:focus > rect{stroke:#2f6f9f;stroke-width:2.5} #lcd-channel-a,#lcd-channel-b,#lcd-volume-infused,#lcd-audio-adjust,#lcd-status-indicator{display:none}
    [data-control]:hover > rect { stroke: #6a9ab4; stroke-width: 2; }
  </style>
<rect x="209" y="165" width="582" height="437" rx="17" fill="#b0bfc7" stroke="none" stroke-width="1"/>
<rect x="236" y="174" width="528" height="412" rx="13" fill="#98aab5" stroke="none" stroke-width="1"/>
<g id="channel-a-housing" transform="translate(41 0)">{{A_TUBE}}
<rect x="0" y="116" width="202" height="532" rx="23" fill="#cbd7dd" stroke="none" stroke-width="1"/>
<rect x="0" y="110" width="202" height="532" rx="23" fill="url(#housing)" stroke="#aebec7" stroke-width="1.35"/>
<rect x="15" y="126" width="172" height="500" rx="13" fill="#f2f5f6" stroke="#d2dde3" stroke-width="1"/>
<g id="channel-a-header">
<rect x="30" y="144" width="30" height="28" rx="6" fill="#d1e0e8" stroke="none" stroke-width="1"/>
<text x="45" y="158" fill="#3f6277" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="750" id="channel-a-indicator">A</text>
<text x="71" y="158" fill="#283e4b" text-anchor="start" dominant-baseline="central" class="module-label">INFUSION PUMP</text>
</g>
<rect x="30" y="189" width="142" height="104" rx="10" fill="#263e4c" stroke="none" stroke-width="1"/>
<text x="43" y="204" fill="#bed1da" text-anchor="start" dominant-baseline="central" class="caption">RATE</text>
<text x="43" y="226" fill="#f3f8fa" text-anchor="start" dominant-baseline="central" class="screen-value" id="channel-a-rate">{{A_RATE}}</text>
<text x="158" y="226" fill="#c5d7df" text-anchor="end" dominant-baseline="central" font-size="11">mL/h</text>
<line x1="43" y1="245" x2="159" y2="245" stroke="#4d6674" stroke-width="1" stroke-linecap="round"/>
<rect x="43" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<rect x="56" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<rect x="69" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<rect x="82" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<rect x="95" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<text x="158" y="266" fill="#bed1da" text-anchor="end" dominant-baseline="central" class="caption" id="channel-a-status-strip">{{A_STAT}}</text>
<circle id="channel-a-led" cx="155" cy="203" r="4" fill="{{A_LED}}"/>
<rect x="30" y="312" width="142" height="154" rx="11" fill="url(#door)" stroke="#bdcbd3" stroke-width="1.1" id="channel-a-door"/>
<rect x="57" y="441" width="88" height="7" rx="3.5" fill="#a9bbc6" stroke="none" stroke-width="1"/>
<line x1="42" y1="323" x2="160" y2="323" stroke="#eef3f5" stroke-width="1" stroke-linecap="round"/>
<g id="channel-a-select" data-control="channel-a-select" aria-label="Channel A select"><title>Channel A select</title>
<rect x="30" y="486" width="142" height="33" rx="8" fill="#dbe9f0" stroke="#a9c1cf" stroke-width="1.1"/>
<text x="101.0" y="502.5" fill="#365e73" text-anchor="middle" dominant-baseline="central" class="key-label">CHANNEL SELECT</text>
</g>
<g id="channel-a-pause" data-control="channel-a-pause" aria-label="Channel A pause"><title>Channel A pause</title>
<rect x="30" y="530" width="66" height="32" rx="8" fill="#f6f8f9" stroke="#aebec7" stroke-width="1.1"/>
<text x="63.0" y="546.0" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-label">PAUSE</text>
</g>
<g id="channel-a-off" data-control="channel-a-off" aria-label="Channel A off"><title>Channel A off</title>
<rect x="106" y="530" width="66" height="32" rx="8" fill="#f6f8f9" stroke="#aebec7" stroke-width="1.1"/>
<text x="139.0" y="546.0" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-label">OFF</text>
</g>
<g id="channel-a-restart" data-control="channel-a-restart" aria-label="Channel A restart"><title>Channel A restart</title>
<rect x="30" y="573" width="142" height="32" rx="8" fill="#f6f8f9" stroke="#aebec7" stroke-width="1.1"/>
<text x="101.0" y="589.0" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-label">RESTART</text>
</g>
</g>
<g id="channel-b-housing" transform="translate(757 0)">{{B_TUBE}}
<rect x="0" y="116" width="202" height="532" rx="23" fill="#cbd7dd" stroke="none" stroke-width="1"/>
<rect x="0" y="110" width="202" height="532" rx="23" fill="url(#housing)" stroke="#aebec7" stroke-width="1.35"/>
<rect x="15" y="126" width="172" height="500" rx="13" fill="#f2f5f6" stroke="#d2dde3" stroke-width="1"/>
<g id="channel-b-header">
<rect x="30" y="144" width="30" height="28" rx="6" fill="#d1e0e8" stroke="none" stroke-width="1"/>
<text x="45" y="158" fill="#3f6277" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="750" id="channel-b-indicator">B</text>
<text x="71" y="158" fill="#283e4b" text-anchor="start" dominant-baseline="central" class="module-label">INFUSION PUMP</text>
</g>
<rect x="30" y="189" width="142" height="104" rx="10" fill="#263e4c" stroke="none" stroke-width="1"/>
<text x="43" y="204" fill="#bed1da" text-anchor="start" dominant-baseline="central" class="caption">RATE</text>
<text x="43" y="226" fill="#f3f8fa" text-anchor="start" dominant-baseline="central" class="screen-value" id="channel-b-rate">{{B_RATE}}</text>
<text x="158" y="226" fill="#c5d7df" text-anchor="end" dominant-baseline="central" font-size="11">mL/h</text>
<line x1="43" y1="245" x2="159" y2="245" stroke="#4d6674" stroke-width="1" stroke-linecap="round"/>
<rect x="43" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<rect x="56" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<rect x="69" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<rect x="82" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<rect x="95" y="264" width="9" height="4" rx="1.6" fill="#536d7a" stroke="none" stroke-width="1"/>
<text x="158" y="266" fill="#bed1da" text-anchor="end" dominant-baseline="central" class="caption" id="channel-b-status-strip">{{B_STAT}}</text>
<circle id="channel-b-led" cx="155" cy="203" r="4" fill="{{B_LED}}"/>
<rect x="30" y="312" width="142" height="154" rx="11" fill="url(#door)" stroke="#bdcbd3" stroke-width="1.1" id="channel-b-door"/>
<rect x="57" y="441" width="88" height="7" rx="3.5" fill="#a9bbc6" stroke="none" stroke-width="1"/>
<line x1="42" y1="323" x2="160" y2="323" stroke="#eef3f5" stroke-width="1" stroke-linecap="round"/>
<g id="channel-b-select" data-control="channel-b-select" aria-label="Channel B select"><title>Channel B select</title>
<rect x="30" y="486" width="142" height="33" rx="8" fill="#dbe9f0" stroke="#a9c1cf" stroke-width="1.1"/>
<text x="101.0" y="502.5" fill="#365e73" text-anchor="middle" dominant-baseline="central" class="key-label">CHANNEL SELECT</text>
</g>
<g id="channel-b-pause" data-control="channel-b-pause" aria-label="Channel B pause"><title>Channel B pause</title>
<rect x="30" y="530" width="66" height="32" rx="8" fill="#f6f8f9" stroke="#aebec7" stroke-width="1.1"/>
<text x="63.0" y="546.0" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-label">PAUSE</text>
</g>
<g id="channel-b-off" data-control="channel-b-off" aria-label="Channel B off"><title>Channel B off</title>
<rect x="106" y="530" width="66" height="32" rx="8" fill="#f6f8f9" stroke="#aebec7" stroke-width="1.1"/>
<text x="139.0" y="546.0" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-label">OFF</text>
</g>
<g id="channel-b-restart" data-control="channel-b-restart" aria-label="Channel B restart"><title>Channel B restart</title>
<rect x="30" y="573" width="142" height="32" rx="8" fill="#f6f8f9" stroke="#aebec7" stroke-width="1.1"/>
<text x="101.0" y="589.0" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-label">RESTART</text>
</g>
</g>
<g id="pc-controller-housing">
<rect x="253" y="36" width="494" height="660" rx="27" fill="#c8d5dc" stroke="none" stroke-width="1"/>
<rect x="253" y="28" width="494" height="660" rx="27" fill="url(#housing)" stroke="#aebec7" stroke-width="1.4"/>
<rect x="270" y="45" width="460" height="625" rx="17" fill="#f3f6f7" stroke="#d2dde3" stroke-width="1"/>
<text x="500" y="73" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="device-label">INFUSION CONTROLLER</text>
<line x1="302" y1="96" x2="698" y2="96" stroke="#d6e0e5" stroke-width="1" stroke-linecap="round"/>
<g id="controller-display">
<rect x="325" y="114" width="350" height="309" rx="12" fill="#314a58" stroke="none" stroke-width="1"/>
<rect x="332" y="121" width="336" height="295" rx="6" fill="#e0edf0" stroke="none" stroke-width="1"/>
<g id="lcd-content">
<rect x="332" y="121" width="336" height="42" rx="6" fill="#496a7d" stroke="none" stroke-width="1" id="lcd-header-band"/>
<rect x="332" y="155" width="336" height="8" rx="0" fill="#496a7d" stroke="none" stroke-width="1"/>
<text x="346" y="134" fill="#f3f8fa" text-anchor="start" dominant-baseline="central" class="caption" id="lcd-not-for-human-use">NOT FOR HUMAN USE</text>
<text x="346" y="150" fill="#d4e5eb" text-anchor="start" dominant-baseline="central" font-size="11.5" font-weight="650" id="lcd-profile">INFUSION TRAINING</text>
<g id="lcd-channel-a">
<rect x="347" y="171.5" width="30" height="28" rx="6" fill="#c7dbe3" stroke="none" stroke-width="1"/>
<text x="362" y="185.5" fill="#365d72" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="750" id="lcd-a-name">A</text>
<text x="389" y="185.5" fill="#2d4d5e" text-anchor="start" dominant-baseline="central" font-size="12" font-weight="700" id="lcd-a-vtbi-label">VTBI =</text>
<text x="441" y="185.5" fill="#2d4d5e" text-anchor="start" dominant-baseline="central" class="screen-value" id="lcd-a-vtbi"></text>
<text x="526" y="185.5" fill="#2d4d5e" text-anchor="start" dominant-baseline="central" font-size="11" font-weight="650" id="lcd-a-units">mL</text>
<g id="lcd-a-bar">
<line x1="389" y1="200.5" x2="617" y2="200.5" stroke="#afc6d0" stroke-width="2" stroke-linecap="round"/>
<path id="lcd-a-progress" d="M389 200.5h0" fill="none" stroke="#608799" stroke-width="2" stroke-linecap="round"/>
</g></g>
<g id="lcd-channel-b">
<rect x="347" y="216.5" width="30" height="28" rx="6" fill="#c7dbe3" stroke="none" stroke-width="1"/>
<text x="362" y="230.5" fill="#365d72" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="750" id="lcd-b-name">B</text>
<text x="389" y="230.5" fill="#2d4d5e" text-anchor="start" dominant-baseline="central" font-size="12" font-weight="700" id="lcd-b-vtbi-label">VTBI =</text>
<text x="441" y="230.5" fill="#2d4d5e" text-anchor="start" dominant-baseline="central" class="screen-value" id="lcd-b-vtbi"></text>
<text x="526" y="230.5" fill="#2d4d5e" text-anchor="start" dominant-baseline="central" font-size="11" font-weight="650" id="lcd-b-units">mL</text>
<g id="lcd-b-bar">
<line x1="389" y1="245.5" x2="617" y2="245.5" stroke="#afc6d0" stroke-width="2" stroke-linecap="round"/>
<path id="lcd-b-progress" d="M389 245.5h0" fill="none" stroke="#608799" stroke-width="2" stroke-linecap="round"/>
</g></g>
<g id="lcd-status-indicator">
<rect x="638" y="177" width="13" height="13" rx="3" fill="#d6e6ea" stroke="#adc5cf" stroke-width="1"/>
<circle cx="644.5" cy="183.5" r="2.2" fill="#7b9aa7"/>
</g>
<rect x="332" y="350" width="336" height="28" rx="0" fill="#587b8e" stroke="none" stroke-width="1" id="lcd-lower-blue-band"/>
<rect x="332" y="378" width="336" height="38" rx="0" fill="#d4e5ea" stroke="none" stroke-width="1" id="lcd-footer"/>
<line x1="414.0" y1="383" x2="414.0" y2="410" stroke="#afc6d0" stroke-width="1" stroke-linecap="round"/>
<line x1="500.0" y1="383" x2="500.0" y2="410" stroke="#afc6d0" stroke-width="1" stroke-linecap="round"/>
<line x1="586.0" y1="383" x2="586.0" y2="410" stroke="#afc6d0" stroke-width="1" stroke-linecap="round"/>
<g id="lcd-volume-infused" data-control="lcd-volume-infused" aria-label="Volume Infused" data-softkey="softkey-bottom-1"><title>Volume Infused</title>
<rect x="338" y="383" width="66" height="28" rx="5" fill="#e4eff2" stroke="#adc6d1" stroke-width="1.1"/>
<text x="371.0" y="391.5" fill="#355669" text-anchor="middle" dominant-baseline="central" class="micro-key">VOLUME</text>
<text x="371.0" y="402.5" fill="#355669" text-anchor="middle" dominant-baseline="central" class="micro-key">INFUSED</text>
</g>
<g id="lcd-audio-adjust" data-control="lcd-audio-adjust" aria-label="Audio Adjust" data-softkey="softkey-bottom-3"><title>Audio Adjust</title>
<rect x="510" y="383" width="66" height="28" rx="5" fill="#e4eff2" stroke="#adc6d1" stroke-width="1.1"/>
<text x="543.0" y="391.5" fill="#355669" text-anchor="middle" dominant-baseline="central" class="micro-key">AUDIO</text>
<text x="543.0" y="402.5" fill="#355669" text-anchor="middle" dominant-baseline="central" class="micro-key">ADJUST</text>
</g>
{{LCD}}</g></g>
<g id="softkey-left-1" data-control="softkey-left-1" aria-label="Left screen soft key 1"><title>Left screen soft key 1</title>
<rect x="281" y="170.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="293.5,181.0 298.5,185.5 293.5,190.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="softkey-left-2" data-control="softkey-left-2" aria-label="Left screen soft key 2"><title>Left screen soft key 2</title>
<rect x="281" y="215.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="293.5,226.0 298.5,230.5 293.5,235.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="softkey-left-3" data-control="softkey-left-3" aria-label="Left screen soft key 3"><title>Left screen soft key 3</title>
<rect x="281" y="260.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="293.5,271.0 298.5,275.5 293.5,280.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="softkey-left-4" data-control="softkey-left-4" aria-label="Left screen soft key 4"><title>Left screen soft key 4</title>
<rect x="281" y="305.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="293.5,316.0 298.5,320.5 293.5,325.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="softkey-left-5" data-control="softkey-left-5" aria-label="Left screen soft key 5"><title>Left screen soft key 5</title>
<rect x="281" y="350.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="293.5,361.0 298.5,365.5 293.5,370.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="softkey-right-1" data-control="softkey-right-1" aria-label="Right screen soft key 1"><title>Right screen soft key 1</title>
<rect x="689" y="170.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="706.5,181.0 701.5,185.5 706.5,190.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="softkey-right-2" data-control="softkey-right-2" aria-label="Right screen soft key 2"><title>Right screen soft key 2</title>
<rect x="689" y="215.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="706.5,226.0 701.5,230.5 706.5,235.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="softkey-right-3" data-control="softkey-right-3" aria-label="Right screen soft key 3"><title>Right screen soft key 3</title>
<rect x="689" y="260.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="706.5,271.0 701.5,275.5 706.5,280.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="softkey-right-4" data-control="softkey-right-4" aria-label="Right screen soft key 4"><title>Right screen soft key 4</title>
<rect x="689" y="305.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="706.5,316.0 701.5,320.5 706.5,325.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="softkey-right-5" data-control="softkey-right-5" aria-label="Right screen soft key 5"><title>Right screen soft key 5</title>
<rect x="689" y="350.0" width="30" height="31" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="706.5,361.0 701.5,365.5 706.5,370.0" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<line x1="371" y1="426" x2="371" y2="432" stroke="#a9beca" stroke-width="1.1" stroke-linecap="round"/>
<g id="softkey-bottom-1" data-control="softkey-bottom-1" aria-label="Bottom screen soft key 1"><title>Bottom screen soft key 1</title>
<rect x="346" y="435" width="50" height="27" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="367.0,450.5 371.0,446.5 375.0,450.5" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<line x1="457" y1="426" x2="457" y2="432" stroke="#a9beca" stroke-width="1.1" stroke-linecap="round"/>
<g id="softkey-bottom-2" data-control="softkey-bottom-2" aria-label="Bottom screen soft key 2"><title>Bottom screen soft key 2</title>
<rect x="432" y="435" width="50" height="27" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="453.0,450.5 457.0,446.5 461.0,450.5" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<line x1="543" y1="426" x2="543" y2="432" stroke="#a9beca" stroke-width="1.1" stroke-linecap="round"/>
<g id="softkey-bottom-3" data-control="softkey-bottom-3" aria-label="Bottom screen soft key 3"><title>Bottom screen soft key 3</title>
<rect x="518" y="435" width="50" height="27" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="539.0,450.5 543.0,446.5 547.0,450.5" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<line x1="629" y1="426" x2="629" y2="432" stroke="#a9beca" stroke-width="1.1" stroke-linecap="round"/>
<g id="softkey-bottom-4" data-control="softkey-bottom-4" aria-label="Bottom screen soft key 4"><title>Bottom screen soft key 4</title>
<rect x="604" y="435" width="50" height="27" rx="7" fill="#dce9f0" stroke="#b0c6d2" stroke-width="1.1"/>
<polyline points="625.0,450.5 629.0,446.5 633.0,450.5" fill="none" stroke="#456e83" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<rect x="325" y="475" width="350" height="176" rx="11" fill="#e5edf1" stroke="#d1dfe6" stroke-width="1"/>
<g id="key-1" data-control="key-1" aria-label="1"><title>1</title>
<rect x="335" y="484" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="371.0" y="501.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">1</text>
</g>
<g id="key-2" data-control="key-2" aria-label="2"><title>2</title>
<rect x="421" y="484" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="457.0" y="501.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">2</text>
</g>
<g id="key-3" data-control="key-3" aria-label="3"><title>3</title>
<rect x="507" y="484" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="543.0" y="501.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">3</text>
</g>
<g id="key-up" data-control="key-up" aria-label="Up"><title>Up</title>
<rect x="593" y="484" width="72" height="35" rx="7" fill="#d3e4ed" stroke="#9fb9c9" stroke-width="1.1"/>
<polyline points="625.0,503.5 629.0,499.5 633.0,503.5" fill="none" stroke="#365d72" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="key-4" data-control="key-4" aria-label="4"><title>4</title>
<rect x="335" y="525" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="371.0" y="542.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">4</text>
</g>
<g id="key-5" data-control="key-5" aria-label="5"><title>5</title>
<rect x="421" y="525" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="457.0" y="542.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">5</text>
</g>
<g id="key-6" data-control="key-6" aria-label="6"><title>6</title>
<rect x="507" y="525" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="543.0" y="542.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">6</text>
</g>
<g id="key-down" data-control="key-down" aria-label="Down"><title>Down</title>
<rect x="593" y="525" width="72" height="35" rx="7" fill="#d3e4ed" stroke="#9fb9c9" stroke-width="1.1"/>
<polyline points="625.0,540.5 629.0,544.5 633.0,540.5" fill="none" stroke="#365d72" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="key-7" data-control="key-7" aria-label="7"><title>7</title>
<rect x="335" y="566" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="371.0" y="583.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">7</text>
</g>
<g id="key-8" data-control="key-8" aria-label="8"><title>8</title>
<rect x="421" y="566" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="457.0" y="583.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">8</text>
</g>
<g id="key-9" data-control="key-9" aria-label="9"><title>9</title>
<rect x="507" y="566" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="543.0" y="583.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">9</text>
</g>
<g id="key-enter" data-control="key-enter" aria-label="ENTER"><title>ENTER</title>
<rect x="593" y="566" width="72" height="35" rx="7" fill="#d3e4ed" stroke="#9fb9c9" stroke-width="1.1"/>
<text x="629.0" y="583.5" fill="#365d72" text-anchor="middle" dominant-baseline="central" class="key-label">ENTER</text>
</g>
<g id="key-clear" data-control="key-clear" aria-label="CLEAR"><title>CLEAR</title>
<rect x="335" y="607" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="371.0" y="624.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-label">CLEAR</text>
</g>
<g id="key-0" data-control="key-0" aria-label="0"><title>0</title>
<rect x="421" y="607" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="457.0" y="624.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">0</text>
</g>
<g id="key-decimal" data-control="key-decimal" aria-label="Decimal point"><title>Decimal point</title>
<rect x="507" y="607" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="543.0" y="624.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-number">.</text>
</g>
<g id="key-cancel" data-control="key-cancel" aria-label="CANCEL"><title>CANCEL</title>
<rect x="593" y="607" width="72" height="35" rx="7" fill="#f7f9fa" stroke="#afc0ca" stroke-width="1.1"/>
<text x="629.0" y="624.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="key-label">CANCEL</text>
</g>
<g id="key-silence" data-control="key-silence" aria-label="Silence"><title>Silence</title>
<rect x="276" y="486" width="43" height="35" rx="7" fill="#eee4d7" stroke="#cdb79d" stroke-width="1.1"/>
<text x="297.5" y="503.5" fill="#664f36" text-anchor="middle" dominant-baseline="central" class="micro-key">SILENCE</text>
</g>
<g id="key-options" data-control="key-options" aria-label="Options"><title>Options</title>
<rect x="276" y="527" width="43" height="35" rx="7" fill="#f6f8f9" stroke="#aebec7" stroke-width="1.1"/>
<text x="297.5" y="544.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="micro-key">OPTIONS</text>
</g>
<g id="key-system-on" data-control="key-system-on" aria-label="System on"><title>System on</title>
<rect x="681" y="486" width="43" height="35" rx="7" fill="#f6f8f9" stroke="#aebec7" stroke-width="1.1"/>
<text x="702.5" y="503.5" fill="#283e4b" text-anchor="middle" dominant-baseline="central" class="micro-key">POWER</text>
</g>
</g></svg>
`;
