// script JSON + SRT + ভয়েস থেকে পুরো motion ভিডিও আঁকে। fx.js ও cartoon.js-এর পরে লোড হয়।
// অ্যাপ (studio.html) আর Claude skill (render.py) দুটোই এই একই ফাইল চালায়।
'use strict';
const MV = (() => {
  const THEMES = {
    tutor: {name:'টিউটর কার্টুন', bg:[['#6b3fe0','#cba6ff'],['#3b82f6','#a9ddff'],['#f08a63','#ffe0b0'],['#0fa3a3','#b8f0d0']], ink:'#ffffff', accent:'#ffd84a', edge:'#1d1740', card:'#ffffff', cardInk:'#1d1740', pop:['#2f6df6','#f0507a','#f7931e','#2ecc71'], city:true},
    story: {name:'গল্প কার্টুন', bg:[['#2b2440','#8a6a55']], ink:'#ffffff', accent:'#ffd23f', edge:'#22150c', card:'#fffaf0', cardInk:'#2a1b14', pop:['#d9671e','#2f855a','#2563eb','#c92a2a'], world:true},
    dark:  {name:'ডার্ক টেক', bg:[['#070b18','#16264d']], ink:'#ffffff', accent:'#ff6b2c', edge:'#000000', card:'#131d38', cardInk:'#ffffff', pop:['#ff6b2c','#38bdf8','#a78bfa','#34d399']},
    soft:  {name:'সফট থ্রিডি', bg:[['#d9d4ff','#ffffff']], ink:'#171a3a', accent:'#5b35d5', edge:'#ffffff', card:'#ffffff', cardInk:'#171a3a', pop:['#6c47ff','#2563eb','#0ea5e9','#db2777']},
    card:  {name:'পরিষ্কার কার্ড', bg:[['#e8edf5','#f8f6f2']], ink:'#111827', accent:'#1d4ed8', edge:'#ffffff', card:'#ffffff', cardInk:'#111827', pop:['#2257d6','#0f9d76','#e06a10','#c2255c']}
  };
  const TYPES = {title:'শিরোনাম', list:'তালিকা / ধাপ', icon:'আইকন', phone:'ফোনের পর্দা', talk:'কথোপকথন', price:'দাম / সংখ্যা', end:'শেষ / ডাক'};
  const ICONS = {
    chip:'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4', doc:'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5', mic:'M12 4a3 3 0 00-3 3v5a3 3 0 006 0V7a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3',
    play:'M8 5l11 7-11 7z', check:'M4 13l5 5L20 7', upload:'M12 16V4M7 9l5-5 5 5M4 20h16', gear:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',
    bulb:'M9 18h6M10 21h4M12 3a6 6 0 00-3 11c.6.5 1 1.3 1 2h4c0-.7.4-1.500 1-2a6 6 0 00-3-11z', money:'M4 7h16v10H4zM12 9.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z', chart:'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-7',
    search:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', heart:'M12 20C5 15 3 11 3 8a4.500 4.500 0 019-1 4.500 4.500 0 019 1c0 3-2 7-9 12z', star:'M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200-5.600-3.100-5.600 3.100 1.200-6.200L3 9.500l6.300-.800z',
    clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2', globe:'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', phone:'M7 2h10v20H7zM11 18h2', warn:'M12 3l10 18H2zM12 10v5M12 18h.01'
  };
  const digits = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const RATIOS = {'9:16':[1080,1920], '16:9':[1920,1080], '1:1':[1080,1080]};
  const BASES = Object.keys(Cartoon.CHARS), POSES = Object.keys(Cartoon.POSES), BGS = Object.keys(Cartoon.SCENES);

  /* ---------- যাচাই ---------- */
  function read(text) {
    let raw = String(text).trim();
    const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
    if (a < 0 || b <= a) throw new Error('JSON পাওয়া যায়নি। AI-এর উত্তরের { থেকে } পর্যন্ত দিন');
    let p;
    try { p = JSON.parse(raw.slice(a, b + 1)); } catch (e) { throw new Error('JSON ভাঙা: ' + e.message); }
    const errors = [], str = (v, n = 90) => typeof v === 'string' ? v.slice(0, n) : '';
    if (!Array.isArray(p.lines) || !p.lines.length) errors.push('"lines" (ভয়েসের লাইনগুলো) নেই');
    if (!Array.isArray(p.scenes) || !p.scenes.length) errors.push('"scenes" নেই');
    if (errors.length) throw new Error(errors.join('\n'));
    if (p.lines.length > 400 || p.scenes.length > 200) throw new Error('খুব বড়: সর্বোচ্চ ৪০০ লাইন, ২০০ দৃশ্য');
    const style = THEMES[p.style] ? p.style : (errors.push(`style "${p.style}" নেই: ${Object.keys(THEMES).join(', ')}`), 'tutor');
    const ratio = RATIOS[p.ratio] ? p.ratio : '9:16';
    let next = 1;
    const scenes = p.scenes.map((s, i) => {
      const at = `দৃশ্য ${i + 1}: `, [from, to] = Array.isArray(s.lines) ? s.lines : [];
      if (from !== next || !(to >= from) || to > p.lines.length) errors.push(at + `"lines" হওয়া উচিত [${next}, ...], পাওয়া গেছে ${JSON.stringify(s.lines)}`);
      next = (to >= from ? to : from) + 1 || next + 1;
      if (!TYPES[s.type]) errors.push(at + `type "${s.type}" নেই: ${Object.keys(TYPES).join(', ')}`);
      if (s.icon && !ICONS[s.icon]) errors.push(at + `icon "${s.icon}" নেই`);
      if (s.bg && !BGS.includes(s.bg)) errors.push(at + `bg "${s.bg}" নেই: ${BGS.join(', ')}`);
      const chars = (Array.isArray(s.chars) ? s.chars : []).slice(0, 3).map(c => {
        if (!BASES.includes(c.who)) errors.push(at + `who "${c.who}" নেই: ${BASES.join(', ')}`);
        if (c.pose && !POSES.includes(c.pose)) errors.push(at + `pose "${c.pose}" নেই: ${POSES.join(', ')}`);
        return {who:BASES.includes(c.who) ? c.who : 'boy', pose:POSES.includes(c.pose) ? c.pose : 'stand', speak:!!c.speak};
      });
      return {from, to, type:TYPES[s.type] ? s.type : 'title', head:str(s.head, 40), accent:str(s.accent, 40), tag:str(s.tag, 30), bubble:str(s.bubble), sticker:str(s.sticker, 24), big:str(s.big, 14),
        icon:ICONS[s.icon] ? s.icon : '', items:(Array.isArray(s.items) ? s.items : []).slice(0, 5).map(x => str(x, 34)), bg:BGS.includes(s.bg) ? s.bg : '', chars};
    });
    if (next !== p.lines.length + 1) errors.push(`দৃশ্যগুলো সব লাইন ঢাকেনি: ${p.lines.length}টা লাইন, দৃশ্য পৌঁছেছে ${next - 1} পর্যন্ত`);
    if (errors.length) throw new Error(errors.slice(0, 8).join('\n'));
    return {title:str(p.title, 60) || 'ভিডিও', brand:str(p.brand, 30), style, ratio, lines:p.lines.map(x => str(x, 160)), scenes};
  }

  /* ---------- সময় ---------- */
  function parseSrt(text) {
    const sec = s => { const m = s.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] + +('0.' + m[4]) : NaN; };
    const cues = [];
    for (const block of String(text).replace(/\r/g, '').split(/\n\s*\n/)) {
      const rows = block.trim().split('\n'), i = rows.findIndex(r => r.includes('-->'));
      if (i < 0) continue;
      const [a, b] = rows[i].split('-->').map(sec), t = rows.slice(i + 1).join(' ').trim();
      if (!(b > a) || !t) throw new Error('SRT-এর সময় বা লেখা ভুল: ' + rows[i]);
      cues.push({start:a, end:b, text:t});
    }
    if (!cues.length) throw new Error('SRT ফাইলে কোনো লাইন পাওয়া যায়নি');
    return cues.sort((x, y) => x.start - y.start);
  }
  // ভয়েসের প্রতি সেকেন্ডে ৩০টা জোরের মান (0..1)
  function envelope(buffer) {
    const d = buffer.getChannelData(0), step = Math.round(buffer.sampleRate / 30), out = [];
    for (let i = 0; i < d.length; i += step) { let s = 0; const n = Math.min(step, d.length - i); for (let j = 0; j < n; j++) s += d[i + j] * d[i + j]; out.push(Math.sqrt(s / n)); }
    const peak = [...out].sort((a, b) => a - b)[Math.floor(out.length * .95)] || 1;
    return out.map(v => Math.min(1, v / peak));
  }
  // SRT থাকলে সেটাই সময়। না থাকলে লেখার দৈর্ঘ্য অনুযায়ী ভাগ, আর কাছের বিরতিতে টেনে আনা (আনুমানিক)
  function timing(p, srt, audioSeconds, env) {
    let cues, exact = false;
    if (srt) {
      const list = parseSrt(srt); exact = true;
      if (list.length === p.lines.length) cues = list.map((c, i) => ({...c, text:p.lines[i] || c.text}));
      else {
        // SRT-এর লাইন সংখ্যা আলাদা হলে অক্ষরের অনুপাতে মেলানো হয়
        exact = false;
        const total = list.reduce((a, c) => a + c.text.length, 0), all = p.lines.reduce((a, l) => a + l.length, 0);
        const at = q => { let seen = 0; for (const c of list) { const len = c.text.length; if (q * total <= seen + len) return c.start + (c.end - c.start) * (q * total - seen) / len; seen += len; } return list.at(-1).end; };
        let done_ = 0;
        cues = p.lines.map(text => { const a = at(done_ / all); done_ += text.length; return {start:a, end:at(done_ / all), text}; });
      }
    } else {
      const weight = p.lines.map(l => l.length + 6), sum = weight.reduce((a, b) => a + b, 0), dur = audioSeconds || sum * .085;
      const quiet = []; if (env) for (let i = 0; i < env.length; i++) if (env[i] < .06) { let j = i; while (j < env.length && env[j] < .06) j++; if (j - i >= 6) quiet.push((i + j) / 60); i = j; }
      let t = 0, seen = 0;
      cues = p.lines.map((text, i) => {
        seen += weight[i]; let end = dur * seen / sum;
        const near = quiet.find(q => Math.abs(q - end) < .8 && q > t + .5);
        if (near && i < p.lines.length - 1) end = near;
        const c = {start:t, end, text}; t = end; return c;
      });
    }
    const duration = Math.max(audioSeconds || 0, cues.at(-1).end + (audioSeconds ? 0 : .6));
    const scenes = p.scenes.map((s, i) => ({...s, start:i ? cues[s.from - 1].start : 0}));
    scenes.forEach((s, i) => s.end = i + 1 < scenes.length ? scenes[i + 1].start : duration);
    return {cues, scenes, duration, exact, env:env || null};
  }

  /* ---------- আঁকার সাহায্যকারী ---------- */
  const FONT = "'Hind Siliguri','Noto Sans Bengali','FreeSans',sans-serif";
  const font = (g, size, weight = 800) => g.font = `${weight} ${size}px ${FONT}`;
  const back = t => { t = clamp(t); return 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); };
  function rr(g, x, y, w, h, r, fill, stroke, lw) {
    r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }
  function fitText(g, text, max, size, weight) { do font(g, size, weight); while (g.measureText(text).width > max && (size -= 4) > 20); return size; }
  function wrap(g, text, max) { const out = []; let row = ''; for (const w of text.split(/\s+/)) { const next = row ? row + ' ' + w : w; if (row && g.measureText(next).width > max) { out.push(row); row = w; } else row = next; } if (row) out.push(row); return out; }
  function pop(g, x, y, age, fn, dy = 0) { if (age <= 0) return; const k = back(age / .45); g.save(); g.globalAlpha *= clamp(age / .2); g.translate(x, y + dy * (1 - ease(age / .45))); g.scale(k, k); fn(); g.restore(); }
  function outlined(g, text, x, y, size, color, edge, max) {
    size = fitText(g, text, max, size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (edge) { g.strokeStyle = edge; g.lineWidth = size * .17; g.strokeText(text, x, y); }
    g.fillStyle = color; g.fillText(text, x, y); return size;
  }
  function icon(g, name, size, color, width = 2) {
    g.save(); g.scale(size / 24, size / 24); g.translate(-12, -12); g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(ICONS[name] || ICONS.star)); g.restore();
  }
  function tile(g, name, size, color, t) {
    const h = size / 2, bob = Math.sin(t * 2.2) * size * .03;
    g.fillStyle = 'rgba(20,10,60,.16)'; g.beginPath(); g.ellipse(0, h * 1.35, h * 1.1, h * .2, 0, 0, 7); g.fill();
    g.translate(0, bob);
    for (const [dx, dy, r, k] of [[-1.35, -.5, .13, 'check'], [1.4, -.7, .15, 'star'], [1.25, .75, .12, 'play']]) { g.save(); g.translate(dx * h, dy * h + Math.sin(t * 2 + dx) * 10); rr(g, -r * size, -r * size, r * size * 2, r * size * 2, r * size * .6, '#ffffff'); icon(g, k, r * size * 1.3, color, 2.4); g.restore(); }
    rr(g, -h, -h + size * .07, size, size, size * .22, Cartoon.shade(color, .6));
    const q = g.createLinearGradient(-h, -h, h, h); q.addColorStop(0, Cartoon.shade(color, 1.3)); q.addColorStop(1, color);
    rr(g, -h, -h, size, size, size * .22, q, 'rgba(255,255,255,.55)', size * .015);
    icon(g, name, size * .62, '#ffffff', 1.9);
  }

  /* ---------- পটভূমি ---------- */
  function backdrop(g, p, sc, i, t, W, H) {
    const K = THEMES[p.style];
    if (K.world || sc.bg) { const opt = {t, mode:'25d', zoom:1 + .06 * clamp((t - sc.start) / (sc.end - sc.start || 1)), pan:0}; Cartoon.drawBack(g, sc.bg || 'village', W, H, opt); return; }
    const [a, b] = K.bg[i % K.bg.length], q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H);
    const u = Math.min(W, H) / 1080;
    if (K.city) {
      const floor = H * .86;
      for (let k = 0; k < 16; k++) {
        const w = (90 + hash(k) * 90) * u, x = (k * 130 - 60) * u * (W / H > 1 ? 1.1 : .75), h = (160 + hash(k + 9) * 330) * u;
        g.fillStyle = 'rgba(30,20,90,.13)'; g.fillRect(x, floor - h, w, h);
        g.fillStyle = 'rgba(255,255,255,.22)'; for (let r = floor - h + 24 * u; r < floor - 30 * u; r += 46 * u) for (let c = x + 16 * u; c < x + w - 20 * u; c += 34 * u) g.fillRect(c, r, 12 * u, 18 * u);
      }
      const f = g.createLinearGradient(0, floor, 0, H); f.addColorStop(0, 'rgba(15,10,50,.55)'); f.addColorStop(1, 'rgba(15,10,50,.92)'); g.fillStyle = f; g.fillRect(0, floor, W, H - floor);
    } else if (p.style === 'dark') {
      for (const [x, y, r, c] of [[.15, .2, .7, 'rgba(56,120,255,.22)'], [.9, .8, .8, 'rgba(255,107,44,.16)']]) { const s = g.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r); s.addColorStop(0, c); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H); }
    } else {
      g.strokeStyle = p.style === 'soft' ? 'rgba(255,255,255,.75)' : 'rgba(17,24,39,.05)'; g.lineWidth = 2 * u;
      for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(W * .5, H * (p.style === 'soft' ? .05 : 1.02), W * (.45 + k * .05), H * (.12 + k * .012), -.25 + Math.sin(t * .2) * .05, 0, 7); g.stroke(); }
    }
    g.fillStyle = 'rgba(255,255,255,.6)';
    for (let k = 0; k < 26; k++) { const x = hash(k * 3) * W, y = (hash(k * 7) * H - t * (8 + hash(k) * 16) * u % H + H) % H, r = (2 + hash(k * 11) * 4) * u * (.7 + .3 * Math.sin(t * 2 + k)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  }

  function character(g, c, x, floor, scale, t, age, env, flip) {
    const spec = Cartoon.CHARS[c.who], level = env ? env[Math.floor(t * 30)] || 0 : Math.abs(Math.sin(t * 13)) * .8;
    const mouth = c.speak ? clamp((level - .08) * 1.4) : 0;
    g.save(); g.translate(x, floor - 300 * scale + Math.max(0, 1 - ease(age / .5)) * 70); g.scale(scale, scale);
    Cartoon.drawChar(g, spec, {mode:'25d', pose:c.pose === 'stand' && c.speak ? 'talk' : c.pose, t, mouth, flip});
    g.restore();
  }

  /* ---------- একটা দৃশ্য ---------- */
  function scene(g, p, tl, i, t, W, H) {
    const sc = tl.scenes[i], K = THEMES[p.style], age = t - sc.start, u = Math.min(W, H) / 1080, wide = W > H;
    backdrop(g, p, sc, i, t, W, H);
    const cx = wide && sc.chars.length && sc.type !== 'talk' ? W * .37 : W / 2;
    const maxW = wide ? W * .6 : W * .9;
    let y = H * (wide ? .15 : .13);
    const world = K.world || sc.bg;
    if (sc.tag) pop(g, W / 2, H * .065, age, () => { font(g, 38 * u, 700); const w = g.measureText(sc.tag).width + 60 * u; rr(g, -w / 2, -34 * u, w, 68 * u, 34 * u, 'rgba(25,14,8,.82)'); g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sc.tag, 0, 4 * u); }, -40);
    if (sc.head) { pop(g, cx, y, age - .05, () => outlined(g, sc.head, 0, 0, 82 * u, world ? '#fff' : K.ink, world ? '#1d1740' : K.city ? K.edge : null, maxW), 60); y += 108 * u; }
    if (sc.accent) { pop(g, cx, y, age - .2, () => outlined(g, sc.accent, 0, 0, 108 * u, K.accent, world ? '#1d1740' : K.city ? K.edge : null, maxW), 60); y += 100 * u; }
    const mid = Math.max(y + 40 * u, H * (wide ? .42 : .32));

    if (sc.type === 'title' && sc.icon) pop(g, cx, mid + 150 * u, age - .35, () => tile(g, sc.icon, 280 * u, K.pop[i % 4], t));
    if (sc.type === 'icon') pop(g, cx, mid + 170 * u, age - .3, () => tile(g, sc.icon || 'star', 340 * u, K.pop[i % 4], t));
    if (sc.type === 'list' || (sc.type === 'end' && sc.items.length)) {
      const step = Math.min(.55, (sc.end - sc.start) / (sc.items.length + 1)), w = Math.min(maxW, 780 * u), h = (wide ? 88 : 104) * u;
      sc.items.forEach((text, k) => pop(g, cx, mid + k * (h + 26 * u), age - .4 - k * step, () => {
        const c = K.pop[k % 4];
        g.fillStyle = 'rgba(10,10,40,.2)'; rr(g, -w / 2, -h / 2 + 8 * u, w, h, h / 2, 'rgba(10,10,40,.2)');
        rr(g, -w / 2, -h / 2, w, h, h / 2, K.card, K.city ? K.edge : null, 4 * u);
        g.fillStyle = c; g.beginPath(); g.arc(-w / 2 + h / 2, 0, h * .36, 0, 7); g.fill();
        g.fillStyle = '#fff'; font(g, h * .4); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(digits(k + 1), -w / 2 + h / 2, 3 * u);
        fitText(g, text, w - h * 2, h * .44, 700); g.fillStyle = K.cardInk; g.fillText(text, h * .2, 3 * u);
      }, 40));
    }
    if (sc.type === 'phone') pop(g, cx, mid + (wide ? 250 : 400) * u, age - .25, () => {
      const s = (wide ? .66 : 1) * u, w = 470 * s, h = 790 * s;
      rr(g, -w / 2 - 16 * s, -h / 2 - 16 * s, w + 32 * s, h + 32 * s, 66 * s, '#10131f', K.pop[i % 4], 5 * s);
      rr(g, -w / 2, -h / 2, w, h, 52 * s, '#f4f5fa'); rr(g, -70 * s, -h / 2 + 14 * s, 140 * s, 36 * s, 18 * s, '#10131f');
      if (sc.icon) { g.save(); g.translate(0, -h / 2 + 130 * s); icon(g, sc.icon, 90 * s, K.pop[i % 4], 2); g.restore(); }
      let yy = -h / 2 + 230 * s;
      sc.items.forEach((text, k) => {
        const a = age - .6 - k * .6; if (a <= 0) return;
        font(g, 34 * s, 600); const rows = wrap(g, text, w * .62), bw = Math.max(...rows.map(r => g.measureText(r).width)) + 48 * s, bh = rows.length * 46 * s + 34 * s, mine = k % 2 === 0;
        g.save(); g.globalAlpha *= clamp(a / .25); const x = mine ? w / 2 - 28 * s - bw : -w / 2 + 28 * s;
        rr(g, x, yy, bw, bh, 26 * s, mine ? K.pop[i % 4] : '#ffffff'); g.fillStyle = mine ? '#fff' : '#171a3a'; g.textAlign = 'left'; g.textBaseline = 'middle';
        rows.forEach((r, n) => g.fillText(r, x + 24 * s, yy + 40 * s + n * 46 * s)); g.restore(); yy += bh + 22 * s;
      });
    }, 200);
    if (sc.type === 'price') pop(g, cx, mid + 180 * u, age - .3, () => {
      g.rotate(Math.sin(t * 1.5) * .04); g.beginPath();
      for (let k = 0; k < 36; k++) { const r = (k % 2 ? 235 : 270) * u, a = k / 36 * Math.PI * 2; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fillStyle = '#ffd84a'; g.fill(); g.strokeStyle = '#1d1740'; g.lineWidth = 7 * u; g.stroke();
      outlined(g, sc.big || '৳', 0, 8 * u, 150 * u, '#d61f4c', '#ffffff', 420 * u);
    });
    if (sc.type === 'end' && sc.big) pop(g, cx, H * (wide ? .72 : .6), age - .7, () => {
      const beat = 1 + Math.sin(t * 6) * .03; g.scale(beat, beat); font(g, 56 * u); const w = Math.min(maxW, g.measureText(sc.big).width + 120 * u);
      rr(g, -w / 2, -60 * u + 10 * u, w, 120 * u, 60 * u, 'rgba(0,0,0,.28)'); rr(g, -w / 2, -60 * u, w, 120 * u, 60 * u, K.pop[3], '#ffffff', 6 * u);
      outlined(g, sc.big, 0, 4 * u, 56 * u, '#fff', null, w - 50 * u);
    });

    const floor = H * (wide ? .93 : world ? .8 : .9), n = sc.chars.length;
    if (n) {
      const talk = sc.type === 'talk';
      const size = (wide ? 1.2 : talk ? 1.5 : 1.28) * u * (n > 2 ? .82 : 1);
      const xs = talk ? (n === 1 ? [.5] : n === 2 ? [.28, .72] : [.2, .5, .8]) : (n === 1 ? [wide ? .8 : .24] : n === 2 ? [wide ? .72 : .2, wide ? .9 : .8] : [.18, .5, .82]);
      sc.chars.forEach((c, k) => character(g, c, W * xs[k], floor, size, t + k * .37, age - k * .1, tl.env, xs[k] > .55));
      const who = sc.chars.findIndex(c => c.speak);
      if (sc.bubble) pop(g, W / 2, H * (wide ? .2 : .27), age - .2, () => {
        font(g, 50 * u, 700); const rows = wrap(g, sc.bubble, (wide ? .5 : .76) * W), w = Math.max(...rows.map(r => g.measureText(r).width)) + 80 * u, h = rows.length * 68 * u + 50 * u;
        const tip = clamp(W * xs[Math.max(0, who)] - W / 2, -w / 2 + 70 * u, w / 2 - 70 * u);
        rr(g, -w / 2, -h / 2, w, h, 44 * u, '#fff', '#1d1740', 7 * u);
        g.beginPath(); g.moveTo(tip - 30 * u, h / 2 - 5 * u); g.lineTo(tip + 8 * u, h / 2 + 56 * u); g.lineTo(tip + 34 * u, h / 2 - 5 * u); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillRect(tip - 28 * u, h / 2 - 14 * u, 60 * u, 12 * u);
        g.fillStyle = '#1d1740'; g.textAlign = 'center'; g.textBaseline = 'middle'; rows.forEach((r, k) => g.fillText(r, 0, -h / 2 + 62 * u + k * 68 * u));
      });
    }
    if (sc.sticker) pop(g, W / 2, H * (wide ? .6 : .66), age - .8, () => {
      g.rotate(-.09); font(g, 68 * u); const w = g.measureText(sc.sticker).width + 70 * u;
      rr(g, -w / 2, -62 * u, w, 124 * u, 18 * u, '#fff', '#d61f4c', 9 * u); g.fillStyle = '#d61f4c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sc.sticker, 0, 6 * u);
    });
    if (world) Cartoon.drawFront(g, sc.bg || 'village', W, H, {t, mode:'25d', zoom:1, pan:0});
  }

  // শব্দ ধরে হাইলাইট। শব্দের সময় অক্ষর অনুপাতে ধরা, তাই আনুমানিক
  function captions(g, p, tl, t, W, H) {
    const cue = tl.cues.find(c => t >= c.start && t < c.end); if (!cue) return;
    const u = Math.min(W, H) / 1080, words = cue.text.split(/\s+/).filter(Boolean), total = words.reduce((a, w) => a + w.length + 1, 0);
    let acc = 0, now = 0; const q = (t - cue.start) / (cue.end - cue.start);
    for (let i = 0; i < words.length; i++) { acc += words[i].length + 1; if (q <= acc / total) { now = i; break; } now = i; }
    const size = 52 * u; font(g, size, 800);
    // ছোট ছোট টুকরোয় দেখায়, যাতে পর্দা না ভরে
    const chunks = []; let row = [], width = 0; const gap = size * .34;
    words.forEach((w, i) => { const m = g.measureText(w).width; if (row.length && (width + m > W * .84 || row.length >= 5)) { chunks.push(row); row = []; width = 0; } row.push({w, i, m}); width += m + gap; });
    if (row.length) chunks.push(row);
    // শেষে একটা শব্দ একা পড়লে আগের টুকরো থেকে একটা টেনে আনে
    const last = chunks.at(-1); if (chunks.length > 1 && last.length === 1 && chunks.at(-2).length > 2) last.unshift(chunks.at(-2).pop());
    const chunk = chunks.find(c => c.some(x => x.i === now)) || chunks[0];
    const all = chunk.reduce((a, x) => a + x.m + gap, -gap), y = H * (W > H ? .9 : .84);
    rr(g, W / 2 - all / 2 - 28 * u, y - size * .82, all + 56 * u, size * 1.66, size * .5, 'rgba(12,9,22,.72)');
    let x = W / 2 - all / 2; g.textAlign = 'left'; g.textBaseline = 'middle';
    for (const c of chunk) {
      if (c.i === now) rr(g, x - 10 * u, y - size * .66, c.m + 20 * u, size * 1.34, 14 * u, '#ffd23f');
      g.fillStyle = c.i === now ? '#1c1206' : '#ffffff'; g.fillText(c.w, x, y + 3 * u); x += c.m + gap;
    }
  }

  function draw(g, p, tl, t) {
    const W = g.canvas.width, H = g.canvas.height, u = Math.min(W, H) / 1080, K = THEMES[p.style];
    let i = tl.scenes.findIndex(s => t < s.end); if (i < 0) i = tl.scenes.length - 1;
    g.save(); g.clearRect(0, 0, W, H);
    scene(g, p, tl, i, t, W, H);
    const age = t - tl.scenes[i].start;
    if (i && age < .22) { g.fillStyle = `rgba(255,255,255,${.55 * (1 - age / .22)})`; g.fillRect(0, 0, W, H); }
    captions(g, p, tl, t, W, H);
    rr(g, 40 * u, 26 * u, W - 80 * u, 8 * u, 4 * u, 'rgba(255,255,255,.35)'); rr(g, 40 * u, 26 * u, Math.max(8 * u, (W - 80 * u) * t / tl.duration), 8 * u, 4 * u, K.accent);
    if (p.brand) { font(g, 30 * u, 700); g.textAlign = 'right'; g.textBaseline = 'middle'; const light = (p.style === 'soft' || p.style === 'card') && !tl.scenes[i].bg; g.fillStyle = light ? '#3a3f55' : 'rgba(255,255,255,.85)'; g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 5 * u; if (!light) g.strokeText(p.brand, W - 36 * u, H - 40 * u); g.fillText(p.brand, W - 36 * u, H - 40 * u); }
    g.restore();
  }

  /* ---------- যেকোনো AI-কে দেওয়ার প্রম্পট ---------- */
  function prompt(topic, style = 'tutor', ratio = '9:16', seconds = 60) {
    return `তুমি বাংলা মোশন ভিডিওর স্ক্রিপ্ট লেখক। বিষয়: ${topic || '[এখানে বিষয় লিখুন]'}
দৈর্ঘ্য: প্রায় ${seconds} সেকেন্ড। style: "${style}"। ratio: "${ratio}"।

শুধু একটা JSON দাও (কোনো ব্যাখ্যা নয়):
{"title":"…","style":"${style}","ratio":"${ratio}","brand":"",
 "lines":["ভয়েসের ১ম বাক্য","২য় বাক্য"],
 "scenes":[{"lines":[1,1],"type":"title","head":"ছোট শিরোনাম","accent":"জোরের শব্দ","icon":"bulb"},
           {"lines":[2,2],"type":"list","head":"…","items":["…","…"]}]}

নিয়ম:
1. "lines" হলো যা মুখে বলা হবে। প্রতি লাইন একটা ছোট বাক্য (৪-১২ শব্দ), কথ্য বাংলা।
2. প্রতি দৃশ্যের "lines":[প্রথম,শেষ]। দৃশ্যগুলো ১ থেকে শুরু করে সব লাইন ক্রমে ঢাকবে, ফাঁক বা ওভারল্যাপ নয়। এক দৃশ্যে ১-২ লাইন।
3. পর্দার লেখা ভয়েসের হুবহু কপি নয়, ছোট সারাংশ। head ও accent সর্বোচ্চ ৪ শব্দ।
4. type: title, list, icon, phone, talk, price, end
   - list: items (২-৪টা)   - phone: items (চ্যাটের ১-৩টা ছোট বার্তা)
   - talk: chars ও bubble (কার্টুন কথা বলছে)   - price: big (যেমন "৳৪৯৯")   - end: big (বাটনের লেখা)
5. chars (সর্বোচ্চ ৩): [{"who":"boy","pose":"point","speak":true}]
   who: ${BASES.join(', ')}
   pose: ${POSES.join(', ')}
6. icon: ${Object.keys(ICONS).join(', ')}
7. গল্প হলে প্রতি দৃশ্যে bg দাও: ${BGS.join(', ')}। দরকারে "tag" (জায়গা/সময়) আর "sticker" (বড় ঘোষণা)।
8. পরপর দুই দৃশ্যে একই গঠন দিও না। প্রথম দৃশ্যে কৌতূহল জাগাও, শেষে type "end"।
9. আমি না দিলে কোনো দাম, ফোন নম্বর, পরিসংখ্যান বা প্রশংসাপত্র বানিও না।`;
  }

  return {THEMES, TYPES, RATIOS, ICONS, read, parseSrt, envelope, timing, draw, prompt};
})();
