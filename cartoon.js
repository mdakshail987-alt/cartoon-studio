// 2D / 2.5D / 3D / 4D কার্টুন ইঞ্জিন: চরিত্র, জায়গা, জিনিস, গল্প importer
'use strict';
const Cartoon = (() => {
  const MODES = {'2d': '2D ক্লাসিক', '25d': '2.5D প্যারালাক্স', '3d': '3D', '4d': '4D সিনেমা'};
  const INK = '#2a1b14';
  function shade(hex, f) {
    if (hex.length === 4) hex = '#' + [...hex.slice(1)].map(c => c + c).join('');
    const n = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    return '#' + n.map(v => Math.round(clamp(f < 1 ? v * f : v + (255 - v) * (f - 1), 0, 255)).toString(16).padStart(2, '0')).join('');
  }
  let G, MODE = '2d';
  // প্রতিটা আকৃতি mode অনুযায়ী রং, আলো-ছায়া আর outline পায়
  function paint(path, color, x, y, r, line = true) {
    const g = G;
    g.beginPath(); path(g);
    let fill = color;
    if (MODE === '25d') { fill = g.createLinearGradient(x - r, y - r * .4, x + r, y + r * .4); fill.addColorStop(0, shade(color, 1.18)); fill.addColorStop(.55, color); fill.addColorStop(.56, shade(color, .82)); fill.addColorStop(1, shade(color, .74)); }
    else if (MODE === '3d' || MODE === '4d') { fill = g.createRadialGradient(x - r * .4, y - r * .5, r * .05, x, y, r * 1.35); fill.addColorStop(0, shade(color, 1.4)); fill.addColorStop(.35, color); fill.addColorStop(1, shade(color, .48)); }
    g.fillStyle = fill; g.fill();
    if (!line) return;
    if (MODE === '2d') { g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); }
    else if (MODE === '25d') { g.strokeStyle = shade(color, .45); g.lineWidth = 3; g.stroke(); g.save(); g.clip(); g.translate(5, 3); g.beginPath(); path(g); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.stroke(); g.restore(); }
    else if (MODE === '4d') { g.save(); g.clip(); g.translate(-6, 2); g.beginPath(); path(g); g.strokeStyle = 'rgba(255,200,120,.55)'; g.lineWidth = 6; g.stroke(); g.restore(); }
  }
  const circle = (c, x, y, r, line) => paint(g => g.arc(x, y, r, 0, Math.PI * 2), c, x, y, r, line);
  const oval = (c, x, y, a, b, rot = 0, line) => paint(g => g.ellipse(x, y, a, b, rot, 0, Math.PI * 2), c, x, y, Math.max(a, b), line);
  const box = (c, x, y, w, h, r = 8, line) => paint(g => { const q = Math.min(r, w / 2, h / 2); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + h, q); g.arcTo(x + w, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + w, y, q); g.closePath(); }, c, x + w / 2, y + h / 2, Math.max(w, h) / 2, line);
  const poly = (c, pts, line) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2; paint(g => { pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); }, c, x, y, Math.max(Math.max(...xs) - x, Math.max(...ys) - y), line); };
  function stroke(pts, color, width) {
    const g = G; g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
    if (MODE === '2d') { path(); g.strokeStyle = INK; g.lineWidth = width + 11; g.stroke(); }
    path(); g.strokeStyle = MODE === '2d' ? color : shade(color, .7); g.lineWidth = width; g.stroke();
    if (MODE !== '2d') { g.save(); g.translate(-width * .14, -width * .08); path(); g.strokeStyle = color; g.lineWidth = width * .62; g.stroke(); if (MODE !== '25d') { g.translate(-width * .1, -width * .05); path(); g.strokeStyle = shade(color, 1.25); g.lineWidth = width * .2; g.stroke(); } g.restore(); }
  }
  const line = (pts, color, w) => { const g = G; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  function shadow(y, rx) {
    const g = G, s = g.createRadialGradient(0, y, 0, 0, y, rx);
    s.addColorStop(0, `rgba(0,0,0,${MODE === '2d' ? .18 : .45})`); s.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(0, y); g.scale(1, .2); g.translate(0, -y); g.fillStyle = s; g.beginPath(); g.arc(0, y, rx, 0, 7); g.fill(); g.restore();
  }

  /* ---------- চরিত্র ---------- */
  const C = (name, o) => ({name, skin: '#e8ae7e', hair: '#1d1512', hairStyle: 'short', eyes: 'round', glasses: false, outfit: 'shirt', color: '#2563eb', pants: '#334155', cap: 'none', beard: false, mustache: false, female: false, size: 1, ...o});
  const CHARS = {
    boy: C('ছেলে', {color: '#e8762b', size: .84}),
    girl: C('মেয়ে', {female: true, hairStyle: 'pony', outfit: 'frock', color: '#d6336c', size: .82}),
    father: C('বাবা', {mustache: true, color: '#2f855a', outfit: 'panjabi', size: 1.04}),
    mother: C('মা', {female: true, hairStyle: 'long', outfit: 'saree', color: '#c92a2a', size: 1}),
    grandpa: C('দাদা', {hair: '#e9ecef', beard: true, mustache: true, glasses: true, outfit: 'panjabi', color: '#f1f3f5', cap: 'tupi', size: .98}),
    grandma: C('দাদি', {female: true, hair: '#dee2e6', hairStyle: 'bun', glasses: true, outfit: 'saree', color: '#e9ecef', cap: 'veil', size: .93}),
    teacher: C('শিক্ষক', {glasses: true, color: '#f8f9fa', pants: '#212529', outfit: 'coat', size: 1.02}),
    doctor: C('ডাক্তার', {outfit: 'doctor', color: '#ffffff', hairStyle: 'side', glasses: true}),
    police: C('পুলিশ', {outfit: 'police', color: '#2b4c7e', pants: '#1c2b45', cap: 'police', mustache: true, size: 1.05}),
    villager: C('গ্রামবাসী', {skin: '#c68a5e', mustache: true, outfit: 'lungi', color: '#f4a261', pants: '#2a6f97', cap: 'gamcha'}),
    shopkeeper: C('দোকানদার', {hairStyle: 'bald', beard: true, outfit: 'panjabi', color: '#6741d9', size: .98}),
    goat: C('ছাগল', {animal: 'goat', color: '#efe6da', size: .8}),
    cow: C('গরু', {animal: 'cow', color: '#f8f1e7', size: 1})
  };
  const POSES = {stand: 'দাঁড়ানো', talk: 'কথা', walk: 'হাঁটা', run: 'দৌড়', jump: 'লাফ', sit: 'বসা', wave: 'হাত নাড়া', point: 'আঙুল দেখানো', happy: 'খুশি', sad: 'দুঃখ', angry: 'রাগ', shocked: 'অবাক'};

  function face(c, pose, t, mouth) {
    const g = G, y = -175, blink = (t + .7) % 3.4 > 3.25;
    const wide = pose === 'shocked';
    for (const s of [-1, 1]) {
      const x = s * 32;
      if (blink && !wide) line([[x - 13, y], [x + 13, y]], INK, 6);
      else if (pose === 'happy') { g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + 5, 14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, wide ? 20 : c.eyes === 'big' ? 18 : c.eyes === 'narrow' ? 15 : 15, wide ? 24 : c.eyes === 'narrow' ? 9 : c.eyes === 'big' ? 21 : 17, 0, 0, 7); g.fill();
        g.strokeStyle = shade(c.skin, .55); g.lineWidth = 2; g.stroke();
        g.fillStyle = '#23150f'; g.beginPath(); g.arc(x + Math.sin(t * .7) * 2.5, y + 2, wide ? 7 : c.eyes === 'narrow' ? 7 : 9, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 3, y - 2, 3, 0, 7); g.fill();
      }
      const lift = pose === 'shocked' ? -14 : 0, inner = pose === 'angry' ? 14 : pose === 'sad' ? -12 : 0;
      line([[x - s * -17, y - 30 + lift + (pose === 'angry' ? -6 : 4)], [x - s * 15, y - 30 + lift + inner]], c.hair === '#1d1512' ? INK : shade(c.hair, .6), 7);
      if (c.female) line([[x + s * 13, y - 9], [x + s * 22, y - 16]], INK, 4);
    }
    line([[0, y + 16], [6, y + 32], [-3, y + 34]], shade(c.skin, .7), 4);
    if (pose === 'happy' || pose === 'angry') for (const s of [-1, 1]) { g.fillStyle = 'rgba(230,80,90,.35)'; g.beginPath(); g.ellipse(s * 52, y + 34, 17, 11, 0, 0, 7); g.fill(); }
    const my = y + 56;
    if (mouth > .06 || pose === 'shocked') {
      const h = pose === 'shocked' ? 22 : 4 + mouth * 24, w = pose === 'shocked' ? 17 : 22 - mouth * 5;
      g.fillStyle = '#5b1a16'; g.beginPath(); g.ellipse(0, my, w, h, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
      if (h > 10) { g.save(); g.clip(); g.fillStyle = '#e8707a'; g.beginPath(); g.ellipse(0, my + h, w * .8, h * .55, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(-w, my - h, w * 2, h * .34); g.restore(); }
    } else {
      g.strokeStyle = '#7a2e22'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
      if (pose === 'sad' || pose === 'angry') g.arc(0, my + 24, 24, Math.PI * 1.22, Math.PI * 1.78);
      else g.arc(0, my - 18, 27, Math.PI * .22, Math.PI * .78);
      g.stroke();
    }
    if (pose === 'sad') { const d = (t % 1.5) / 1.5; g.fillStyle = `rgba(90,180,255,${1 - d})`; g.beginPath(); g.ellipse(-40, y + 18 + d * 46, 6, 10, 0, 0, 7); g.fill(); }
  }

  function head(c, pose, t, mouth) {
    const y = -170;
    if (c.cap === 'veil' || c.cap === 'hijab') poly(c.cap === 'hijab' ? c.capColor || '#7048e8' : shade(c.color, .9), [[0, y - 112], [-82, y - 86], [-105, y], [-118, y + 130], [118, y + 130], [105, y], [82, y - 86]]);
    else if (c.hairStyle === 'long') box(c.hair, -98, y - 70, 196, 215, 80);
    else if (c.hairStyle === 'pony') { oval(c.hair, 102, y + 20, 34, 66, -.45); circle('#e03131', 85, y - 36, 15); }
    else if (c.hairStyle === 'bun') circle(c.hair, 0, y - 98, 38);
    for (const s of [-1, 1]) circle(c.skin, s * 84, y, 20);
    oval(c.skin, 0, y, 86, 90);
    if (c.beard) paint(g => { g.moveTo(-82, y + 10); g.quadraticCurveTo(-80, y + 128, 0, y + 132); g.quadraticCurveTo(80, y + 128, 82, y + 10); g.quadraticCurveTo(45, y + 46, 0, y + 40); g.quadraticCurveTo(-45, y + 46, -82, y + 10); }, c.hair, 0, y + 75, 80);
    face(c, pose, t, mouth);
    if (c.mustache) paint(g => { g.moveTo(0, y + 37); g.quadraticCurveTo(-24, y + 31, -40, y + 52); g.quadraticCurveTo(-18, y + 47, 0, y + 46); g.quadraticCurveTo(18, y + 47, 40, y + 52); g.quadraticCurveTo(24, y + 31, 0, y + 37); }, c.hair, 0, y + 42, 40);
    const covered = c.cap === 'veil' || c.cap === 'hijab';
    if (covered) paint(g => { g.arc(0, y - 12, 94, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(0, y - 72, -94, y - 18); }, c.cap === 'hijab' ? c.capColor || '#7048e8' : shade(c.color, .9), 0, y - 70, 95);
    else if (c.hairStyle !== 'bald') paint(g => {
      g.moveTo(-88, y - 8); g.bezierCurveTo(-108, y - 130, 108, y - 130, 88, y - 8);
      if (c.hairStyle === 'side') { g.quadraticCurveTo(70, y - 76, -30, y - 58); g.quadraticCurveTo(-70, y - 50, -88, y - 8); }
      else if (c.hairStyle === 'curly') for (let i = 3; i >= -3; i--) g.quadraticCurveTo(i * 27 + 14, y - 36, i * 25 - 4, y - 60);
      else { g.quadraticCurveTo(62, y - 66, 24, y - 56); g.quadraticCurveTo(10, y - 76, -8, y - 56); g.quadraticCurveTo(-62, y - 68, -88, y - 8); }
    }, c.hair, 0, y - 70, 100);
    if (c.cap === 'tupi') paint(g => { g.arc(0, y - 62, 66, Math.PI, 0); g.closePath(); }, '#f8f9fa', 0, y - 95, 66);
    if (c.cap === 'cap') { paint(g => { g.arc(0, y - 52, 84, Math.PI, 0); g.closePath(); }, c.capColor || '#e03131', 0, y - 90, 84); box(shade(c.capColor || '#e03131', .75), 20, y - 62, 100, 18, 9); }
    if (c.cap === 'police') { box('#1c2b45', -84, y - 118, 168, 56, 24); box('#0b1220', -94, y - 72, 188, 20, 9); circle('#ffd43b', 0, y - 92, 13); }
    if (c.cap === 'gamcha') { box('#e03131', -92, y - 92, 184, 34, 17); for (let x = -70; x < 80; x += 28) line([[x, y - 89], [x, y - 61]], '#fff', 4); }
    if (c.glasses) { const g = G; g.strokeStyle = '#1b1b1b'; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 33, y - 4, 27, 0, 7); g.stroke(); } line([[-7, y - 6], [7, y - 6]], '#1b1b1b', 6); }
  }

  // হাত-পা দুই ভাঁজের: কাঁধ/কোমর থেকে কোণ অনুযায়ী
  const joint = (x, y, a, len) => [x + Math.sin(a) * len, y + Math.cos(a) * len];
  function human(c, pose, t, mouth) {
    const run = pose === 'run', moving = pose === 'walk' || run, w = t * (run ? 13 : 7.5), sit = pose === 'sit';
    const bob = moving ? -Math.abs(Math.sin(w)) * (run ? 24 : 10) : pose === 'jump' ? -Math.abs(Math.sin(t * 4.2)) * 110 : Math.sin(t * 2) * 3;
    shadow(300, 150 - (pose === 'jump' ? -bob * .5 : 0));
    const g = G; g.save(); g.translate(0, bob + (sit ? 62 : 0));
    if (run) g.rotate(.1);
    if (sit) { box('#8d5524', -125, 112, 250, 26, 8); for (const x of [-105, 85]) box('#6f4018', x, 130, 22, 106, 5); }
    const longDress = c.outfit === 'saree' || c.outfit === 'lungi';
    const pants = c.outfit === 'frock' ? c.skin : c.pants;
    for (const s of [-1, 1]) {
      const hip = [s * 30, 100], sw = moving ? Math.sin(w + (s > 0 ? Math.PI : 0)) : 0;
      let a1 = sw * (run ? .85 : .48), a2 = a1 - (moving ? Math.max(0, -Math.cos(w + (s > 0 ? Math.PI : 0))) * (run ? 1.3 : .7) : 0);
      if (pose === 'jump') { a1 = s * .35; a2 = -s * .25; }
      let knee = joint(...hip, a1, 92), foot = joint(...knee, a2, 92);
      if (sit) { knee = [s * 68, 128]; foot = [s * 74, 232]; }
      if (!longDress || moving || sit) stroke([hip, knee, foot], pants, c.outfit === 'frock' ? 30 : 42);
      oval(c.outfit === 'police' ? '#141414' : '#3b2418', foot[0] + s * 7 + (moving ? 8 : 0), foot[1] + 12, 34, 18);
    }
    if (c.outfit === 'saree') { poly(c.color, [[-62, -40], [62, -40], [104, sit ? 160 : 282], [-104, sit ? 160 : 282]]); line([[-100, sit ? 140 : 262], [100, sit ? 140 : 262]], '#ffd43b', 12); }
    if (c.outfit === 'lungi') { poly(c.pants, [[-62, 70], [62, 70], [80, sit ? 160 : 262], [-80, sit ? 160 : 262]]); for (const x of [-38, 0, 38]) line([[x, 90], [x * 1.2, sit ? 150 : 250]], shade(c.pants, 1.45), 6); }
    // ঘাড় ও শরীর
    box(shade(c.skin, .92), -24, -100, 48, 60, 10);
    if (c.outfit === 'frock') poly(c.color, [[-54, -68], [54, -68], [106, 150], [-106, 150]]);
    else if (c.outfit === 'panjabi') poly(c.color, [[-64, -68], [64, -68], [82, 165], [-82, 165]]);
    else if (c.outfit === 'doctor') poly('#ffffff', [[-68, -68], [68, -68], [78, 172], [-78, 172]]);
    else box(c.color, -68, -68, 136, 182, 34);
    if (c.outfit === 'coat') { poly('#343a40', [[-68, -66], [-14, -66], [-26, 110], [-68, 100]]); poly('#343a40', [[68, -66], [14, -66], [26, 110], [68, 100]]); poly('#c92a2a', [[-10, -62], [10, -62], [16, 40], [0, 62], [-16, 40]]); }
    if (c.outfit === 'doctor') { line([[0, -30], [0, 160]], '#adb5bd', 4); line([[-30, -62], [-34, 10], [0, 30], [30, 6], [28, -62]], '#343a40', 7); circle('#adb5bd', 0, 36, 14); box('#e03131', 30, 44, 26, 8, 2, false); box('#e03131', 39, 35, 8, 26, 2, false); }
    if (c.outfit === 'police') { box('#141414', -68, 80, 136, 22, 6); circle('#ffd43b', -34, -16, 14); box('#ffd43b', -10, 81, 20, 20, 3); }
    if (c.outfit === 'panjabi') { line([[0, -62], [0, 30]], shade(c.color, .6), 5); for (const y of [-40, -12, 16]) circle(shade(c.color, .5), 0, y, 5, false); }
    if (c.outfit === 'saree') poly(shade(c.color, 1.12), [[-66, -62], [-20, -68], [70, 84], [52, 122]]);
    if (c.outfit === 'shirt') paint(q => { q.moveTo(-30, -68); q.lineTo(0, -34); q.lineTo(30, -68); q.closePath(); }, shade(c.color, 1.5), 0, -55, 30);
    // হাত
    for (const s of [-1, 1]) {
      const sh = [s * 60, -44];
      let a1 = s * .2, a2 = s * .08;
      if (moving) { a1 = -Math.sin(w + (s > 0 ? Math.PI : 0)) * (run ? 1 : .55); a2 = a1 + (run ? 1.3 : .35); }
      if (pose === 'talk' && s > 0) { a1 = .65; a2 = 2.1 + Math.sin(t * 4.5) * .35; }
      if (pose === 'wave' && s > 0) { a1 = 2.15; a2 = 2.9 + Math.sin(t * 9) * .45; }
      if (pose === 'point' && s > 0) { a1 = 1.45; a2 = 1.62; }
      if (pose === 'jump' || pose === 'happy') { a1 = s * 2.25; a2 = s * (2.75 + Math.sin(t * 8) * .2); }
      if (pose === 'shocked') { a1 = s * 1.1; a2 = s * 2.9; }
      if (pose === 'angry') { a1 = s * .75; a2 = -s * .8; }
      if (pose === 'sad') { a1 = s * .08; a2 = -s * .05; }
      if (sit) { a1 = s * .3; a2 = -s * .6; }
      const el = joint(...sh, a1, 78), hand = joint(...el, a2, 74);
      stroke([sh, el, hand], c.outfit === 'doctor' ? '#ffffff' : c.outfit === 'coat' ? '#343a40' : c.color, 36);
      circle(c.skin, ...hand, 22);
      if (pose === 'point' && s > 0) stroke([hand, [hand[0] + 34, hand[1] - 4]], c.skin, 13);
    }
    g.save();
    const tilt = pose === 'sad' ? .08 : pose === 'talk' ? Math.sin(t * 3) * .04 : Math.sin(t * 1.3) * .02;
    g.translate(0, -90); g.rotate(tilt); g.translate(0, 90); if (pose === 'sad') g.translate(0, 8);
    head(c, pose, t, mouth); g.restore();
    if (pose === 'angry') for (const [x, y] of [[92, -262]]) { line([[x, y], [x + 16, y + 16]], '#e03131', 8); line([[x + 34, y], [x + 18, y + 16]], '#e03131', 8); line([[x, y + 42], [x + 16, y + 26]], '#e03131', 8); line([[x + 34, y + 42], [x + 18, y + 26]], '#e03131', 8); }
    g.restore();
  }

  function animal(c, pose, t, mouth) {
    const cow = c.animal === 'cow', moving = pose === 'walk' || pose === 'run', w = t * (pose === 'run' ? 12 : 6);
    shadow(300, 210);
    const g = G; g.save();
    if (pose === 'jump') g.translate(0, -Math.abs(Math.sin(t * 4)) * 90);
    for (const [x, d] of [[-100, 1], [-45, -1], [55, 1], [110, -1]]) {
      const sw = moving ? Math.sin(w) * d * 30 : 0;
      stroke([[x, 130], [x + sw, 280]], shade(c.color, .88), cow ? 36 : 26); box('#4a3428', x + sw - 20, 268, 40, 28, 8);
    }
    stroke([[-145, 80], [-190, 100 + Math.sin(t * 5) * 25], [-200, 170]], c.color, 16);
    oval(c.color, 0, 100, cow ? 170 : 140, cow ? 100 : 82);
    if (cow) { oval('#5c3d2e', -55, 70, 55, 42, .3, false); oval('#5c3d2e', 60, 130, 45, 30, -.4, false); oval('#f4a6b7', 20, 190, 42, 26); }
    g.save(); g.translate(125, 0); g.rotate(Math.sin(t * 2) * .05);
    for (const s of [-1, 1]) { oval(c.color, s * 80, -32, 40, 17, s * .45); stroke([[s * 30, -82], [s * 46, -132], [s * (cow ? 68 : 30), -150]], '#bfa77f', 15); }
    oval(c.color, 0, -15, 72, 82);
    for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 28, -34, 15, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(s * 28 + 2, -32, (t % 3 > 2.85) ? 2 : 8, 0, 7); g.fill(); }
    oval(cow ? '#f4a6b7' : '#e8b4a8', 0, 34, 52, 38);
    for (const s of [-1, 1]) { g.fillStyle = INK; g.beginPath(); g.ellipse(s * 18, 25, 6, 8, 0, 0, 7); g.fill(); }
    if (mouth > .06) { g.fillStyle = '#5b1a16'; g.beginPath(); g.ellipse(0, 52, 18, 4 + mouth * 16, 0, 0, 7); g.fill(); } else line([[-16, 52], [0, 57], [16, 52]], INK, 5);
    if (!cow) poly(c.color, [[-18, 70], [18, 70], [0, 118]]);
    g.restore(); g.restore();
  }

  // চরিত্র আঁকে; box: 300 x 620, কেন্দ্র (0,0)
  function drawChar(g, spec, opt) {
    G = g; MODE = opt.mode || '2d';
    const c = {...CHARS.boy, ...spec};
    g.save(); g.translate(0, 12);
    if (opt.flip) g.scale(-1, 1);
    g.scale(c.size, c.size); g.translate(0, (1 - c.size) * 300 / c.size);
    (c.animal ? animal : human)(c, opt.pose || 'stand', opt.t || 0, opt.mouth || 0);
    g.restore();
  }

  /* ---------- জিনিস (props) ---------- */
  const PROPS = {
    car: ['গাড়ি', 420, 220], boat: ['নৌকা', 460, 300], tree: ['গাছ', 340, 460], chair: ['চেয়ার', 200, 300], table: ['টেবিল', 340, 210],
    bed: ['খাট', 440, 240], book: ['বই', 220, 170], umbrella: ['ছাতা', 340, 330], cash: ['টাকা', 260, 170], phone: ['ফোন', 140, 260]
  };
  const PAINT = {
    car(t, col) { shadow(95, 230); box(col, -200, -20, 400, 90, 40); poly(col, [[-110, -18], [-70, -100], [80, -100], [140, -18]]); poly('#bde0fe', [[-86, -24], [-58, -84], [-6, -84], [-6, -24]]); poly('#bde0fe', [[14, -24], [14, -84], [70, -84], [112, -24]]); circle('#ffe066', 188, 12, 14); for (const x of [-120, 120]) { circle('#222', x, 72, 44); circle('#adb5bd', x, 72, 19); line([[x + Math.cos(t * 6) * 18, 72 + Math.sin(t * 6) * 18], [x - Math.cos(t * 6) * 18, 72 - Math.sin(t * 6) * 18]], '#555', 6); } },
    boat(t) { G.rotate(Math.sin(t * 1.6) * .04); box('#6f4018', -8, -150, 16, 200, 4); poly('#fff3bf', [[10, -145], [150, 20], [10, 20]]); poly('#e03131', [[-10, -120], [-95, 20], [-10, 20]]); paint(g => { g.moveTo(-230, 30); g.quadraticCurveTo(-150, 150, 0, 140); g.quadraticCurveTo(150, 150, 230, 30); g.quadraticCurveTo(0, 74, -230, 30); }, '#8d5524', 0, 90, 220); line([[-170, 84], [170, 84]], '#5c3410', 9); },
    tree(t) { shadow(225, 140); poly('#7b4f2c', [[-30, 225], [-18, 20], [18, 20], [30, 225]]); const s = Math.sin(t * 1.2) * 5; for (const [x, y, r, c] of [[-90, -20, 80, '#2f9e44'], [90, -30, 85, '#2b8a3e'], [0, -120, 105, '#37b24d'], [-55, -90, 80, '#40c057'], [60, -100, 75, '#37b24d'], [0, -30, 85, '#2f9e44']]) circle(c, x + s * (-y / 100), y, r); for (const [x, y] of [[-70, -40], [45, -100], [80, 0]]) circle('#fa5252', x + s, y, 14); },
    chair(t, col) { shadow(145, 110); box(col, -80, -150, 26, 190, 8); box(col, -80, -140, 160, 40, 12); box(col, -86, 20, 176, 34, 10); for (const x of [-78, 58]) box(shade(col, .7), x, 52, 22, 94, 5); },
    table(t) { shadow(100, 190); box('#a8652f', -165, -80, 330, 36, 10); for (const x of [-145, 115]) box('#8d5524', x, -46, 30, 146, 6); box('#8d5524', -145, 0, 290, 20, 6); },
    bed(t, col) { shadow(115, 240); box('#8d5524', -220, -110, 36, 230, 10); box('#8d5524', 185, -30, 32, 150, 10); box('#f8f9fa', -190, -10, 380, 60, 18); box(col, -70, -22, 260, 74, 20); box('#ffffff', -178, -50, 100, 48, 22); box('#a8652f', -190, 45, 380, 36, 8); },
    book() { poly('#c92a2a', [[-105, -55], [0, -30], [105, -55], [105, 70], [0, 85], [-105, 70]]); poly('#fff9db', [[-92, -68], [0, -42], [0, 66], [-92, 48]]); poly('#fff3bf', [[92, -68], [0, -42], [0, 66], [92, 48]]); for (let i = 0; i < 4; i++) { line([[-76, -40 + i * 22], [-18, -24 + i * 22]], '#868e96', 4); line([[18, -24 + i * 22], [76, -40 + i * 22]], '#868e96', 4); } },
    umbrella(t, col) { line([[0, -100], [0, 120]], '#495057', 14); line([[0, 118], [-6, 146], [-34, 146], [-42, 124]], '#495057', 14); paint(g => { g.moveTo(-170, -40); g.bezierCurveTo(-165, -210, 165, -210, 170, -40); for (let i = 2; i >= -2; i--) g.quadraticCurveTo(i * 68 + 34, -84, i * 68 - 34, -40); g.closePath(); }, col, 0, -110, 170); circle('#495057', 0, -168, 10); },
    cash() { for (let i = 2; i >= 0; i--) { box(i % 2 ? '#8ce99a' : '#69db7c', -115 + i * 8, -60 + i * 16, 220, 100, 10); } circle('#2b8a3e', -5, -10, 32); const g = G; g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('৳', -5, -8); },
    phone(t, col) { box('#1f1f23', -65, -125, 130, 250, 24); box(col, -54, -102, 108, 200, 8); circle('#495057', 0, -114, 5, false); box('#495057', -24, 107, 48, 7, 3, false); box('#ffffff', -36, -70, 72, 14, 7, false); box('#ffffff', -36, -40, 52, 14, 7, false); circle('#ffffff', 0, 40, 26, false); }
  };
  function drawProp(g, kind, opt) { G = g; MODE = opt.mode || '2d'; g.save(); (PAINT[kind] || PAINT.table)(opt.t || 0, opt.color || '#e03131'); g.restore(); }

  /* ---------- ঘুরন্ত 3D বস্তু ---------- */
  const OBJECTS = {cube: 'ঘনক', coin: 'কয়েন', sphere: 'গোলক', gift: 'উপহার', phone: 'ফোন', trophy: 'ট্রফি'};
  function draw3D(g, kind, t, color) {
    G = g; MODE = '3d';
    const r = 130, a = t * 1.5;
    g.save(); shadow(185, 150); g.translate(0, Math.sin(t * 2) * 10);
    if (kind === 'sphere') { circle(color, 0, 0, r, false); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, r * Math.abs(Math.cos(a)), r * .98, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(0, 0, r, r * .3, 0, 0, 7); g.stroke(); }
    else if (kind === 'coin') { const c = Math.cos(a), w = Math.max(.07, Math.abs(c)), edge = Math.sin(a) * 26; for (let i = 8; i >= 0; i--) { g.fillStyle = i ? '#a8790c' : '#f7c531'; g.beginPath(); g.ellipse(edge * i / 8, 0, r * w, r, 0, 0, 7); g.fill(); } g.scale(w, 1); g.strokeStyle = '#8a6300'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r * .78, 0, 7); g.stroke(); g.fillStyle = '#8a6300'; g.font = 'bold 150px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('৳', 0, 8); }
    else if (kind === 'trophy') { const sq = .82 + .18 * Math.abs(Math.cos(a)); g.scale(sq, 1); for (const s of [-1, 1]) { g.strokeStyle = '#c99a0e'; g.lineWidth = 22; g.beginPath(); g.arc(s * 100, -72, 46, 0, 7); g.stroke(); } paint(q => { q.moveTo(-105, -135); q.lineTo(105, -135); q.bezierCurveTo(100, 40, 30, 55, 18, 70); q.lineTo(-18, 70); q.bezierCurveTo(-30, 55, -100, 40, -105, -135); }, '#f7c531', 0, -45, 120, false); box('#f7c531', -18, 62, 36, 62, 4, false); box('#8d5524', -82, 120, 164, 52, 10, false); g.fillStyle = '#fff3bf'; g.font = 'bold 80px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 0, -55); }
    else if (kind === 'phone') { const c = Math.cos(a * .7), w = .35 + .65 * Math.abs(c); g.fillStyle = '#4b4b55'; box('#4b4b55', -82 * w + 16 * Math.sin(a * .7), -165, 164 * w, 330, 30, false); box('#141418', -82 * w, -165, 164 * w, 330, 30, false); box(color, -70 * w, -140, 140 * w, 280, 14, false); g.scale(w, 1); for (let i = 0; i < 3; i++) box('#ffffff', -48, -95 + i * 50, 96 - i * 18, 24, 12, false); circle('#ffffff', 0, 80, 30, false); }
    else {
      // ঘনক বা উপহার: আসল 3D ঘূর্ণন
      const s = 105, tilt = .5, pts = [];
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
        const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a), Y = y * Math.cos(tilt) - Z * Math.sin(tilt), Z2 = y * Math.sin(tilt) + Z * Math.cos(tilt), p = 4.5 / (4.5 - Z2);
        pts.push({x: X * s * p, y: Y * s * p, z: Z2, o: [x, y, z]});
      }
      const faces = [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1]].map(([axis, sign]) => {
        const f = pts.filter(p => p.o[axis] === sign), cx = f.reduce((q, p) => q + p.x, 0) / 4, cy = f.reduce((q, p) => q + p.y, 0) / 4;
        f.sort((m, n) => Math.atan2(m.y - cy, m.x - cx) - Math.atan2(n.y - cy, n.x - cx));
        return {f, z: f.reduce((q, p) => q + p.z, 0) / 4, k: axis === 1 ? (sign < 0 ? 1.28 : .55) : axis === 0 ? 1 : .76, axis};
      }).sort((m, n) => m.z - n.z).slice(3);
      for (const {f, k, axis} of faces) {
        g.beginPath(); f.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); g.fillStyle = shade(color, k); g.fill(); g.strokeStyle = shade(color, 1.35); g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
        if (kind === 'gift') { const mid = (i, j) => [(f[i].x + f[j].x) / 2, (f[i].y + f[j].y) / 2]; line([mid(0, 1), mid(2, 3)], '#fff3bf', 22); if (axis === 1) line([mid(1, 2), mid(3, 0)], '#fff3bf', 22); }
      }
      if (kind === 'gift') for (const q of [-1, 1]) { g.strokeStyle = '#ffd43b'; g.lineWidth = 18; g.beginPath(); g.ellipse(q * 34, -138, 36, 20, q * .5, 0, 7); g.stroke(); }
    }
    g.restore();
  }

  /* ---------- দৃশ্য (backgrounds) ---------- */
  const SCENES = {village: 'গ্রাম', river: 'নদী ও নৌকা', city: 'শহরের রাস্তা', home: 'ঘরের ভেতর', school: 'স্কুল', hospital: 'হাসপাতাল', market: 'বাজার', police: 'থানা', night: 'রাতের আকাশ'};
  // সবকিছু 1000 x 1000 "জগৎ"-এ আঁকা; horizon = 640
  function sky(a, b) { const g = G, s = g.createLinearGradient(0, -900, 0, 660); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(-900, -900, 2800, 1600); }
  const sun = (x, y, r, c = '#ffd43b') => { const g = G, s = g.createRadialGradient(x, y, r * .4, x, y, r * 3); s.addColorStop(0, c + 'aa'); s.addColorStop(1, c + '00'); g.fillStyle = s; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); circle(c, x, y, r, false); };
  const cloud = (x, y, k) => { const g = G; g.fillStyle = 'rgba(255,255,255,.92)'; for (const [a, b, r] of [[0, 0, 38], [42, -14, 48], [90, 2, 34], [45, 14, 40]]) { g.beginPath(); g.arc(x + a * k, y + b * k, r * k, 0, 7); g.fill(); } };
  const hills = (c, base, amp, phase) => { const pts = [[-900, 700]]; for (let x = -900; x <= 1900; x += 100) pts.push([x, base - amp * (.6 + .4 * Math.sin(x / 190 + phase))]); pts.push([1900, 700]); poly(c, pts, false); };
  const ground = (c, y = 640) => { const g = G, s = g.createLinearGradient(0, y, 0, 1100); s.addColorStop(0, c); s.addColorStop(1, shade(c, MODE === '2d' ? .9 : .6)); g.fillStyle = s; g.fillRect(-900, y, 2800, 1300); };
  const tree = (x, y, k, t) => { G.save(); G.translate(x, y - 225 * k); G.scale(k, k); PAINT.tree(t); G.restore(); };
  const hut = (x, y, k, wall, roof) => { const g = G; g.save(); g.translate(x, y); g.scale(k, k); box(wall, -110, -150, 220, 150, 4); poly(roof, [[-145, -140], [-60, -245], [60, -245], [145, -140]]); box('#6f4018', -30, -100, 60, 100, 4); box('#ffd43b', -86, -108, 40, 40, 3); box('#ffd43b', 48, -108, 40, 40, 3); g.restore(); };
  const building = (x, y, w, h, c, lit) => { box(c, x, y - h, w, h, 4); for (let r = y - h + 24; r < y - 60; r += 62) for (let q = x + 18; q < x + w - 30; q += 52) box(lit && hash(q * 3 + r) > .45 ? '#ffe066' : shade(c, 1.45), q, r, 28, 34, 3, false); };
  const sign = (x, y, text, bg = '#ffffff', ink = '#1c1c1c', w = 360) => { box(bg, x - w / 2, y - 36, w, 72, 10); const g = G; g.fillStyle = ink; g.font = "bold 42px 'Hind Siliguri','Noto Sans Bengali',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 2, w - 24); };
  const room = (wall, floor) => { sky(shade(wall, 1.1), wall); ground(floor); box(shade(floor, .7), -900, 628, 2800, 22, 0, false); };
  const windowAt = (x, y, night) => { box('#ffffff', x - 120, y - 110, 240, 220, 10); box(night ? '#14213d' : '#a5d8ff', x - 104, y - 94, 208, 188, 4, false); if (!night) { sun(x + 55, y - 45, 24); hills('#69db7c', y + 94, 0, 0); } box('#ffffff', x - 104, y - 6, 208, 12, 2, false); box('#ffffff', x - 6, y - 94, 12, 188, 2, false); };

  // প্রতিটা দৃশ্য = [গভীরতা, আঁকা]; গভীরতা বেশি মানে ক্যামেরার কাছে, তাই বেশি সরে
  const WORLD = {
    village: [[.05, t => { sky('#74c0fc', '#e7f5ff'); sun(800, 150, 62); }], [.12, t => { cloud((t * 16) % 1300 - 150, 160, 1.1); cloud((t * 10 + 600) % 1300 - 150, 270, .75); }], [.25, () => hills('#8fbf9a', 640, 170, 1)], [.55, t => { hills('#69a85c', 665, 70, 3); hut(230, 660, 1, '#e9c46a', '#9c6644'); hut(720, 645, .75, '#f4d8a8', '#868e96'); tree(470, 655, .7, t); tree(960, 660, .9, t); }], [1, t => { ground('#8ac451', 665); poly('#d9b382', [[420, 668], [520, 668], [760, 1400], [180, 1400]], false); }]],
    river: [[.05, () => { sky('#ffa94d', '#ffe8cc'); sun(520, 420, 75, '#ffd43b'); }], [.15, t => cloud((t * 12) % 1300 - 150, 190, 1)], [.3, t => { hills('#5c7c5a', 560, 110, 2); for (let x = 60; x < 1000; x += 170) tree(x, 545, .35, t); }], [.7, t => { const g = G, s = g.createLinearGradient(0, 545, 0, 1100); s.addColorStop(0, '#74c0fc'); s.addColorStop(1, '#1864ab'); g.fillStyle = s; g.fillRect(-900, 545, 2800, 900); for (let i = 0; i < 40; i++) { const x = ((hash(i) * 1500 + t * 30 * (1 + i % 3)) % 1500) - 250, y = 570 + i * 13; line([[x, y], [x + 70, y]], 'rgba(255,255,255,.45)', 5); } g.save(); g.translate(720 + Math.sin(t * .4) * 60, 640); g.scale(.55, .55); PAINT.boat(t); g.restore(); }], [1.1, () => poly('#8ac451', [[-900, 830], [160, 810], [420, 900], [520, 1400], [-900, 1400]], false)]],
    city: [[.05, () => { sky('#a5d8ff', '#f1f3f5'); sun(160, 140, 50); }], [.2, () => { for (let i = -4; i < 12; i++) building(i * 150, 640, 130, 250 + hash(i + 20) * 230, '#adb5bd'); }], [.5, () => { const cols = ['#e8590c', '#1971c2', '#ae3ec9', '#2f9e44', '#f08c00']; for (let i = -3; i < 8; i++) building(i * 230, 655, 200, 170 + hash(i) * 170, cols[(i + 10) % 5], true); }], [1, t => { ground('#adb5bd', 655); box('#495057', -900, 720, 2800, 210, 0, false); for (let x = -900; x < 1900; x += 180) box('#ffd43b', x, 815, 90, 14, 4, false); G.save(); G.translate(((t * 260) % 1900) - 450, 760); G.scale(.6, .6); PAINT.car(t, '#e03131'); G.restore(); }]],
    home: [[.3, () => { room('#ffe8cc', '#b08968'); }], [.45, t => { windowAt(260, 290); box('#8d5524', 640, 190, 210, 170, 8); box('#a5d8ff', 656, 206, 178, 138, 4, false); hills('#69db7c', 344, 0, 0); circle('#ffd43b', 700, 250, 22, false); poly('#2f9e44', [[660, 344], [740, 260], [830, 344]], false); }], [.75, t => { G.save(); G.translate(800, 560); PAINT.bed(t, '#4dabf7'); G.restore(); G.save(); G.translate(110, 580); G.scale(.8, .8); PAINT.table(t); G.restore(); G.save(); G.translate(110, 455); G.scale(.6, .6); PAINT.book(); G.restore(); }], [1, () => oval('#c92a2a', 500, 840, 330, 90, 0, false)]],
    school: [[.3, () => room('#d3f9d8', '#ced4da')], [.45, () => { box('#8d5524', 190, 160, 620, 330, 10); box('#2b5d43', 210, 180, 580, 290, 4, false); const g = G; g.fillStyle = '#f8f9fa'; g.textAlign = 'center'; g.font = "bold 62px 'Hind Siliguri',sans-serif"; g.fillText('অ আ ই ঈ উ ঊ', 500, 280); g.font = "bold 54px 'Hind Siliguri',sans-serif"; g.fillText('১ + ১ = ২', 500, 390); circle('#ffffff', 900, 170, 45); line([[900, 170], [900, 140]], INK, 6); line([[900, 170], [924, 180]], INK, 6); }], [.8, t => { for (const x of [90, 910]) { G.save(); G.translate(x, 690); G.scale(.75, .75); PAINT.table(t); G.restore(); } }]],
    hospital: [[.3, () => room('#e7f5ff', '#dee2e6')], [.45, () => { sign(500, 130, 'হাসপাতাল', '#e03131', '#ffffff', 320); box('#ffffff', 760, 200, 130, 130, 14); box('#e03131', 808, 218, 34, 94, 4, false); box('#e03131', 778, 248, 94, 34, 4, false); windowAt(220, 330); }], [.75, t => { G.save(); G.translate(780, 580); PAINT.bed(t, '#74c0fc'); G.restore(); line([[540, 660], [540, 300], [590, 300]], '#868e96', 10); box('#c5f6fa', 566, 300, 48, 80, 10); }]],
    market: [[.05, () => sky('#99e9f2', '#fff9db')], [.25, () => { for (let i = -3; i < 9; i++) building(i * 190, 580, 170, 180 + hash(i) * 110, '#ced4da'); }], [.6, t => { const cols = ['#e03131', '#1971c2', '#2f9e44']; [['মুদি দোকান', 150], ['ফল', 500], ['কাপড়', 850]].forEach(([name, x], i) => { box('#d9a066', x - 150, 430, 300, 230, 6); box('#8d5524', x - 160, 560, 320, 100, 6); for (let k = 0; k < 6; k++) poly(k % 2 ? '#fff' : cols[i], [[x - 168 + k * 56, 370], [x - 112 + k * 56, 370], [x - 108 + k * 56, 440], [x - 172 + k * 56, 440]]); sign(x, 335, name, '#fff3bf', '#5c3410', 270); for (let k = 0; k < 9; k++) circle(['#fa5252', '#fcc419', '#51cf66'][(k + i) % 3], x - 120 + k * 30, 545 - (k % 2) * 8, 20); }); }], [1, () => { ground('#c2a47e', 660); }]],
    police: [[.05, () => sky('#a5d8ff', '#e7f5ff')], [.3, t => { hills('#8fbf9a', 640, 90, 4); tree(40, 650, .8, t); tree(970, 650, .8, t); }], [.55, () => { box('#f1e3c6', 180, 260, 640, 400, 6); box('#1c4e80', 160, 230, 680, 60, 8); sign(500, 345, 'থানা', '#1c4e80', '#ffffff', 280); box('#5c3410', 440, 470, 120, 190, 4); for (const x of [230, 680]) { box('#a5d8ff', x, 430, 100, 110, 4); for (let k = 1; k < 4; k++) line([[x + k * 25, 432], [x + k * 25, 538]], '#495057', 5); } line([[880, 660], [880, 200]], '#868e96', 10); box('#006a4e', 880, 200, 130, 80, 2); circle('#f42a41', 938, 240, 23, false); }], [1, () => { ground('#b7a99a', 660); }]],
    night: [[.03, t => { sky('#0b1030', '#3b2f6b'); const g = G; g.fillStyle = '#fff'; for (let i = 0; i < 130; i++) { g.globalAlpha = .3 + .7 * Math.abs(Math.sin(t * 1.5 + i)); g.beginPath(); g.arc(hash(i) * 2000 - 500, hash(i + 99) * 1100 - 560, 2 + hash(i + 7) * 3, 0, 7); g.fill(); } g.globalAlpha = 1; sun(790, 170, 58, '#fff3bf'); circle('#3b2f6b', 812, 154, 46, false); }], [.3, () => hills('#1d2145', 640, 150, 5)], [.6, t => { hills('#141833', 670, 60, 2); hut(250, 662, .8, '#3d3a5c', '#241f3d'); tree(850, 665, .65, t); }], [1, () => ground('#1f3a2b', 670)]]
  };
  const FRONT = {village: [1.6, t => { for (const [x, k] of [[-40, 1], [1040, 1.2]]) for (let i = 0; i < 7; i++) line([[x + i * 16 - 50, 1080], [x + i * 22 - 66 + Math.sin(t * 2 + i) * 10, 960 - (i % 3) * 30 * k]], '#2b8a3e', 12); }], river: [1.6, t => { for (let i = 0; i < 9; i++) line([[i * 14 - 40, 1080], [i * 19 - 60 + Math.sin(t * 1.7 + i) * 12, 900 + (i % 3) * 40]], '#5c940d', 10); }], city: [1.6, () => { line([[960, 1100], [960, 420], [900, 400]], '#343a40', 22); circle('#ffe066', 895, 410, 24); }], night: [1.6, t => { for (let i = 0; i < 14; i++) { const x = hash(i) * 1000 + Math.sin(t + i) * 40, y = 650 + hash(i + 4) * 300 + Math.cos(t * 1.3 + i) * 30; G.fillStyle = `rgba(210,255,120,${.4 + .6 * Math.abs(Math.sin(t * 3 + i))})`; G.beginPath(); G.arc(x, y, 6, 0, 7); G.fill(); } }]};

  // opt: {t, mode, pan(-1..1), zoom}
  function place(g, W, H, depth, opt) {
    const k = Math.max(H / 1000, W / 1000), parallax = opt.mode === '2d' ? .5 : depth;
    const z = 1 + ((opt.zoom || 1) - 1) * parallax;
    // দিগন্ত সবসময় ফ্রেমের 64% উচ্চতায়
    g.translate(W / 2, H * .64); g.scale(z * k, z * k); g.translate(-500 - (opt.pan || 0) * 90 * parallax, -640);
  }
  let blurBuffer = null;
  function drawBack(g, name, W, H, opt) {
    const layers = WORLD[name] || WORLD.village;
    const render = (ctx, w, h, list) => { for (const [depth, fn] of list) { G = ctx; MODE = opt.mode; ctx.save(); place(ctx, w, h, depth, opt); fn(opt.t); ctx.restore(); } };
    if (opt.mode !== '4d') return render(g, W, H, layers);
    // 4D: দূরের স্তর ছোট canvas-এ এঁকে বড় করা মানে সস্তা depth-of-field
    const w = Math.round(W / 3), h = Math.round(H / 3);
    if (!blurBuffer || blurBuffer.width !== w || blurBuffer.height !== h) blurBuffer = newCanvas(w, h);
    const far = layers.filter(l => l[0] < .5);
    if (far.length) { render(blurBuffer.getContext('2d'), w, h, far); g.save(); g.filter = `blur(${Math.max(1, W / 600)}px)`; g.drawImage(blurBuffer, -4, -4, W + 8, H + 8); g.restore(); }
    render(g, W, H, layers.filter(l => l[0] >= .5));
  }
  function drawFront(g, name, W, H, opt) {
    const f = FRONT[name];
    if (f && opt.mode !== '2d') { G = g; MODE = opt.mode; g.save(); place(g, W, H, f[0], opt); if (opt.mode === '4d') g.filter = 'blur(4px)'; f[1](opt.t); g.restore(); }
  }
  // 4D: চরিত্রের পেছনে (back) ও সামনে (front) বায়ুমণ্ডল
  function atmosphere(g, W, H, t, weather, phase) {
    if (phase === 'back') {
      g.save(); g.globalCompositeOperation = 'screen'; g.translate(W * .85, -H * .1);
      for (let i = 0; i < 6; i++) { g.save(); g.rotate(.25 + i * .22 + Math.sin(t * .4 + i) * .04); const s = g.createLinearGradient(0, 0, 0, H * 1.3); s.addColorStop(0, `rgba(255,230,170,${.2 + .1 * Math.sin(t + i * 2)})`); s.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = s; g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.lineTo(W * .09, H * 1.3); g.lineTo(-W * .09, H * 1.3); g.fill(); g.restore(); }
      g.restore();
      FX.particles(g, W, H, t, weather || 'dust', {depth: .6, density: .6, seed: 3});
    } else {
      g.save(); if (!weather || weather === 'dust') g.filter = 'blur(3px)';
      FX.particles(g, W, H, t, weather || 'dust', {depth: 2, density: .18, seed: 11}); g.restore();
    }
  }
  function lightning(g, W, H, age) {
    if (age < 0 || age > .7) return;
    const a = age < .1 ? 1 - age * 4 : age < .18 ? .2 : age < .26 ? .75 : (0.7 - age);
    g.fillStyle = `rgba(225,235,255,${clamp(a) * .8})`; g.fillRect(0, 0, W, H);
    if (age < .3) { g.strokeStyle = '#fff'; g.lineWidth = W / 160; g.beginPath(); let x = W * .72, y = 0; g.moveTo(x, y); for (let i = 0; i < 9; i++) { x += (hash(i * 5) - .55) * W * .14; y += H * .055; g.lineTo(x, y); } g.stroke(); }
  }

  /* ---------- গল্প importer ---------- */
  const PLACE_WORDS = [['river', 'নদী ঘাট নৌকা'], ['school', 'স্কুল ক্লাস মাদ্রাসা'], ['hospital', 'হাসপাতাল ডাক্তারখানা'], ['police', 'থানা পুলিশ'], ['market', 'বাজার দোকান হাট'], ['home', 'ঘর বাড়ি'], ['city', 'শহর রাস্তা'], ['night', 'রাত আকাশ'], ['village', 'গ্রাম মাঠ']];
  const CHAR_WORDS = [['grandma', 'দাদি দাদী নানি নানী বুড়ি'], ['grandpa', 'দাদা দাদু নানা বুড়ো'], ['mother', 'মা আম্মু আম্মা খালা চাচি ভাবি'], ['father', 'বাবা আব্বু আব্বা চাচা মামা'], ['teacher', 'শিক্ষক স্যার মাস্টার'], ['doctor', 'ডাক্তার'], ['police', 'পুলিশ দারোগা'], ['shopkeeper', 'দোকানদার দোকানি'], ['villager', 'কৃষক চাষি মাঝি গ্রামবাসী'], ['goat', 'ছাগল'], ['cow', 'গরু গাভী'], ['girl', 'মেয়ে রিমা মিতু সুমি রিয়া ফাতেমা আয়েশা']];
  const POSE_WORDS = [['walk', 'হাঁটে হাঁটা হেঁটে'], ['run', 'দৌড়'], ['jump', 'লাফ'], ['wave', 'হাত নাড়ে বিদায়'], ['point', 'দেখায় আঙুল ইশারা'], ['sit', 'বসে বসা'], ['sad', 'দুঃখ কাঁদে কান্না'], ['happy', 'খুশি হাসে হাসি আনন্দ'], ['angry', 'রাগ'], ['shocked', 'অবাক ভয় চমকে']];
  const match = (text, table) => table.find(([, words]) => words.split(' ').some(w => text.includes(w)))?.[0];
  const wordMatch = (text, table) => { const parts = text.split(/[\s()]+/); return table.find(([, words]) => words.split(' ').some(w => parts.includes(w)))?.[0]; };
  function parseStory(script, custom = {}) {
    const scenes = [], cast = {};
    let place = 'village', scene = null, spare = 0;
    const open = () => { scene = {place, lines: []}; scenes.push(scene); };
    for (const raw of script.split('\n').map(x => x.trim()).filter(Boolean)) {
      if (raw.startsWith('#')) { place = match(raw, PLACE_WORDS) || 'village'; open(); continue; }
      const m = raw.match(/^([^:：]{1,40})[:：](.*)$/);
      if (!scene) open();
      if (!m) { scene.lines.push({narration: raw}); continue; }
      let [, who, say] = m; who = who.trim();
      const role = who.match(/\((.*?)\)/)?.[1] || '', name = who.replace(/\(.*?\)/g, '').trim();
      const acts = [...say.matchAll(/\((.*?)\)/g)].map(x => x[1]).join(' ');
      say = say.replace(/\(.*?\)/g, '').trim();
      if (!cast[name]) cast[name] = Object.keys(custom).find(k => custom[k].name === name) || wordMatch(role, CHAR_WORDS) || wordMatch(name, CHAR_WORDS) || ['boy', 'villager', 'father', 'girl'][spare++ % 4];
      scene.lines.push({name, say, pose: match(acts, POSE_WORDS) || 'talk'});
    }
    return {scenes: scenes.filter(s => s.lines.length), cast};
  }
  const storyPrompt = topic => `একটা বাংলা কার্টুন গল্পের স্ক্রিপ্ট লেখো। বিষয়: ${topic || '(বিষয়)'}
শুধু এই ফরম্যাটে দেবে, বাড়তি কিছু না:
# গ্রাম
করিম (বাবা): চলো যাই। (হাঁটে)
রিমা (মেয়ে): কোথায় যাব বাবা? (অবাক)
# বাজার
করিম (বাবা): এই যে বাজার! (খুশি)
জায়গা: গ্রাম, নদী, শহর, ঘর, স্কুল, হাসপাতাল, বাজার, থানা, রাত।
ভঙ্গি: হাঁটে, দৌড়, লাফ, হাত নাড়ে, দেখায়, বসে, দুঃখ, খুশি, রাগ, অবাক।
প্রতি লাইনে ছোট সংলাপ, মোট ১০-১৬ লাইন।`;
  return {MODES, CHARS, POSES, PROPS, OBJECTS, SCENES, drawChar, drawProp, draw3D, drawBack, drawFront, atmosphere, lightning, parseStory, storyPrompt, shade};
})();
