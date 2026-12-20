/* =========================================================
 * Effects … お祝い演出（Canvas の かみふぶき・はなび・コインのあめ）
 *   Effects.celebrate('small' | 'big' | 'mega')  まとめて おいわい
 *   Effects.confetti({ x, y, count, spread, power, colors })
 *   Effects.fireworks(回数)   Effects.coinRain(数)
 *   Effects.burstAt(要素)     ボタンなどの いちから はじける
 *   Effects.bigText('ステージ クリア！')  まんなかに 大きな もじ
 *   Effects.notify('<b>…</b>')  うえから おしらせ（じゅんばんに ひょうじ）
 * 「うごきを へらす」せってい の パソコン・タブレットでは かずを へらします。
 * ========================================================= */
window.Effects = (function () {
  'use strict';

  const COLORS = ['#ff5fa2', '#ffd23f', '#3db4ff', '#4cd07d', '#9a6bff', '#ff8a3d', '#ffffff'];
  const GOLD = ['#ffd23f', '#ffe98a', '#ffb800', '#fff6c7', '#ff9f1c'];
  const MAX_PARTS = 700;
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const scale = reduced ? 0.3 : 1;

  let canvas = null, g = null, parts = [], raf = 0, last = 0, W = 0, H = 0;

  function ensure() {
    if (canvas) return true;
    canvas = document.createElement('canvas');
    canvas.className = 'fx-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    g = canvas.getContext('2d');
    if (!g) return false;
    resize();
    window.addEventListener('resize', resize);
    return true;
  }
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const rnd = function (a, b) { return a + Math.random() * (b - a); };
  const pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  function add(p) {
    if (parts.length >= MAX_PARTS) parts.shift();
    parts.push(p);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }

  function star(cx, cy, r) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    g.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.life -= dt;
      p.vy += p.grav * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      if (p.flutter) p.vx += Math.sin(p.t * 6 + p.seed) * 30 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt; p.t += dt;
      if (p.life <= 0 || p.y > H + 60) { parts.splice(i, 1); continue; }
      g.save();
      g.globalAlpha = Math.max(0, Math.min(1, p.life / 0.6));
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.color;
      if (p.shape === 'rect') { g.scale(1, Math.cos(p.t * 8 + p.seed)); g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); }
      else if (p.shape === 'circle') { g.beginPath(); g.arc(0, 0, p.size / 3, 0, Math.PI * 2); g.fill(); }
      else if (p.shape === 'star') { star(0, 0, p.size / 2); }
      else if (p.shape === 'spark') { g.fillRect(-p.size, -1.5, p.size * 2, 3); }
      else if (p.shape === 'text') { g.font = p.size + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.text, 0, 0); }
      g.restore();
    }
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = 0; g.clearRect(0, 0, W, H); }
  }

  /** かみふぶき（x, y は がめんの わりあい 0〜1） */
  function confetti(o) {
    if (!ensure()) return;
    o = o || {};
    const count = Math.round((o.count || 120) * scale);
    const x = (o.x == null ? 0.5 : o.x) * W;
    const y = (o.y == null ? 0.6 : o.y) * H;
    const spread = (o.spread || 70) * Math.PI / 180;
    const angle = (o.angle == null ? -90 : o.angle) * Math.PI / 180;
    const power = o.power || 900;
    const colors = o.colors || COLORS;
    const shapes = o.shapes || ['rect', 'rect', 'circle', 'star'];
    for (let i = 0; i < count; i++) {
      const a = angle + rnd(-spread / 2, spread / 2);
      const v = power * rnd(0.45, 1);
      add({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav: 900, drag: 0.965,
        rot: rnd(0, 6.28), vr: rnd(-10, 10), size: rnd(8, 15), color: pick(colors), shape: pick(shapes),
        life: rnd(2.2, 3.6), t: 0, seed: rnd(0, 6.28), flutter: true, delay: (o.delay || 0) + rnd(0, 0.08) });
    }
  }

  /** はなび 1つ */
  function burst(x, y, colors, n, delay) {
    if (!ensure()) return;
    n = Math.round((n || 60) * scale);
    colors = colors || COLORS;
    const base = pick(colors);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-0.05, 0.05);
      const v = rnd(220, 420);
      add({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav: 260, drag: 0.94,
        rot: a, vr: 0, size: rnd(5, 9), color: Math.random() < 0.6 ? base : pick(colors), shape: i % 3 ? 'spark' : 'star',
        life: rnd(1.0, 1.6), t: 0, seed: 0, flutter: false, delay: delay || 0 });
    }
  }

  function fireworks(times, colors) {
    if (!ensure()) return;
    times = Math.max(1, Math.round((times || 5) * (reduced ? 0.5 : 1)));
    for (let i = 0; i < times; i++) burst(rnd(0.15, 0.85) * W, rnd(0.15, 0.45) * H, colors, 70, i * 0.28);
  }

  function coinRain(n) {
    if (!ensure()) return;
    n = Math.round((n || 40) * scale);
    for (let i = 0; i < n; i++) {
      add({ x: rnd(0, W), y: rnd(-120, -20), vx: rnd(-30, 30), vy: rnd(150, 300), grav: 500, drag: 0.99,
        rot: rnd(-0.5, 0.5), vr: rnd(-3, 3), size: rnd(26, 40), color: '#000', shape: 'text', text: Math.random() < 0.85 ? '🪙' : '✨',
        life: 3.5, t: 0, seed: 0, flutter: false, delay: rnd(0, 1.2) });
    }
  }

  /** 画面の 要素の いちから はじける（ボタンを おしたとき など） */
  function burstAt(el, colors) {
    if (!el || !ensure()) return;
    const r = el.getBoundingClientRect();
    confetti({ x: (r.left + r.width / 2) / W, y: (r.top + r.height / 2) / H, count: 45, spread: 360, power: 520, colors: colors });
  }

  function celebrate(level, colors) {
    if (level === 'small') {
      confetti({ x: 0.5, y: 0.55, count: 70, spread: 100, power: 800, colors: colors });
    } else if (level === 'big') {
      confetti({ x: 0.15, y: 0.95, angle: -65, spread: 45, count: 110, power: 1250, colors: colors });
      confetti({ x: 0.85, y: 0.95, angle: -115, spread: 45, count: 110, power: 1250, colors: colors });
      confetti({ x: 0.5, y: 0.5, count: 60, spread: 360, power: 600, colors: colors, delay: 0.25 });
    } else {
      celebrate('big', colors);
      fireworks(6, colors);
      confetti({ x: 0.5, y: -0.05, angle: 90, spread: 160, count: 150, power: 300, colors: colors, delay: 0.6 });
    }
  }

  // ---------- 大きな もじ ----------
  function bigText(text, cls) {
    const el = document.createElement('div');
    el.className = 'fx-bigtext ' + (cls || '');
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1900);
  }

  // ---------- おしらせ（じゅんばん） ----------
  const queue = [];
  let showing = false;
  function notify(html, cls) {
    queue.push({ html: html, cls: cls || '' });
    if (!showing) nextNotify();
  }
  function nextNotify() {
    const item = queue.shift();
    if (!item) { showing = false; return; }
    showing = true;
    let box = document.getElementById('fx-notify');
    if (!box) { box = document.createElement('div'); box.id = 'fx-notify'; document.body.appendChild(box); }
    box.className = 'fx-notify ' + item.cls;
    box.innerHTML = item.html;
    void box.offsetWidth;
    box.classList.add('show');
    setTimeout(function () {
      box.classList.remove('show');
      setTimeout(nextNotify, 350);
    }, 2600);
  }

  return {
    COLORS: COLORS, GOLD: GOLD,
    confetti: confetti, burst: burst, fireworks: fireworks, coinRain: coinRain,
    burstAt: burstAt, celebrate: celebrate, bigText: bigText, notify: notify
  };
})();
