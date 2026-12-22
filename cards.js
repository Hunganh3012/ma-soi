'use strict';
/* Lá bài minh họa tự vẽ (khung 100x140) và ảnh lá bài người dùng tự chụp */
const P2 = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
const C2 = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const L2 = (d, s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SKIN = '#e9b98f', INK = '#14142a', GOLD = '#f6c453';
/* người bán thân: áo, mặt, mắt; hat vẽ đè lên sau */
const person = (coat, hat = '', face = SKIN, mouth = L2('M44 76q6 4 12 0', INK, 2)) =>
  P2('M18 126q2-32 32-34q30 2 32 34z', coat) + P2('M42 82h16v14q-8 6-16 0z', face) + C2(50, 66, 21, face) +
  C2(42, 65, 2.4, INK) + C2(58, 65, 2.4, INK) + mouth + hat;
const wolf = (fur, eye) => P2('M22 30l16 20q12-6 24 0l16-20 4 36 10 20-18 6-12 26q-12 8-24 0L26 92 8 86l10-20z', fur) +
  P2('M26 40l9 13-10 8zM74 40l-9 13 10 8z', '#7a2f3f') + P2('M31 68l15 7-12 4zM69 68l-15 7 12 4z', eye) +
  P2('M38 90q12-8 24 0l-4 22q-8 6-16 0z', '#c9c6d8') + P2('M43 90h14l-7 8z', INK) + P2('M42 106l4 8 4-6 4 6 4-8z', '#fff');

const ART = {
  soi: ['#4a1626', wolf('#6d6a86', GOLD)],
  soicon: ['#4a1626', `<g transform="translate(9 22) scale(.82)">${wolf('#a58a74', '#8fe3ff')}</g>`],
  dan: ['#1f4a3a', person('#8a5a3b', P2('M22 52q28-12 56 0l-4 6q-24-8-48 0z', '#d9a94a') + P2('M34 50q2-22 16-22t16 22z', '#e8bd5c')) + L2('M82 40v86M74 40v16h16V40M82 40v16', '#cfcbe0', 3)],
  tientri: ['#2a1f5c', person('#4b35a0', P2('M25 66q0-38 25-42q25 4 25 42l-6 14q2-34-19-36q-21 2-19 36z', '#6a4bd1') + C2(50, 50, 4, GOLD)) + C2(50, 108, 19, '#8fe3ff') + C2(43, 101, 5, '#fff') + P2('M32 126q18-10 36 0z', GOLD)],
  baove: ['#1d3a5c', person('#8d93ad', P2('M28 62q0-32 22-34q22 2 22 34h-8q-2-14-14-14t-14 14z', '#c5cade') + P2('M48 28h4v-10h-4z', '#d9546b')) + P2('M28 92l22-6 22 6q0 26-22 36q-22-10-22-36z', '#3f6fb5', `stroke="${GOLD}" stroke-width="3"`) + L2('M50 96v24M40 104h20', GOLD, 4)],
  phuthuy: ['#163f36', person('#2f2350', P2('M20 52q30-10 60 0l-2 6q-28-8-56 0z', '#1b1533') + P2('M34 49l22-38 2 16 10 22z', '#1b1533') + P2('M35 47q17-5 32 0v-5q-15-4-30 0z', GOLD), '#b9dba0') + P2('M24 100h10v10q10 4 10 14t-15 10q-15 0-15-10t10-14z', '#8ef08a') + P2('M70 102h10v8q8 4 8 12t-13 10q-13-2-13-10t8-12z', '#d76bff')],
  thosan: ['#3a2c1c', person('#4f6b33', P2('M24 56q26-22 52 0q-26-8-52 0z', '#3d5226') + P2('M32 50q4-26 30-20q10 6 8 20z', '#4f6b33') + P2('M66 34q16-14 20-22q-2 18-14 30z', '#d9546b')) + L2('M16 50q28 34 0 78', '#c98a4b', 4) + L2('M16 50v78', '#eee', 1.2) + L2('M12 90h52', '#eee', 2.5) + P2('M62 84l12 6-12 6z', '#cfcbe0')],
  cupid: ['#5a2448', P2('M30 92Q2 84 6 52q14 8 20 6q-4 14 8 20zM70 92q28-8 24-40q-14 8-20 6q4 14-8 20z', '#fff') + person('#e0678f', P2('M29 62q-4-28 21-30q25 2 21 30q-6-16-21-16t-21 16z', '#f2c14e') + L2('M34 34q16-12 32 0', GOLD, 2.5)) + P2('M50 126l-17-16q-6-12 6-14q8 0 11 8q3-8 11-8q12 2 6 14z', '#ff4f6d')],
  nguyen: ['#2b2450', person('#5b5570', P2('M29 62q-2-30 21-32q23 2 21 32l-8-12-6 8-8-12-8 12-6-6z', '#3b2b22'), SKIN, L2('M43 78q7-5 14 0', INK, 2)) + P2('M50 30q22 0 22 36q-4 34-22 37z', '#6d6a86', 'opacity=".85"') + P2('M62 36l12-10-1 22z', '#6d6a86') + P2('M54 63l14 4-11 5z', GOLD)],
  benh: ['#3d4423', person('#6f8a8c', P2('M30 54q20-20 40 0z', '#5a4632') + L2('M31 56h38', '#fff', 6), '#cfd99a', L2('M43 79q3-4 7 0t7 0', INK, 2)) + P2('M24 104q26-14 52 0l-4 22H28z', '#c76b57') + L2('M54 78l18 10', '#fff', 3.5) + C2(73, 89, 4, '#ff4f6d')],
  chandoi: ['#2c3350', person('#4a4f66', P2('M28 68q-6-38 22-38t22 38q-6-20-8-22q-14 8-28 2z', '#2a2436'), SKIN, L2('M42 80q8-7 16 0', INK, 2)) + P2('M22 26q4-14 18-8q10-14 24-2q18-2 16 12q-4 8-18 6H32q-10 0-10-8z', '#8b93b8') + L2('M34 40l-4 10M50 40l-4 10M68 40l-4 10', '#8fc7ff', 2.5)],
  say: ['#4a3018', person('#a9643a', P2('M30 56q2-26 24-24q18 4 18 22q-22-10-42 2z', '#8a3f2a'), SKIN, P2('M42 76q8 10 16 0z', INK)) + C2(50, 71, 4.5, '#e0605a') + P2('M62 92h22v30H62z', '#e8a32e') + L2('M84 98q12 0 10 10t-10 10', '#e8a32e', 4) + C2(66, 91, 6, '#fff') + C2(74, 89, 7, '#fff') + C2(81, 92, 5, '#fff')],
  gialang: ['#33402f', person('#6b5137', P2('M30 56q4-20 20-20t20 20q-20-10-40 0z', '#dcdce6') + P2('M31 70q4 14 19 12q15 2 19-12q4 30-19 46q-23-16-19-46z', '#f0f0f6')) + L2('M84 126V52q-2-12-14-8', '#8a5a3b', 5)],
  cobe: ['#24365a', person('#b32d43', P2('M22 90q-6-60 28-64q34 4 28 64l-10-6q8-36-18-38q-26 2-18 38z', '#d9364f'), SKIN, L2('M46 77q4 3 8 0', INK, 2)) + L2('M30 58q20-14 40 0', '#6b3b22', 5)],
};

function cardSvg(id) {
  const o = ROLES[id], [bg, fig] = ART[id] || [{d:'#1f4a3a', s:'#4a1626', b:'#24365a', x:'#2b2450'}[o.t],
    `<text x="50" y="84" font-size="48" text-anchor="middle">${o.e}</text>`];
  return `<svg viewBox="0 0 100 140" role="img" aria-label="${o.n}"><rect width="100" height="140" rx="8" fill="${bg}"/>
    ${C2(76, 26, 15, '#f4ead0')}${C2(70, 21, 13, bg)}${C2(18, 20, 1.2, '#fff')}${C2(34, 12, .9, '#fff')}${C2(12, 48, .9, '#fff')}
    ${P2('M0 140V104l10-20 8 16 9-24 10 26 10-16 8 20 12-22 9 18 11-24 7 24 6-12v70z', '#0d0f22', 'opacity=".6"')}
    ${fig}<rect x="3" y="3" width="94" height="134" rx="6" fill="none" stroke="${GOLD}" stroke-width="2"/></svg>`;
}

/* ảnh lá bài tự chụp: lưu trong IndexedDB, chỉ nằm trên máy này */
const PHOTOS = {};
const photoDB = new Promise((ok, no) => {
  const r = indexedDB.open('masoi-cards', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('img');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const cardArt = id => PHOTOS[id] ? `<img src="${PHOTOS[id]}" alt="${ROLES[id].n}">` : cardSvg(id);
async function setPhoto(id, url) {
  const db = await photoDB;
  await new Promise((ok, no) => {
    const t = db.transaction('img', 'readwrite');
    url ? t.objectStore('img').put(url, id) : t.objectStore('img').delete(id);
    t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error);
  });
  if (url) PHOTOS[id] = url; else delete PHOTOS[id];
}
async function loadPhotos() {
  const db = await photoDB;
  await new Promise(done => {
    const req = db.transaction('img').objectStore('img').openCursor();
    req.onsuccess = () => { const c = req.result; if (!c) return done(); PHOTOS[c.key] = c.value; c.continue(); };
    req.onerror = done;
  });
}
/* thu nhỏ ảnh chụp cho nhẹ máy */
async function shrink(file) {
  const src = URL.createObjectURL(file), img = new Image();
  try {
    img.src = src; await img.decode();
    const k = Math.min(1, 600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .85);
  } finally { URL.revokeObjectURL(src); }
}
