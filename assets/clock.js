/* =========================================================
   Vintage Watch — ساعة الواجهة التفاعلية
   - عقارب تعرض الوقت الحقيقي
   - صوت جكجكة مُولَّد في المتصفح (بدون ملفات صوت)
   - لعبة «صيّاد الزمن» داخل الساعة
   - غبار ذهبي متحرك خلف الواجهة
   ========================================================= */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const CX = 200, CY = 206;
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clockRoot = document.getElementById('heroClock');

  /* ---------------- الخلفية المتحركة: غبار ذهبي ---------------- */
  function initDust() {
    const canvas = document.getElementById('heroDust');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const hero = canvas.closest ? canvas.closest('.hero') : null;
    let W = 0, H = 0, parts = [], raf = 0, visible = true;

    function seed() {
      const n = Math.max(24, Math.min(64, Math.round(W * H / 24000)));
      parts = [];
      for (let i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 0.6 + Math.random() * 1.7,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -(0.06 + Math.random() * 0.28),
          ph: Math.random() * Math.PI * 2,
          sp: 0.4 + Math.random() * 1.1,
          big: Math.random() < 0.12
        });
      }
    }
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }
    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      const t = now / 1000;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -14) { p.y = H + 12; p.x = Math.random() * W; }
        if (p.x < -14) p.x = W + 12;
        else if (p.x > W + 14) p.x = -12;
        const a = 0.16 + 0.5 * (0.5 + 0.5 * Math.sin(t * p.sp + p.ph));
        const rr = p.big ? p.r * 1.8 : p.r;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr * 4);
        g.addColorStop(0, 'rgba(240, 220, 170, ' + a.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(240, 220, 170, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rr * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function loop(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    }
    function start() {
      if (raf || !visible || document.hidden || REDUCED) return;
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    resize();
    window.addEventListener('resize', function () {
      resize();
      if (REDUCED) draw(0);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });
    if ('IntersectionObserver' in window && hero) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else stop();
      }, { rootMargin: '80px' }).observe(hero);
    }
    if (REDUCED) draw(0);
    else start();
  }

  if (!clockRoot) {
    initDust();
    return;
  }

  const hourHand = document.getElementById('clockHour');
  const minHand = document.getElementById('clockMin');
  const secHand = document.getElementById('clockSec');
  const ticks = document.getElementById('clockTicks');
  const gameLayer = document.getElementById('clockGameLayer');
  const timeRing = document.getElementById('clockTimeRing');
  const gameBtn = document.getElementById('gameBtn');
  const soundBtn = document.getElementById('soundBtn');
  const soundLabel = document.getElementById('soundLabel');
  const statusEl = document.getElementById('clockStatus');
  const hudScore = document.getElementById('hudScore');
  const hudTime = document.getElementById('hudTime');
  const hudBest = document.getElementById('hudBest');

  /* ---------------- تدريجات الدقائق ---------------- */
  if (ticks) {
    for (let i = 0; i < 60; i++) {
      const isHour = i % 5 === 0;
      const a = i * 6 * Math.PI / 180;
      const r1 = isHour ? 143 : 150;
      const r2 = 161;
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', (CX + r1 * Math.sin(a)).toFixed(2));
      l.setAttribute('y1', (CY - r1 * Math.cos(a)).toFixed(2));
      l.setAttribute('x2', (CX + r2 * Math.sin(a)).toFixed(2));
      l.setAttribute('y2', (CY - r2 * Math.cos(a)).toFixed(2));
      l.setAttribute('stroke', isHour ? '#33291c' : '#6f5e45');
      l.setAttribute('stroke-width', isHour ? '4.2' : '1.6');
      l.setAttribute('stroke-linecap', 'round');
      ticks.appendChild(l);
    }
  }

  /* ---------------- الوقت الحقيقي على العقارب ---------------- */
  function setClockTime(d) {
    const s = d.getSeconds();
    const m = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + m / 60;
    if (hourHand) hourHand.style.transform = 'rotate(' + (h * 30).toFixed(2) + 'deg)';
    if (minHand) minHand.style.transform = 'rotate(' + (m * 6).toFixed(2) + 'deg)';
    if (secHand) secHand.style.transform = 'rotate(' + (s * 6).toFixed(2) + 'deg)';
  }

  /* ---------------- صوت الجكجكة (Web Audio) ---------------- */
  let ac = null, master = null, soundOn = false, soundSaved = false;
  try { soundSaved = localStorage.getItem('vw_clock_sound') === '1'; } catch (e) {}

  function ensureAudio() {
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      try { ac = new Ctx(); } catch (e) { return false; }
      master = ac.createGain();
      master.gain.value = 0.5;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') {
      try { ac.resume().catch(function () {}); } catch (e) {}
    }
    return true;
  }

  function playTick(isTock) {
    if (!soundOn || !ac || ac.state !== 'running') return;
    const t = ac.currentTime + 0.002;
    // نقرة خشبية قصيرة
    const dur = 0.05;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 7);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isTock ? 1500 : 2300;
    bp.Q.value = 3.5;
    const ng = ac.createGain();
    ng.gain.value = isTock ? 0.4 : 0.5;
    src.connect(bp); bp.connect(ng); ng.connect(master);
    src.start(t);
    // جسم النغمة
    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isTock ? 340 : 560, t);
    osc.frequency.exponentialRampToValueAtTime(isTock ? 190 : 320, t + 0.055);
    const og = ac.createGain();
    og.gain.setValueAtTime(isTock ? 0.11 : 0.15, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(og); og.connect(master);
    osc.start(t); osc.stop(t + 0.09);
  }

  function playDing(type) {
    if (!soundOn || !ac || ac.state !== 'running') return;
    const t = ac.currentTime + 0.01;
    const notes = type === 'hit' ? [[880, 0, 0.14]]
      : type === 'miss' ? [[300, 0, 0.1]]
      : [[660, 0, 0.18], [990, 0.13, 0.3]];
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i];
      const f = n[0], start = t + n[1], len = n[2];
      const osc = ac.createOscillator();
      osc.type = type === 'miss' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(f, start);
      if (type === 'hit') osc.frequency.exponentialRampToValueAtTime(f * 1.5, start + 0.1);
      if (type === 'miss') osc.frequency.exponentialRampToValueAtTime(f * 0.55, start + 0.12);
      const g = ac.createGain();
      const vol = type === 'miss' ? 0.08 : 0.16;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + len);
      osc.connect(g); g.connect(master);
      osc.start(start); osc.stop(start + len + 0.02);
    }
  }

  function setSound(v) {
    soundOn = !!v;
    if (soundOn && ensureAudio()) playTick(false);
    try { localStorage.setItem('vw_clock_sound', soundOn ? '1' : '0'); } catch (e) {}
    if (soundBtn) soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundLabel) soundLabel.textContent = soundOn ? 'صوت الجكجكة: مفتوح' : 'صوت الجكجكة: مغلق';
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      soundSaved = true;
      setSound(!soundOn);
    });
  }

  // إذا كان الصوت محفوظاً كمفتوح، ابدأ به عند أول لمسة أو ضغطة زر
  if (soundSaved) {
    const firstGesture = function (e) {
      if (e.target && e.target.closest && e.target.closest('#soundBtn')) return;
      document.removeEventListener('pointerdown', firstGesture, true);
      document.removeEventListener('keydown', firstGesture, true);
      if (!soundOn) setSound(true);
    };
    document.addEventListener('pointerdown', firstGesture, true);
    document.addEventListener('keydown', firstGesture, true);
  }

  /* ---------------- دورة التكة كل ثانية ---------------- */
  function tickOnce() {
    const d = new Date();
    setClockTime(d);
    playTick(d.getSeconds() % 2 === 1);
  }
  function scheduleTicks() {
    tickOnce();
    const delay = 1000 - (Date.now() % 1000) + 12;
    setTimeout(scheduleTicks, delay);
  }

  /* ---------------- لعبة «صيّاد الزمن» ---------------- */
  const ROUND_MS = 30000;
  const POSITIONS = 12;
  const TRACK_R = 96;
  let gState = 'idle'; // idle | playing | over
  let score = 0, best = 0, roundStart = 0, gameEndAt = 0;
  let target = null, targetDeadline = 0, lastPos = -1, gameTimer = 0;
  try { best = parseInt(localStorage.getItem('vw_clock_best'), 10) || 0; } catch (e) { best = 0; }

  function setRing(pct) {
    if (!timeRing) return;
    timeRing.style.opacity = gState === 'playing' ? '1' : '0';
    timeRing.setAttribute('stroke-dashoffset', String((100 - pct * 100).toFixed(2)));
  }
  function setStatus(text, ok) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.toggle('is-ok', !!ok);
  }
  function removeTarget() {
    if (target && target.parentNode) target.parentNode.removeChild(target);
    target = null;
  }
  function spawnTarget() {
    if (!gameLayer) return;
    removeTarget();
    let i = Math.floor(Math.random() * POSITIONS);
    if (POSITIONS > 1 && i === lastPos) i = (i + 1 + Math.floor(Math.random() * (POSITIONS - 1))) % POSITIONS;
    lastPos = i;
    const a = i * (360 / POSITIONS) * Math.PI / 180;
    const x = CX + TRACK_R * Math.sin(a);
    const y = CY - TRACK_R * Math.cos(a);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'game-target');
    g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
    const hit = document.createElementNS(NS, 'circle');
    hit.setAttribute('class', 'gt-hit');
    hit.setAttribute('r', '28');
    const halo = document.createElementNS(NS, 'circle');
    halo.setAttribute('class', 'gt-halo');
    halo.setAttribute('r', '24');
    const ring = document.createElementNS(NS, 'circle');
    ring.setAttribute('class', 'gt-ring');
    ring.setAttribute('r', '18');
    const core = document.createElementNS(NS, 'circle');
    core.setAttribute('class', 'gt-core');
    core.setAttribute('r', '12');
    g.appendChild(hit); g.appendChild(halo); g.appendChild(ring); g.appendChild(core);
    gameLayer.appendChild(g);
    target = g;
    const elapsed = performance.now() - roundStart;
    const life = Math.max(820, 1550 - 680 * Math.min(1, elapsed / ROUND_MS));
    targetDeadline = performance.now() + life;
  }

  function gameTick() {
    if (gState !== 'playing') return;
    const now = performance.now();
    const left = gameEndAt - now;
    if (left <= 0) { endGame(); return; }
    setRing(left / ROUND_MS);
    if (hudTime) hudTime.textContent = String(Math.ceil(left / 1000));
    if (target && now >= targetDeadline) {
      playDing('miss');
      spawnTarget();
    }
  }

  function startGame() {
    if (gState === 'playing') return;
    gState = 'playing';
    score = 0;
    lastPos = -1;
    roundStart = performance.now();
    gameEndAt = roundStart + ROUND_MS;
    if (hudScore) hudScore.textContent = '0';
    if (hudTime) hudTime.textContent = String(Math.round(ROUND_MS / 1000));
    if (gameBtn) { gameBtn.disabled = true; gameBtn.textContent = 'اللعب جارٍ…'; }
    setStatus('ركّز… اضغط على النقطة الذهبية قبل أن تختفي.', true);
    setRing(1);
    spawnTarget();
    clearInterval(gameTimer);
    gameTimer = setInterval(gameTick, 80);
    gameTick();
  }

  function endGame() {
    gState = 'over';
    clearInterval(gameTimer);
    gameTimer = 0;
    removeTarget();
    setRing(0);
    if (hudTime) hudTime.textContent = '0';
    const isBest = score > best;
    if (isBest) {
      best = score;
      try { localStorage.setItem('vw_clock_best', String(best)); } catch (e) {}
    }
    if (hudBest) hudBest.textContent = String(best);
    if (gameBtn) { gameBtn.disabled = false; gameBtn.textContent = 'العب مرة أخرى'; }
    setStatus(isBest && score > 0
      ? 'رقم قياسي جديد! نتيجتك ' + score + ' نقطة.'
      : 'انتهى الوقت! نتيجتك ' + score + ' نقطة. أفضل نتيجة لك: ' + best + '.', true);
    playDing('end');
  }

  if (gameBtn) gameBtn.addEventListener('click', startGame);
  clockRoot.addEventListener('pointerdown', function (e) {
    if (gState !== 'playing' || !target) return;
    const hit = e.target && e.target.closest ? e.target.closest('.game-target') : null;
    if (!hit) return;
    e.preventDefault();
    score += 1;
    if (hudScore) hudScore.textContent = String(score);
    playDing('hit');
    spawnTarget();
  });

  /* ---------------- البداية ---------------- */
  if (hudBest) hudBest.textContent = String(best);
  if (hudTime) hudTime.textContent = String(Math.round(ROUND_MS / 1000));
  if (soundLabel) soundLabel.textContent = 'صوت الجكجكة: مغلق';

  scheduleTicks();
  initDust();
})();
