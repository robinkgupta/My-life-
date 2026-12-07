/* Birthday Surprise – vanilla JS, no dependencies */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Content (edit captions here) ---------- */
  const CAPTIONS = [
    'Where it all began', 'Your beautiful smile', 'Just us', 'A day I treasure', 'Pure happiness',
    'My favourite view', 'Laughing together', 'A moment to remember', 'Always by your side', 'Forever and always'
  ];
  const REASONS = [
    ['😊', 'Your beautiful smile.'], ['💖', 'The happiness you bring into my life.'], ['🥰', 'Your cute little expressions.'],
    ['✨', 'The way you make ordinary moments special.'], ['🌹', 'Your kindness and beautiful heart.'],
    ['🌟', 'Your dreams and determination.'], ['🕊️', 'The peace I feel when talking to you.'],
    ['🧸', 'Your adorable nature.'], ['📸', 'The beautiful memories we share.'], ['❤️', 'Simply because you are YOU. ❤️']
  ];
  const WISH = 'May every wish in your heart come true, today and always. ✨';

  /* ---------- Ambient floating hearts & petals ---------- */
  (function ambient() {
    const box = $('ambient');
    if (!box || reduceMotion) return;
    const items = ['❤', '💗', '🌸', '🌹', '💕'];
    const count = window.innerWidth < 600 ? 10 : 18; // keep light on phones
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'float';
      s.textContent = items[i % items.length];
      s.style.left = Math.random() * 100 + '%';
      s.style.fontSize = 14 + Math.random() * 20 + 'px';
      s.style.animationDuration = 9 + Math.random() * 10 + 's';
      s.style.animationDelay = -Math.random() * 14 + 's';
      s.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
      s.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg');
      box.appendChild(s);
    }
  })();

  /* ---------- Canvas particles (confetti + heart bursts) ---------- */
  const canvas = $('fx'), ctx = canvas.getContext('2d');
  let parts = [], running = false, W = 0, H = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize); resize();
  const COLORS = ['#ff6b8b', '#f4a6b8', '#ffd1dc', '#d9a38f', '#ffffff', '#d63a5e'];

  function burst(mode, n) {
    if (reduceMotion) n = Math.floor(n / 3);
    n = Math.min(n, window.innerWidth < 600 ? 70 : 120);
    for (let i = 0; i < n; i++) {
      const heart = mode === 'hearts' || (mode === 'mix' && i % 2);
      const fromTop = mode !== 'explode';
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7;
      parts.push({
        x: fromTop ? Math.random() * W : W / 2, y: fromTop ? -20 : H / 2,
        vx: fromTop ? (Math.random() - .5) * 3 : Math.cos(a) * sp,
        vy: fromTop ? 2 + Math.random() * 4 : Math.sin(a) * sp,
        g: fromTop ? .05 : .12, size: 10 + Math.random() * 16, heart: heart || !fromTop,
        c: COLORS[(Math.random() * COLORS.length) | 0], r: Math.random() * 6, vr: (Math.random() - .5) * .3, life: 1
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.y < H + 30 && p.life > 0);
    for (const p of parts) {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= .004;
      ctx.save(); ctx.globalAlpha = Math.max(p.life, 0); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.heart) { ctx.font = p.size + 'px serif'; ctx.textAlign = 'center'; ctx.fillText('❤', 0, 0); }
      else ctx.fillRect(-p.size / 4, -p.size / 2, p.size / 2, p.size);
      ctx.restore();
    }
    if (parts.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, W, H); }
  }

  /* ---------- Music (graceful if file missing) ---------- */
  const bgm = $('bgm'), musicBtn = $('musicBtn');
  let musicOK = true;
  function setMusicUI(on) {
    musicBtn.textContent = on ? '🎵 Music ON' : '🎵 Music OFF';
    musicBtn.setAttribute('aria-pressed', String(on));
  }
  function startMusic() {
    if (!musicOK) return;
    try {
      const p = bgm.play();
      if (p && p.then) p.then(() => setMusicUI(true)).catch(() => setMusicUI(false));
    } catch (e) { setMusicUI(false); }
  }
  bgm.querySelector('source').addEventListener('error', () => {
    musicOK = false; musicBtn.textContent = '🎵 No music file'; musicBtn.disabled = true; musicBtn.style.opacity = .6;
  });
  musicBtn.addEventListener('click', () => {
    if (!musicOK) return;
    if (bgm.paused) startMusic(); else { bgm.pause(); setMusicUI(false); }
  });

  /* ---------- Opening ---------- */
  $('openBtn').addEventListener('click', () => {
    startMusic();
    $('intro').classList.add('leaving');
    $('site').classList.remove('hidden');
    window.scrollTo(0, 0);
    burst('mix', 110);
    setTimeout(() => { $('intro').hidden = true; }, 850);
  });

  /* ---------- Make a wish ---------- */
  $('wishBtn').addEventListener('click', () => {
    const w = $('wishText'); w.textContent = WISH; w.classList.add('show');
    burst('hearts', 60);
    document.querySelectorAll('.candles i').forEach((f) => { f.style.opacity = 1; });
  });

  /* ---------- Gallery ---------- */
  const grid = $('grid'), photos = [];
  for (let i = 1; i <= 10; i++) {
    const fig = document.createElement('figure'); fig.className = 'card'; fig.tabIndex = 0;
    fig.setAttribute('role', 'button'); fig.setAttribute('aria-label', 'Open photo ' + i);
    const frame = document.createElement('div'); frame.className = 'frame';
    const img = new Image();
    img.src = 'images/photo' + i + '.jpg'; img.alt = CAPTIONS[i - 1]; img.loading = 'lazy'; img.decoding = 'async';
    img.addEventListener('error', () => { img.remove(); frame.classList.add('missing'); });
    frame.appendChild(img);
    const cap = document.createElement('figcaption'); cap.textContent = CAPTIONS[i - 1];
    fig.append(frame, cap); grid.appendChild(fig);
    photos.push({ src: img.src, cap: CAPTIONS[i - 1] });
    const idx = i - 1;
    fig.addEventListener('click', () => openLB(idx));
    fig.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLB(idx); } });
  }

  /* ---------- Lightbox ---------- */
  const lb = $('lightbox'), lbImg = $('lbImg'), lbCap = $('lbCap');
  let cur = 0, touchX = null;
  function showLB() {
    lbImg.onerror = () => { lbImg.removeAttribute('src'); lbImg.alt = 'Photo not added yet'; };
    lbImg.src = photos[cur].src; lbImg.alt = photos[cur].cap; lbCap.textContent = photos[cur].cap;
  }
  function openLB(i) { cur = i; showLB(); lb.hidden = false; document.body.style.overflow = 'hidden'; $('lbClose').focus(); }
  function closeLB() { lb.hidden = true; document.body.style.overflow = ''; }
  function step(d) { cur = (cur + d + photos.length) % photos.length; showLB(); }
  $('lbClose').addEventListener('click', closeLB);
  $('lbPrev').addEventListener('click', () => step(-1));
  $('lbNext').addEventListener('click', () => step(1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLB(); });
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX; touchX = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLB(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
  });

  /* ---------- Letter ---------- */
  const paper = $('paper'), env = $('envelope');
  function toggleLetter() {
    const open = paper.hidden;
    paper.hidden = !open; env.setAttribute('aria-expanded', String(open));
    $('letterBtn').textContent = open ? 'Close Letter 💌' : 'Open My Heart 💌';
    if (open) { burst('hearts', 30); setTimeout(() => paper.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150); }
  }
  $('letterBtn').addEventListener('click', toggleLetter);
  env.addEventListener('click', toggleLetter);

  /* ---------- Reasons ---------- */
  const list = $('reasonList');
  REASONS.forEach(([icon, text]) => {
    const d = document.createElement('div'); d.className = 'reason';
    d.innerHTML = '<span class="ic" aria-hidden="true"></span><p></p>';
    d.firstChild.textContent = icon; d.lastChild.textContent = text; list.appendChild(d);
  });

  /* ---------- Scroll reveal ---------- */
  const targets = document.querySelectorAll('.card, .reason');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .15 });
    targets.forEach((t) => io.observe(t));
  } else targets.forEach((t) => t.classList.add('in'));

  /* ---------- Secret surprise ---------- */
  const love = $('love');
  $('secretBtn').addEventListener('click', () => {
    love.hidden = false; document.body.style.overflow = 'hidden';
    burst('explode', 120); setTimeout(() => burst('hearts', 70), 400);
  });
  $('hugBtn').addEventListener('click', () => {
    const h = $('hug'); h.hidden = false;
    h.querySelectorAll('span').forEach((s) => { s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; });
    setTimeout(() => burst('hearts', 50), 1200);
  });
  $('closeLove').addEventListener('click', () => {
    love.hidden = true; $('hug').hidden = true; document.body.style.overflow = '';
    $('final').scrollIntoView({ behavior: 'smooth' });
  });
})();
