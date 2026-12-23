/* Alarm game engine: scripted patients, alarms calculated from whatever limits win.
   Simulated, education only. Mock patient data. Tones are generic, not device recordings. */
window.ALSIM = (function () {
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function lerp(pts, m) { for (var i = 1; i < pts.length; i++) if (m <= pts[i][0]) { var a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (m - a[0]) / (b[0] - a[0]); } return pts[pts.length - 1][1]; }
  var N = 241;
  /* One patient = one scripted four hours. cfg: start (min), onset, hr/map curves, jitter, y ranges. */
  function make(cfg) {
  var ONSET = cfg.onset, START = cfg.start, GOAL = 65, HR = [], MAP = [], lost = -1, YH = cfg.yh, YM = cfg.ym;
  (function () {
    var r = rng(cfg.seed);
    for (var m = 0; m < N; m++) {
      var h = cfg.jh * (9 * Math.sin(m / 4.1) + 6 * Math.sin(m / 1.9 + 1) + (r() - .5) * 8), k = m < ONSET ? 1 : Math.max(.22, 1 - (m - ONSET) / 45), c = 17 * cfg.jh;
      HR.push(Math.round(lerp(cfg.hr, m) + Math.max(-c, Math.min(c, h)) * k));
      MAP.push(Math.round(lerp(cfg.map, m) + cfg.jm * (Math.sin(m / 3.3) * 1.6 + (r() - .5) * 2) * (m < ONSET ? 1 : .5)));
    }
  })();
  for (var i = ONSET; i < N; i++) if (MAP[i] < GOAL) { lost = i; break; }
  function clock(m) { var t = START + m, h = Math.floor(t / 60), n = t % 60; return ('0' + h).slice(-2) + ('0' + n).slice(-2); }
  function out(L, m, hr, mp) { hr = hr == null ? HR[m] : hr; mp = mp == null ? MAP[m] : mp; var o = []; if (hr > L.hh) o.push('hh'); if (hr < L.hl) o.push('hl'); if (mp < L.ml) o.push('ml'); return o; }
  /* One alarm = one crossing. It has to be back in range 2 minutes before it can fire again. */
  function run(L, stop) {
    var ev = [], live = {}, back = {}, end = stop == null ? N - 1 : stop;
    for (var m = 0; m <= end; m++) { var o = out(L, m);
      ['hh', 'hl', 'ml'].forEach(function (k) { if (o.indexOf(k) >= 0) { if (!live[k]) { live[k] = 1; ev.push({ m: m, k: k, real: m >= ONSET && k !== 'hl' }); } back[k] = 0; } else if (live[k] && ++back[k] >= 2) live[k] = 0; }); }
    var nu = ev.filter(function (e) { return !e.real; }).length, fr = ev.filter(function (e) { return e.real; })[0] || null;
    return { ev: ev, total: ev.length, noise: nu, first: fr, nth: fr ? ev.indexOf(fr) + 1 : null, late: fr ? fr.m - lost : null };
  }
  /* ---------- timeline SVG ---------- */
  function timeline(L, res, o) {
    o = o || {}; var W = 1018, H = o.h || 250, l = 46, rt = 12, top = 8, tk = 30, ph = (H - tk - 24 - top - 10) / 2, X = function (m) { return l + (W - l - rt) * m / (N - 1); };
    var y1 = function (v) { return top + ph * (1 - (Math.max(YH[0], Math.min(YH[1], v)) - YH[0]) / (YH[1] - YH[0])); }, y2 = function (v) { return top + ph + 10 + ph * (1 - (Math.max(YM[0], Math.min(YM[1], v)) - YM[0]) / (YM[1] - YM[0])); };
    var path = function (A, y, a, b) { for (var s = '', m = a; m <= b; m++) s += (m === a ? 'M' : 'L') + X(m).toFixed(1) + ' ' + y(A[m]).toFixed(1); return s; };
    var end = o.now == null ? N - 1 : o.now, s = '<svg class="tl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Heart rate, MAP and alarms over the four hours">';
    if (o.debrief && (res.go == null || res.go > lost)) { s += '<rect x="' + X(lost) + '" y="' + top + '" width="' + (X(res.go != null ? Math.max(lost, res.go) : N - 1) - X(lost)) + '" height="' + (ph * 2 + 10) + '" class="und"/>';
      s += '<text x="' + (X(lost) + 6) + '" y="' + (top + ph + 24) + '" class="uL">MAP under goal</text>'; }
    [0, 60, 120, 180, 240].forEach(function (m) { s += '<line x1="' + X(m) + '" x2="' + X(m) + '" y1="' + top + '" y2="' + (H - 20) + '" class="gr"/><text x="' + X(m) + '" y="' + (H - 5) + '" class="ax" text-anchor="' + (m ? m === 240 ? 'end' : 'middle' : 'start') + '">' + clock(m) + '</text>'; });
    s += '<text x="0" y="' + (top + 14) + '" class="lb">HR</text><text x="0" y="' + (top + ph + 24) + '" class="lb">MAP</text><text x="0" y="' + (H - 34) + '" class="lb">Alarms</text>';
    [[L.hh, y1, -3], [L.hl, y1, 12], [L.ml, y2, 12]].forEach(function (q) { var off = q[1] === y1 && (q[0] < YH[0] ? 1 : q[0] > YH[1] ? 2 : 0), y = q[1](q[0]); if (!off) s += '<line x1="' + l + '" x2="' + (W - rt) + '" y1="' + y + '" y2="' + y + '" class="lim"/>'; s += '<text x="' + (W - rt) + '" y="' + (off === 2 ? y + 10 : off ? y : y + q[2]) + '" class="ll" text-anchor="end">' + q[0] + (off ? ' is off the chart ' + (off === 2 ? '↑' : '↓') : '') + '</text>'; });
    var cut = res.go != null ? res.go : end; s += '<path d="' + path(HR, y1, 0, cut) + '" class="hr"/><path d="' + path(MAP, y2, 0, cut) + '" class="mp"/>'; if (cut < end) s += '<path d="' + path(HR, y1, cut, end) + '" class="hr if"/><path d="' + path(MAP, y2, cut, end) + '" class="mp if"/><text x="' + (X(cut) + 8) + '" y="' + (top + ph + 24) + '" class="ax">If nobody had gone</text>';
    res.ev.forEach(function (e) { if (e.m <= cut) s += '<line x1="' + X(e.m) + '" x2="' + X(e.m) + '" y1="' + (H - 47) + '" y2="' + (H - 25) + '" class="' + (o.debrief ? (e.real ? 'tr' : 'tn') : 'tn') + '"/>'; });
    if (res.go != null) s += '<line x1="' + X(res.go) + '" x2="' + X(res.go) + '" y1="' + top + '" y2="' + (H - 20) + '" class="go"/><text x="' + (X(res.go) - 5) + '" y="' + (top + 12) + '" class="gl" text-anchor="end">You went · ' + clock(res.go) + '</text>';
    return s + '</svg>';
  }
  return { N: N, ONSET: ONSET, LOST: lost, HR: HR, MAP: MAP, clock: clock, out: out, run: run, timeline: timeline };
  }
  /* ---------- sound ---------- */
  var ac = null, mute = false;
  function tone(f, t, d) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + .02); g.gain.setValueAtTime(.32, t + d - .04); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); }
  function wake() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; } }
  function beep(two) { if (mute || !ac) return; var t = ac.currentTime + .01; tone(880, t, .17); tone(660, t + .2, .17); if (two) { tone(880, t + .45, .17); tone(660, t + .65, .17); } }
  /* ---------- waveforms: AF ECG, arterial line, pleth ---------- */
  function g(x, m, s) { return Math.exp(-((x - m) * (x - m)) / (2 * s * s)); }
  function screen(cv, get, af) {
    var c = cv.getContext('2d'), W = 0, H = 0, raf = 0, last = null, t = 0, px = 0, py = [], beats = [-.6, .001], dead = false, WIN = 6, r = rng(5);
    function size() { var d = window.devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); py = []; px = t % WIN / WIN * W; }
    function val(ch) {
      var b = beats[beats.length - 1], p = beats[beats.length - 2] || b - .5, s = t - b, pr = t - p;
      if (ch === 0) return (af ? .045 * Math.sin(t * 38) + .035 * Math.sin(t * 51 + 1) : .13 * g(step.nx - t, .13, .024)) + g(s, .05, .011) - .22 * g(s, .078, .012) + .2 * g(s, .27, .04);
      var a = ch === 1 ? .14 : .2, f = function (x) { x -= a; if (x < 0) return 0; return x < .09 ? Math.sin(Math.PI / 2 * x / .09) : Math.exp(-(x - .09) / .24) + (ch === 1 ? .13 : .07) * g(x, .27, .03); };
      return Math.max(f(s), f(pr) * (s < a ? 1 : Math.exp(-(s - a) / .04)));
    }
    function step(dt) {
      t += dt; var v = get();
      if (t >= (step.nx || 0)) { beats.push(t); if (beats.length > 4) beats.shift(); step.nx = t + 60 / v.hr * (af ? .72 + r() * .56 : .985 + r() * .03); }
      var x = t % WIN / WIN * W;
      if (x < px) { px = 0; py = []; }
      c.fillStyle = '#000'; c.fillRect(x, 0, 18, H);
      var amp = Math.max(.35, Math.min(1, (v.map - 20) / 55)), B = [H * .27, H * .66, H * .97], A = [H * .22, H * .27 * amp, H * .2], C = ['#3BE03B', '#FF4B4B', '#4FD8E8'];
      for (var k = 0; k < 3; k++) { var y = B[k] - val(k) * A[k]; if (py[k] != null) { c.strokeStyle = C[k]; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py[k]); c.lineTo(x, y); c.stroke(); } py[k] = y; }
      px = x;
    }
    function loop(ts) { if (dead) return; if (last == null) last = ts; var d = Math.min(.05, (ts - last) / 1000); last = ts; if (W !== cv.clientWidth) size(); for (var i = 0; i < 6; i++) step(d / 6); raf = requestAnimationFrame(loop); }
    step.nx = .7; size(); raf = requestAnimationFrame(loop);
    return function () { dead = true; cancelAnimationFrame(raf); };
  }
  /* Unit view tones, one per device type. Generic. */
  function dev(k) { if (mute || !ac) return; var t = ac.currentTime + .01; ({ pump: [[520, 0], [520, .22]], bed: [[700, 0], [930, .16], [700, .32]], vent: [[390, 0], [390, .16], [390, .32], [520, .5]], red: [[1050, 0], [1050, .13], [1050, .26], [1050, .39]] })[k].forEach(function (n) { tone(n[0], t + n[1], .12); }); }
  var P = {
    1: make({ start: 480, onset: 120, seed: 77, jh: 1, jm: 1, yh: [80, 155], ym: [45, 80], hr: [[0, 110], [120, 110], [150, 122], [165, 131], [195, 143], [240, 145]], map: [[0, 73], [120, 73], [150, 70], [170, 66], [182, 62], [200, 58], [215, 55], [240, 54]] }),
    3: make({ start: 1140, onset: 120, seed: 21, jh: .5, jm: 2.6, yh: [55, 125], ym: [50, 92], hr: [[0, 80], [120, 80], [150, 90], [170, 99], [200, 112], [240, 118]], map: [[0, 82], [120, 82], [150, 77], [170, 71], [185, 65], [205, 61], [240, 59]] })
  };
  return { P: P, wake: wake, beep: beep, dev: dev, screen: screen, mute: function (v) { if (v != null) mute = v; return mute; } };
})();
