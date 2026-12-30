/* =========================================================
   Vintage Watch — ساعة الواجهة
   - عقارب تعرض الوقت الحقيقي + نافذة التاريخ
   - صوت جكجكة مُولَّد في المتصفح (بدون ملفات صوت) يعمل باستمرار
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
  const dateEl = document.getElementById('clockDate');
  const ticks = document.getElementById('clockTicks');
  const soundBtn = document.getElementById('soundBtn');
  const soundLabel = document.getElementById('soundLabel');

  /* ---------------- تدريجات الدقائق ---------------- */
  if (ticks) {
    for (let i = 0; i < 60; i++) {
      const isHour = i % 5 === 0;
      const a = i * 6 * Math.PI / 180;
      const r1 = isHour ? 135 : 143;
      const r2 = 153;
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', (CX + r1 * Math.sin(a)).toFixed(2));
      l.setAttribute('y1', (CY - r1 * Math.cos(a)).toFixed(2));
      l.setAttribute('x2', (CX + r2 * Math.sin(a)).toFixed(2));
      l.setAttribute('y2', (CY - r2 * Math.cos(a)).toFixed(2));
      l.setAttribute('stroke', isHour ? '#33291c' : '#6f5e45');
      l.setAttribute('stroke-width', isHour ? '4' : '1.5');
      l.setAttribute('stroke-linecap', 'round');
      ticks.appendChild(l);
    }
  }

  /* ---------------- الوقت الحقيقي على العقارب ---------------- */
  let lastDay = -1;
  function setClockTime(d) {
    const s = d.getSeconds();
    const m = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + m / 60;
    if (hourHand) hourHand.style.transform = 'rotate(' + (h * 30).toFixed(2) + 'deg)';
    if (minHand) minHand.style.transform = 'rotate(' + (m * 6).toFixed(2) + 'deg)';
    if (secHand) secHand.style.transform = 'rotate(' + (s * 6).toFixed(2) + 'deg)';
    if (dateEl && d.getDate() !== lastDay) {
      lastDay = d.getDate();
      dateEl.textContent = String(lastDay);
    }
  }

  /* ---------------- صوت الجكجكة (Web Audio) ---------------- */
  let ac = null, master = null, soundOn = true, running = false;
  try { soundOn = localStorage.getItem('vw_clock_sound') !== '0'; } catch (e) {}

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
    running = ac.state === 'running';
    return true;
  }

  function playTick(isTock) {
    if (!soundOn || !ac) return;
    if (ac.state === 'suspended') {
      // نحاول إعادة التشغيل (ينجح بعد أول تفاعل من الزائر)
      try { ac.resume().catch(function () {}); } catch (e) {}
      return;
    }
    if (ac.state !== 'running') return;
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
    running = true;
  }

  function updateSoundUi() {
    if (soundBtn) soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundLabel) soundLabel.textContent = soundOn ? 'صوت الجكجكة: مفتوح' : 'صوت الجكجكة: مغلق';
  }

  function setSound(v) {
    soundOn = !!v;
    try { localStorage.setItem('vw_clock_sound', soundOn ? '1' : '0'); } catch (e) {}
    updateSoundUi();
    if (soundOn && ensureAudio()) playTick(false);
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      setSound(!soundOn);
    });
  }

  // المتصفح لا يسمح بالصوت قبل أول تفاعل: نشغّل الصوت تلقائياً عند أول لمسة/ضغطة/تمرير،
  // ثم يبقى شغالاً باستمرار في كل الصفحة طالما الزر «مفتوح».
  function unlockAudio() {
    if (!soundOn) return;
    if (ensureAudio() && ac && ac.state === 'running') {
      removeUnlockListeners();
      playTick(false);
    }
  }
  function removeUnlockListeners() {
    document.removeEventListener('pointerdown', unlockAudio, true);
    document.removeEventListener('keydown', unlockAudio, true);
    document.removeEventListener('touchstart', unlockAudio, true);
    document.removeEventListener('wheel', unlockAudio, true);
  }
  document.addEventListener('pointerdown', unlockAudio, true);
  document.addEventListener('keydown', unlockAudio, true);
  document.addEventListener('touchstart', unlockAudio, true);
  document.addEventListener('wheel', unlockAudio, { capture: true, passive: true });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) unlockAudio();
  });

  /* ---------------- دورة التكة كل ثانية (تعمل دائماً) ---------------- */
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

  /* ---------------- البداية ---------------- */
  updateSoundUi();
  if (soundOn) ensureAudio(); // يبدأ محاولة التشغيل فوراً؛ المتصفح يفعّله عند أول تفاعل
  scheduleTicks();
  initDust();
})();
