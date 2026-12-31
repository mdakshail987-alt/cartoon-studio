// ফিল্টার, স্ক্রিন ইফেক্ট, পার্টিকেল, ট্রানজিশন, ক্রোমা কী
'use strict';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function rr(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };

const FX = (() => {
  const FILTERS = {
    none: ['আসল', {}],
    warm: ['উষ্ণ', {sat: 115, tint: '#ff8a1e', amt: .22}],
    cool: ['শীতল', {sat: 105, tint: '#1e7bff', amt: .22}],
    vintage: ['পুরনো', {sat: 70, con: 92, bri: 106, tint: '#a8732e', amt: .3}],
    horror: ['ভৌতিক', {sat: 45, con: 135, bri: 68, tint: '#0d3b2a', amt: .35}],
    noir: ['সাদাকালো', {sat: 0, con: 135, bri: 95}]
  };
  const SCREEN = {
    glitch: 'গ্লিচ', vhs: 'VHS', rgb: 'RGB ভাঙন', shake: 'ক্যামেরা কাঁপুনি', pulse: 'জুম পালস', flash: 'ফ্ল্যাশ',
    vignette: 'ভিনিয়েট', rain: 'বৃষ্টি', snow: 'তুষার', sparks: 'আগুনের ফুলকি', confetti: 'কনফেটি',
    hearts: 'ভাসা হৃদয়', leaks: 'লাইট লিক', dust: 'ধুলোকণা', storm: 'ঝড় ও বজ্রপাত'
  };
  const TRANS = {
    none: 'নেই', fade: 'ফেড', wipe: 'ওয়াইপ', left: 'স্লাইড ←', right: 'স্লাইড →', up: 'স্লাইড ↑', down: 'স্লাইড ↓',
    zoomin: 'জুম ইন', zoomout: 'জুম আউট', whip: 'হুইপ প্যান', glitch: 'গ্লিচ কাট', flash: 'সাদা ফ্ল্যাশ', iris: 'গোল আইরিস'
  };

  function css(f) {
    if (!f) return 'none';
    const p = [];
    if (f.bri != null && f.bri !== 100) p.push(`brightness(${f.bri}%)`);
    if (f.con != null && f.con !== 100) p.push(`contrast(${f.con}%)`);
    if (f.sat != null && f.sat !== 100) p.push(`saturate(${f.sat}%)`);
    if (f.blur) p.push(`blur(${f.blur}px)`);
    return p.join(' ') || 'none';
  }
  // scene-এর preset আর হাতে দেওয়া slider একসাথে
  function resolve(filter) {
    const f = filter || {}, preset = (FILTERS[f.preset] || FILTERS.none)[1], out = {...preset};
    for (const k of ['bri', 'con', 'sat']) if (f[k] != null) out[k] = (preset[k] ?? 100) * f[k] / 100;
    out.blur = f.blur || 0;
    return out;
  }
  function tint(g, W, H, f) {
    if (!f.tint) return;
    g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = Math.min(1, f.amt * 2.4); g.fillStyle = f.tint; g.fillRect(0, 0, W, H); g.restore();
  }

  function particles(g, W, H, t, kind, opt = {}) {
    const u = Math.min(W, H) / 1080, depth = opt.depth || 1, seed = opt.seed || 0;
    const n = Math.round((kind === 'rain' ? 170 : kind === 'snow' ? 120 : 60) * (opt.density || 1));
    g.save();
    for (let i = 0; i < n; i++) {
      const a = hash(i + seed), b = hash(i * 3.3 + seed), c = hash(i * 7.7 + seed), z = (.4 + c * .6) * depth;
      if (kind === 'rain') {
        const x = ((a * W * 1.3 + t * 220 * z) % (W * 1.3)) - W * .15, y = (b * H + t * 2100 * z) % (H + 100) - 50;
        g.strokeStyle = `rgba(200,225,255,${.25 + .35 * c})`; g.lineWidth = 2.5 * u * z;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7 * u * z, y + 55 * u * z); g.stroke();
      } else if (kind === 'snow') {
        const x = a * W + Math.sin(t * 1.4 + i) * 40 * u, y = (b * H + t * (90 + 120 * z) * u) % (H + 40) - 20;
        g.fillStyle = `rgba(255,255,255,${.45 + .5 * c})`; g.beginPath(); g.arc(x, y, 6 * u * z, 0, 7); g.fill();
      } else if (kind === 'sparks') {
        const life = (b + t * (.25 + c * .35)) % 1, x = a * W + Math.sin(t * 3 + i) * 30 * u, y = H * (1.02 - life * .8);
        g.fillStyle = `rgba(255,${130 + 100 * c | 0},30,${(1 - life) * .95})`; g.beginPath(); g.arc(x, y, 6 * u * z * (1 - life * .5), 0, 7); g.fill();
      } else if (kind === 'confetti') {
        const x = a * W + Math.sin(t * 2 + i) * 60 * u, y = (b * H + t * (260 + 200 * c) * u) % (H + 60) - 30;
        g.save(); g.translate(x, y); g.rotate(t * 4 * (c - .5) * 2 + i); g.scale(1, Math.abs(Math.cos(t * 5 + i)) + .1);
        g.fillStyle = `hsl(${a * 360 | 0},85%,58%)`; g.fillRect(-10 * u * z, -6 * u * z, 20 * u * z, 12 * u * z); g.restore();
      } else if (kind === 'hearts') {
        if (i % 2) continue;
        const life = (b + t * (.1 + c * .12)) % 1, x = a * W + Math.sin(t * 1.5 + i) * 50 * u, y = H * (1.05 - life * 1.1), s = 24 * u * z;
        g.save(); g.translate(x, y); g.globalAlpha = 1 - life; g.fillStyle = c > .5 ? '#ff4d6d' : '#ff8fa3';
        g.beginPath(); g.moveTo(0, s * .7); g.bezierCurveTo(-s * 1.4, -s * .2, -s * .5, -s * 1.2, 0, -s * .35); g.bezierCurveTo(s * .5, -s * 1.2, s * 1.4, -s * .2, 0, s * .7); g.fill(); g.restore();
      } else if (kind === 'dust') {
        const x = (a * W + t * 18 * z * u) % W, y = (b * H + Math.sin(t * .6 + i) * 30 * u + H) % H;
        g.fillStyle = `rgba(255,236,190,${.15 + .35 * Math.abs(Math.sin(t + i))})`; g.beginPath(); g.arc(x, y, (2 + 6 * c) * u * depth, 0, 7); g.fill();
      }
    }
    g.restore();
  }

  let buffer = null;
  function snapshot(src) {
    if (!buffer || buffer.width !== src.width || buffer.height !== src.height) buffer = newCanvas(src.width, src.height);
    const b = buffer.getContext('2d'); b.clearRect(0, 0, src.width, src.height); b.drawImage(src, 0, 0); return buffer;
  }
  // canvas-এর ওপর আঁকা হয়ে যাওয়া ছবিতে ইফেক্ট বসায়
  function screen(g, name, W, H, t) {
    const cv = g.canvas, u = Math.min(W, H) / 1080;
    if (['rain', 'snow', 'sparks', 'confetti', 'hearts', 'dust'].includes(name)) return particles(g, W, H, t, name);
    if (name === 'storm') return particles(g, W, H, t, 'rain', {density: 1.2});
    g.save();
    if (name === 'vignette') {
      const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.hypot(W, H) * .56);
      v.addColorStop(0, '#0000'); v.addColorStop(1, '#000c'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    } else if (name === 'flash') {
      const p = (t % 1.6) / .25; if (p < 1) { g.fillStyle = `rgba(255,255,255,${(1 - p) * .85})`; g.fillRect(0, 0, W, H); }
    } else if (name === 'leaks') {
      g.globalCompositeOperation = 'screen';
      for (const [hue, sp, k] of [[22, .23, 0], [340, .17, 2], [45, .11, 4]]) {
        const x = W * (.5 + .6 * Math.sin(t * sp * 3 + k)), y = H * (.3 + .4 * Math.cos(t * sp * 2 + k)), r = Math.max(W, H) * .5;
        const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, `hsla(${hue},100%,58%,.5)`); l.addColorStop(1, `hsla(${hue},100%,50%,0)`);
        g.fillStyle = l; g.fillRect(0, 0, W, H);
      }
    } else if (name === 'shake' || name === 'pulse') {
      const src = snapshot(cv);
      if (name === 'shake') { const dx = (hash(Math.floor(t * 30)) - .5) * 34 * u, dy = (hash(Math.floor(t * 30) + 9) - .5) * 34 * u; g.translate(W / 2 + dx, H / 2 + dy); g.scale(1.05, 1.05); }
      else { const k = 1 + Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 6) * .07; g.translate(W / 2, H / 2); g.scale(k, k); }
      g.drawImage(src, -W / 2, -H / 2, W, H);
    } else if (name === 'rgb' || name === 'glitch') {
      const src = snapshot(cv), step = Math.floor(t * 12), on = name === 'rgb' || hash(step) > .45;
      if (on) {
        const d = (name === 'rgb' ? 9 : 24 * hash(step + 1)) * u;
        g.globalCompositeOperation = 'lighten'; g.globalAlpha = .55; g.filter = 'sepia(1) saturate(6) hue-rotate(-50deg)'; g.drawImage(src, -d, 0);
        g.filter = 'sepia(1) saturate(6) hue-rotate(150deg)'; g.drawImage(src, d, 0);
        g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        if (name === 'glitch') for (let i = 0; i < 7; i++) {
          const y = hash(step * 3 + i) * H, h = (8 + hash(step + i * 5) * 70) * u, dx = (hash(step * 7 + i) - .5) * 180 * u;
          g.drawImage(src, 0, y, W, h, dx, y, W, h);
        }
      }
    } else if (name === 'vhs') {
      const src = snapshot(cv);
      g.globalAlpha = .35; g.drawImage(src, 6 * u, 0); g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < H; y += 6 * u) g.fillRect(0, y, W, 2 * u);
      const band = (t * 260) % (H + 200) - 100; g.drawImage(src, 0, clamp(band, 0, H - 40), W, 40 * u, 18 * u, clamp(band, 0, H - 40), W, 40 * u);
      for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${hash(i + Math.floor(t * 24)) * .25})`; g.fillRect(hash(i * 2 + Math.floor(t * 24)) * W, hash(i * 5 + Math.floor(t * 24)) * H, 3 * u, 2 * u); }
    }
    g.restore();
  }

  // A = আগের scene-এর শেষ ফ্রেম, B = নতুন scene, p = 0..1
  function transition(g, name, A, B, p, W, H) {
    const e = p * p * (3 - 2 * p), draw = (img, x = 0, y = 0, s = 1, a = 1) => { g.save(); g.globalAlpha = a; g.translate(W / 2 + x, H / 2 + y); g.scale(s, s); g.drawImage(img, -W / 2, -H / 2, W, H); g.restore(); };
    g.save(); g.clearRect(0, 0, W, H);
    if (name === 'fade') { draw(A); draw(B, 0, 0, 1, e); }
    else if (name === 'wipe') { draw(A); g.save(); g.beginPath(); g.rect(0, 0, W * e, H); g.clip(); draw(B); g.restore(); }
    else if (name === 'left') { draw(A, -W * e); draw(B, W * (1 - e)); }
    else if (name === 'right') { draw(A, W * e); draw(B, -W * (1 - e)); }
    else if (name === 'up') { draw(A, 0, -H * e); draw(B, 0, H * (1 - e)); }
    else if (name === 'down') { draw(A, 0, H * e); draw(B, 0, -H * (1 - e)); }
    else if (name === 'zoomin') { draw(B); draw(A, 0, 0, 1 + e * 1.6, 1 - e); }
    else if (name === 'zoomout') { draw(A); draw(B, 0, 0, 1.8 - .8 * e, e); }
    else if (name === 'whip') {
      const img = p < .5 ? A : B, x = p < .5 ? -W * Math.pow(p * 2, 3) : W * Math.pow(2 - p * 2, 3);
      for (let k = 0; k < 5; k++) draw(img, x + (k - 2) * W * .06 * Math.sin(Math.PI * p), 0, 1, k ? .35 : 1);
    } else if (name === 'glitch') {
      draw(p < .5 ? A : B);
      const src = snapshot(g.canvas), step = Math.floor(p * 14);
      for (let i = 0; i < 12; i++) { const y = hash(step + i) * H, h = 20 + hash(i * 3 + step) * H * .08, dx = (hash(i * 9 + step) - .5) * W * .35 * Math.sin(Math.PI * p); g.drawImage(src, 0, y, W, h, dx, y, W, h); }
    } else if (name === 'flash') { draw(p < .5 ? A : B); g.fillStyle = `rgba(255,255,255,${1 - Math.abs(p - .5) * 2})`; g.fillRect(0, 0, W, H); }
    else if (name === 'iris') { draw(A); g.save(); g.beginPath(); g.arc(W / 2, H / 2, Math.hypot(W, H) / 2 * e + .1, 0, 7); g.clip(); draw(B); g.restore(); }
    else draw(B);
    g.restore();
  }

  // green/blue screen: ছোট canvas-এ pixel ধরে রং সরায়
  const keyBuffers = new Map();
  function chroma(source, sw, sh, color = 'green', tol = 40, id = 'k') {
    const k = Math.min(1, 640 / Math.max(sw, sh)), w = Math.max(1, sw * k | 0), h = Math.max(1, sh * k | 0);
    let cv = keyBuffers.get(id);
    if (!cv || cv.width !== w || cv.height !== h) { cv = newCanvas(w, h); keyBuffers.set(id, cv); }
    const x = cv.getContext('2d', {willReadFrequently: true}); x.clearRect(0, 0, w, h); x.drawImage(source, 0, 0, w, h);
    const im = x.getImageData(0, 0, w, h), d = im.data, ci = color === 'blue' ? 2 : 1, o1 = 0, o2 = color === 'blue' ? 1 : 2;
    const hard = 95 - tol, soft = hard + 35;
    for (let i = 0; i < d.length; i += 4) {
      const other = Math.max(d[i + o1], d[i + o2]), diff = d[i + ci] - other;
      if (diff > hard) { d[i + 3] = diff >= soft ? 0 : d[i + 3] * (soft - diff) / (soft - hard); d[i + ci] = other; }
    }
    x.putImageData(im, 0, 0);
    return cv;
  }
  return {FILTERS, SCREEN, TRANS, css, resolve, tint, particles, screen, transition, chroma};
})();
