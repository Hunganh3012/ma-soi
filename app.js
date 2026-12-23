'use strict';
const KEY = 'masoi-v2';
const fresh = () => ({phase:'players', names:[], counts:null, players:[], elderRule:true, log:[]});
let S = fresh(), hist = [];
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.S) { S = d.S; hist = d.hist || []; } } catch (e) {}

// chỉ dùng trên màn hình, không lưu
let shown = false, peek = false, timer = null, left = 0;
let overlay = null, q = '', team = '', edit = null, swap = null, swapTop = null, viewing = null;

const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const save = () => { syncHistory(); try { localStorage.setItem(KEY, JSON.stringify({S, hist})); } catch (e) {} };
const remember = before => { if (JSON.stringify(S) !== before) { hist.push(before); if (hist.length > 50) hist.shift(); } };
const log = t => S.log.push(t);
const P = i => S.players[i];
const nm = i => esc(P(i).name);
const names = a => a.map(nm).join(', ') || '(không có)';
const roleTag = r => ROLES[r].e + ' ' + ROLES[r].n;
const btn = (a, label, cls = '', v = '', off = false) =>
  `<button class="${cls}" data-a="${a}" data-v="${v}" ${off ? 'disabled' : ''}>${label}</button>`;

const all = () => S.players.map((p, i) => i);
const alive = () => all().filter(i => P(i).alive);
const holders = r => all().filter(i => P(i).role === r);
const isWolf = i => PACK.includes(P(i).role);
const wolves = () => alive().filter(isWolf);
const has = (i, t) => P(i).tags.includes(t);
const tag = (i, t) => { if (!has(i, t)) P(i).tags.push(t); };
const untag = t => S.players.forEach(p => p.tags = p.tags.filter(x => x !== t));
// hàng xóm còn sống theo chỗ ngồi: dir = -1 bên trái, +1 bên phải
function side(i, dir) {
  const n = S.players.length;
  for (let k = 1; k < n; k++) { const j = (i + dir * k + n * k) % n; if (P(j).alive) return j; }
  return i;
}
const around = i => [...new Set([side(i, -1), i, side(i, 1)])];
const looksWolf = i => (isWolf(i) && P(i).role !== 'soigia') || P(i).role === 'bisoi';
const teamOf = i => isWolf(i) || ['phanboi','phuthuysoi'].includes(P(i).role) ? 's' : ROLES[P(i).role].t === 'b' ? P(i).role : 'd';
const VILLAGE_POWER = r => ROLES[r].t === 'd' && r !== 'dan';

/* ---------- thiết lập ---------- */
const zero = () => Object.fromEntries(Object.keys(ROLES).map(k => [k, 0]));
/* Tự chọn bộ vai: số Sói và số chức năng tăng theo số người, thử nhiều tổ hợp rồi lấy bộ cân nhất */
const LEVELS = {de:'🌱 Dễ', vua:'⚖️ Vừa', nhieu:'🔥 Nhiều vai'};
const POPULAR = ['dan','soi','soicon','tientri','baove','phuthuy','thosan','cupid','nguyen','benh','chandoi','say'];
const MIN_PLAYERS = {cupid:7, nguyen:8, benh:8, chandoi:8, say:8};
const CORE = ['tientri','baove','phuthuy','thosan'];
const EXTRA = ['cupid','gialang','benh','nguyen','tuongquan','bisoi','thitruong','cungcoi'];
const MORE = ['thophiphap','phuthuygia','tapsu','haoquang','thamtu','nuthosan','matung','sinhdoi','huyenbi','ngoaicam','phahoai','xacuop','beholder','yeutinh','thaytu','phathien'];
const wolfCount = n => n <= 6 ? 1 : n <= 11 ? 2 : n <= 17 ? 3 : n <= 23 ? 4 : Math.floor(n / 5);
function suggest(n, level = 'vua') {
  const w = wolfCount(n), share = {de:.35, vua:.55, nhieu:.8}[level];
  // số người phe Dân có chức năng
  const want = Math.max(1, Math.round((n - w) * share));
  let best = [], bestScore = 1e9;
  for (let t = 0; t < 400; t++) {
    const c = zero();
    c.soi = w;
    if (level !== 'de' && n >= 10) { c.soi--; c.soicon = 1; }
    if (level === 'nhieu' && n >= 14) { c.soi--; c.phanboi = 1; }
    // vai thường dùng luôn đứng trước; chỉ khi không đủ mới lấy vai khác
    const usable = r => n >= (MIN_PLAYERS[r] || 0);
    const usual = shuffle(POPULAR.filter(r => !['soi','soicon','dan','tientri'].includes(r) && usable(r)));
    const order = level === 'de' ? [...CORE, ...shuffle([...EXTRA])]
      : ['tientri', ...(n >= 10 ? CORE.slice(1) : []), ...usual.filter(r => n < 10 || !CORE.includes(r)), ...shuffle([...EXTRA, ...(level === 'nhieu' ? MORE : [])].filter(r => !POPULAR.includes(r)))];
    let used = 0;
    for (const r of order) {
      const k = r === 'sinhdoi' ? 2 : 1;
      if (used + k > want) continue;
      c[r] = k; used += k;
    }
    // Tiên Tri Tập Sự và Người Chứng Kiến cần có Tiên Tri (luôn có ở trên)
    c.dan = n - total(c);
    const score = Math.abs(Object.keys(c).reduce((sum, r) => sum + c[r] * (ROLES[r].v || 0), 0));
    const flat = Math.max(score, 2); // lệch từ 2 điểm trở xuống coi như cân
    if (flat < bestScore) { bestScore = flat; best = []; }
    if (flat === bestScore) best.push(c);
  }
  return best[rand(best.length)];
}
const total = c => Object.entries(c).reduce((s, [k, v]) => s + (k === 'dan' ? 0 : v), 0);
const villagers = () => S.names.length - total(S.counts);
const deck = () => Object.keys(ROLES).flatMap(k => Array(k === 'dan' ? Math.max(0, villagers()) : S.counts[k]).fill(k));
const balance = () => deck().reduce((s, r) => s + (ROLES[r].v || 0), 0);

function rand(n) {
  const a = new Uint32Array(1), lim = 4294967296 - (4294967296 % n);
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return a[0] % n;
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const newPlayer = (name, role) => ({name, role, alive:true, lover:null, tags:[], elderHit:false, noVote:false});

/* ---------- ván chơi ---------- */
function startGame() {
  Object.assign(S, {night:0, used:{}, lastGuard:null, powersLost:false, queue:[], log:[], winner:null, bonus:[], seen:[], hanged:0, dayExtra:0, noAuto:false,
    cubRevenge:false, sick:false, wolfHanged:false, model:null, clone:null, dire:null, virginia:null, hoodlum:[], guess:null,
    delayed:[], wolfStart:S.players.filter(p => PACK.includes(p.role)).length, shortDay:false});
  S.gameId = newId();
  startNight();
}
function startNight() {
  S.night++;
  S.cubRevenge = S.cubRevenge === 'next'; S.sick = S.sick === 'next';
  // Dracula: ba cô dâu còn sống sau một ngày
  if (!S.noAuto && holders('dracula').some(i => P(i).alive) && alive().filter(i => has(i, 'bride')).length >= 3) return finish('🦇 Bá Tước Dracula thắng!');
  ['mute','exile','raven','mummy','vamp'].forEach(untag);
  S.steps = NIGHT.filter(([r, when]) => {
    if (r === 'soi') return S.players.some((p, i) => isWolf(i));
    if (r === 'doi') return S.night === 1 && holders('cupid').length > 0;
    if (!holders(r).length) return false;
    if (when === '1') return S.night === 1;
    if (when === '3') return S.night === 3;
    if (when === '2') return S.night % 2 === 0;
    return true;
  }).map(x => x[0]);
  S.step = 0;
  S.act = {sel:{}, heal:null, poison:null, alpha:false, shift:null, flag:false};
  S.phase = 'night'; S.dayExtra = 0;
  log(`— Đêm ${S.night} —`);
}

const lost = r => S.powersLost && VILLAGE_POWER(r);
function active(r) {
  if (r === 'soi') return wolfQuota() > 0;
  if (r === 'doi') return true;
  if (!holders(r).some(i => P(i).alive) || lost(r) || S.used[r]) return false;
  if (r === 'tapsu') return !holders('tientri').some(i => P(i).alive);
  if (r === 'cao') return !S.used.caoLost;
  return true;
}
function wolfQuota() {
  const w = wolves();
  if (!w.length || S.sick || (w.length === 1 && P(w[0]).role === 'soichay')) return 0;
  return S.cubRevenge || w.some(i => P(i).role === 'soidaica') ? 2 : 1;
}

function kill(i, cause) {
  const p = P(i);
  if (!p.alive) return [];
  p.alive = false;
  log(`${p.name} (${ROLES[p.role].n}) chết: ${cause}.`);
  const out = [i], role = p.role, byWolf = cause === 'Sói cắn', hanged = cause === 'bị treo cổ';
  if (role === 'gialang' && S.elderRule && ['bị treo cổ','chết thay người bị treo','trúng độc','Thợ Săn bắn'].includes(cause)) {
    S.powersLost = true; log('Già Làng bị dân hại: phe Dân mất chức năng.');
  }
  if (role === 'thosan' && !S.powersLost) S.queue.push(i);
  if (role === 'soicon') { S.cubRevenge = 'next'; log('Sói Con chết: đêm sau Sói cắn hai người.'); }
  if (isWolfRole(role) && hanged) S.wolfHanged = true;
  if (role === 'benh' && byWolf) S.sick = 'next';
  if (role === 'chandoi') S.bonus.push(`🪢 ${p.name} (Kẻ Chán Đời) đạt mục tiêu!`);
  if (role === 'thienthan' && S.night === 1) S.bonus.push(`😇 ${p.name} (Thiên Thần) thắng!`);
  if (role === 'cuopgio') S.shortDay = true;
  // chết dây chuyền
  if (p.lover !== null) out.push(...kill(p.lover, 'chết theo người yêu'));
  if (role === 'virginia' && S.virginia !== null) out.push(...kill(S.virginia, 'chết theo Virginia'));
  if (S.dire === i) holders('soituyet').forEach(j => out.push(...kill(j, 'bạn đồng hành đã chết')));
  if (role === 'boom' || role === 'danhbom') [side(i, -1), side(i, 1)].forEach(j => out.push(...kill(j, 'trúng bom')));
  // đổi vai khi có người chết
  if (S.model === i) holders('chanhoang').filter(j => P(j).alive).forEach(j => { P(j).role = 'soi'; log(`${P(j).name} (Đứa Trẻ Hoang) thành Sói.`); });
  if (S.clone === i) holders('nhanban').filter(j => P(j).alive).forEach(j => { P(j).role = role; log(`${P(j).name} (Nhân Bản) nhận vai ${ROLES[role].n}.`); });
  return out;
}
const isWolfRole = r => PACK.includes(r);

/* hiệu ứng ngay khi xong một lượt gọi */
function applyStep(r) {
  const t = S.act.sel[r] || [], me = holders(r).filter(i => P(i).alive), x = t[0];
  if (r === 'soitrum' && S.act.alpha) S.used.soitrum = true;
  if (r === 'phahoai' && S.act.flag) { S.used.phahoai = true; S.dayExtra = 1; log('Kẻ Phá Rối: hôm nay treo được hai người.'); }
  if (r === 'blob' && active(r)) {
    let j = me[0];
    for (let k = 0; k < S.players.length; k++) { j = side(j, 1); if (!has(j, 'blob') && P(j).role !== 'blob') { tag(j, 'blob'); break; } }
  }
  if (!t.length || (r !== 'soi' && !active(r))) return;
  log(`${ROLES[r].n} chọn: ${t.map(i => P(i).name).join(', ')}.`);
  if (['thaytu','thamtu','nuthosan'].includes(r)) S.used[r] = true;
  if (r === 'thaytu') tag(x, 'bless');
  if (r === 'cupid' && t.length === 2) { P(t[0]).lover = t[1]; P(t[1]).lover = t[0]; }
  if (r === 'chanhoang') S.model = x;
  if (r === 'nhanban') S.clone = x;
  if (r === 'soituyet') S.dire = x;
  if (r === 'virginia') S.virginia = x;
  if (r === 'dudang') S.hoodlum = [...t];
  if (r === 'chanhvai') { P(me[0]).role = P(x).role; P(x).role = 'dan'; log(`${P(x).name} giờ là Dân Làng.`); }
  if (r === 'saochep') P(me[0]).role = P(x).role;
  if (r === 'cao' && !around(x).some(isWolf)) S.used.caoLost = true;
  const mark = {macarong:'vamp', dracula:'bride', zombie:'brain', giaochu:'cult', qua:'raven', thophiphap:'mute', phuthuygia:'exile', xacuop:'mummy'}[r];
  if (mark) tag(x, mark);
  if (r === 'thoisao') t.forEach(i => tag(i, 'charm'));
}

function endNight() {
  const a = S.act, s = a.sel, dead = [], notes = [];
  const die = (i, why) => dead.push(...kill(i, why));
  // các vai hành động cùng một đêm: chốt trước, vai bị cắn đêm đó vẫn dùng được chức năng
  const chosen = r => (s[r] || []).length && holders(r).some(i => P(i).alive) && !lost(r) ? s[r][0] : null;
  const acts = Object.fromEntries(['soitrang','nuthosan','phathien','chupa'].map(r => [r, chosen(r)]));
  const revealer = holders('phathien').find(i => P(i).alive);
  // người chờ chết từ đêm trước
  const late = S.delayed; S.delayed = [];
  // cờ Sói Con / bệnh mới phát sinh trong đêm mang giá trị 'next' nên không bị xóa
  if (S.cubRevenge !== 'next') S.cubRevenge = false;
  if (S.sick !== 'next') S.sick = false;
  const guard = chosen('baove') ?? undefined;
  S.lastGuard = guard ?? null;
  let victims = [...(s.soi || [])];
  if (a.shift !== null) victims[0] = a.shift;
  if (a.heal !== null) S.used.heal = true;
  if (a.poison !== null) S.used.poison = true;
  victims.forEach((v, n) => {
    const p = P(v);
    if (v === guard || v === a.heal || p.role === 'macarong') return;
    if (has(v, 'bless')) { p.tags = p.tags.filter(x => x !== 'bless'); log(`${p.name} được phước lành che chở.`); return; }
    if (a.alpha && n === 0) { p.role = 'soi'; log(`${p.name} bị Sói Đầu Đàn biến thành Sói.`); notes.push('Chạm vai người bị biến thành Sói để họ biết.'); return; }
    if (p.role === 'nguyen') { p.role = 'soi'; log(`${p.name} (Kẻ Bị Nguyền) thành Sói.`); notes.push('Báo riêng cho Kẻ Bị Nguyền: giờ họ là Sói.'); return; }
    if (p.role === 'gialang' && !p.elderHit) { p.elderHit = true; log(`${p.name} (Già Làng) mất một mạng.`); return; }
    if (p.role === 'cungcoi') { S.delayed.push([v, 'Sói cắn']); log(`${p.name} (Người Cứng Cỏi) bị cắn, sẽ chết đêm sau.`); return; }
    if (p.role === 'hiepsi') {
      let j = v;
      for (let k = 0; k < S.players.length; k++) { j = side(j, -1); if (isWolf(j)) { S.delayed.push([j, 'nhiễm trùng kiếm gỉ']); break; } }
    }
    die(v, 'Sói cắn');
  });
  late.forEach(([i, why]) => die(i, why));
  if (a.poison !== null) die(a.poison, 'trúng độc');
  let x;
  if ((x = acts.soitrang) !== null) die(x, 'Sói Trắng giết');
  if ((x = acts.nuthosan) !== null) die(x, 'Nữ Thợ Săn bắn');
  if ((x = acts.phathien) !== null) die(isWolf(x) ? x : revealer, 'Kẻ Khám Phá');
  if ((x = acts.chupa) !== null && (isWolf(x) || !wolves().length)) die(x, 'Chupacabra giết');
  if (S.night === 1) holders('ma').forEach(i => die(i, 'thành Con Ma'));
  if (S.night === S.wolfStart + 1) holders('ongia').forEach(i => die(i, 'tuổi già'));
  holders('gau').filter(i => P(i).alive).forEach(i => { if ([side(i, -1), side(i, 1)].some(isWolf)) notes.push('🐻 Gấu gầm!'); });
  S.dead = dead; S.msg = notes.join(' '); S.after = 'day'; S.phase = 'announce';
}

function winner() {
  const al = alive(), w = wolves().length;
  if (!al.length) return 'Không còn ai sống. Hòa!';
  if (al.length === 2 && P(al[0]).lover === al[1] && teamOf(al[0]) !== teamOf(al[1])) return '💘 Cặp đôi yêu nhau thắng!';
  const only = (r, t, label) => al.length > 1 && al.some(i => P(i).role === r) && al.every(i => P(i).role === r || has(i, t)) && label;
  const special = only('giaochu','cult','🛐 Giáo phái thắng!') || only('thoisao','charm','🎶 Người Thổi Sáo thắng!') ||
    only('zombie','brain','🧟 Zombie thắng!') || only('blob','blob','🫠 Chất Nhầy thắng!');
  if (special) return special;
  if (al.length <= 2 && al.some(i => P(i).role === 'soico') && w === 1) return '🌑 Sói Cô Đơn thắng!';
  if (al.length === 1 && P(al[0]).role === 'soitrang') return '🤍 Sói Trắng thắng!';
  const vamp = al.filter(i => ['macarong','dracula'].includes(P(i).role)).length;
  if (!w && vamp && vamp >= al.length - vamp) return '🧛 Phe Ma Cà Rồng thắng!';
  if (!w && !vamp) return '🌻 Phe Dân Làng thắng!';
  if (w && w >= al.length - w) return '🐺 Phe Ma Sói thắng!';
  return null;
}
function finish(w) {
  const extra = [], live = r => holders(r).filter(i => P(i).alive);
  live('motle').forEach(i => extra.push(`🐢 ${P(i).name} (Kẻ Sống Dai) thắng.`));
  if (S.hoodlum.length && S.hoodlum.every(i => !P(i).alive)) live('dudang').forEach(i => extra.push(`🔪 ${P(i).name} (Du Côn) thắng.`));
  const g = {d:'🌻', s:'🐺'}[S.guess];
  if (g && w.startsWith(g)) live('nostra').forEach(i => extra.push(`📜 ${P(i).name} (Nostradamus) đoán đúng.`));
  S.winner = w; S.extra = extra; S.phase = 'end'; log(w);
}
function proceed() {
  if (S.queue.length) { S.phase = 'hunter'; return; }
  if (!S.noAuto) {
    const solo = S.bonus.find(b => !S.seen.includes(b));
    if (solo) S.seen.push(solo);
    const w = solo || winner();
    if (w) return finish(w);
  }
  if (S.after === 'night') startNight();
  else { if (S.after === 'day') log(`— Ngày ${S.night} —`); S.phase = 'day'; S.vote = null; }
}

/* ---------- giao diện ---------- */
let picker = (a, sel, filter = () => true, v2 = '') =>
  `<div class="grid">${alive().filter(filter).map(i =>
    btn(a, nm(i) + (peek ? ` ${ROLES[P(i).role].e}` : ''), 'pick' + ([].concat(sel).includes(i) ? ' on' : ''), v2 + i)).join('')}</div>`;

const tool = (a, ico, label, v = '', off = false) => btn(a, `<i>${ico}</i>${label}`, 'ghost', v, off);
const bar = () => `${btn('home', '⌂ Trang chủ', 'ghost')}<nav class="bar">${tool('undo', '↩️', 'Quay lại', '', !hist.length)}${tool('peek', peek ? '🙈' : '👁️', peek ? 'Ẩn vai' : 'Hiện vai')}
  ${tool('open', '🪑', 'Bàn', 'tables')}${tool('open', '👥', 'Người', 'board')}${tool('open', '📖', 'Luật', 'rules')}${tool('quit', '✖️', 'Ván mới')}</nav>`;

const MARKS = {mute:'🤐 câm', exile:'👵 rời làng', raven:'🐦‍⬛ +2 phiếu', mummy:'⚱️ theo Xác Ướp', vamp:'🧛 bị đánh dấu', bride:'🦇 cô dâu', brain:'🧠 mất não', cult:'🛐 giáo phái', charm:'🎶 bị thôi miên', blob:'🫠 bị nuốt', bless:'✝️ được phước'};
const marks = i => [P(i).noVote ? 'mất phiếu' : '', ...P(i).tags.map(t => MARKS[t])].filter(Boolean);

const head = r => `<span class="ico t-${ROLES[r].t}">${cardArt(r)}</span><span class="rn"><b>${ROLES[r].n}</b><small>${ROLES[r].en}</small></span>`;
function roleCard(r) {
  const o = ROLES[r];
  return `<details class="role"><summary class="rh">${head(r)}<span class="chev">›</span></summary>
    <div class="chips"><span class="chip t-${o.t}">${TEAM[o.t]}</span>${o.v === null ? '' : `<span class="chip">Điểm ${o.v > 0 ? '+' : ''}${o.v}</span>`}<span class="chip">${o.auto ? '⚙️ App tự xử lý' : '✋ Quản trò xử lý'}</span></div>
    <div class="cardbig">${cardArt(r)}</div>
    <p>${o.d}</p>
    <div class="row"><label class="photo grow">📷 Dùng ảnh lá bài của tôi<input type="file" accept="image/*" data-card="${r}" hidden></label>${PHOTOS[r] ? btn('delimg', 'Bỏ ảnh', 'ghost', r) : ''}</div>${o.note ? `<p class="mut">Quản trò: ${o.note}</p>` : ''}</details>`;
}
/* chia danh sách vai theo phe */
const shut = new Set(JSON.parse((() => { try { return localStorage.getItem('masoi-shut'); } catch { return null; } })() || '[]'));
const grouped = (keys, item) => {
  // chưa lọc gì thì đưa vai thường dùng lên đầu
  const top = !team && !q ? POPULAR.filter(k => keys.includes(k)) : [];
  // đang tìm kiếm thì luôn mở để thấy kết quả
  const section = (cls, label, list) => list.length ? `<details class="grp" ${!q && shut.has(cls) ? '' : 'open'}><summary data-g="${cls}"><h3 class="${cls}">${label} <span>${list.length}</span></h3><span class="chev">›</span></summary>${[...list].sort((a, b) => (b === 'dan') - (a === 'dan')).map(item).join('')}</details>` : '';
  return section('pop', '⭐ Thường dùng', top) + Object.entries(TEAM).map(([t, label]) =>
    section('t-' + t, label, keys.filter(k => ROLES[k].t === t && !top.includes(k)))).join('') || '<p class="mut">Không tìm thấy vai nào.</p>';
};
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const match = r => (!team || ROLES[r].t === team) && norm(ROLES[r].n + ' ' + ROLES[r].en).includes(norm(q));
const filters = () => `<input id="q" class="wide" placeholder="Tìm vai…" value="${esc(q)}" autocomplete="off">
  <div class="tabs">${[['', 'Tất cả'], ...Object.entries(TEAM)].map(([k, v]) => btn('team', v, team === k ? 'pick on' : 'ghost', k)).join('')}</div>`;

const OVER = {
  tables: () => `${btn('close', '← Quay lại', 'ghost')}${tablesPanel()}`,
  history: () => tableDetail(),
  rules() {
    const found = Object.keys(ROLES).filter(match);
    return `${btn('close', '← Quay lại', 'ghost')}<h1>📖 Luật chơi (${Object.keys(ROLES).length} vai)</h1>
      <details class="card"><summary><b>Cách chơi chung</b></summary>
      <p>Mỗi người một vai bí mật. Đêm: quản trò gọi từng vai dậy làm chức năng. Ngày: công bố người chết, cả làng thảo luận rồi bỏ phiếu treo cổ một người.</p>
      <p><b>Dân thắng</b> khi hết Sói (và Ma Cà Rồng). <b>Sói thắng</b> khi số Sói bằng hoặc hơn số người còn lại. Vai phe thứ ba có điều kiện riêng.</p>
      <p>Chỗ ngồi là thứ tự trong danh sách người chơi, ngồi vòng tròn. Điểm cân bằng: tổng càng gần 0 thì hai phe càng cân.</p>
      <p class="mut">Mỗi nhóm có luật nhà riêng; quản trò luôn có thể can thiệp ở mục “Người chơi”.</p></details>
      ${filters()}${grouped(found, roleCard)}`;
  },
  board() {
    return `${btn('close', '← Quay lại', 'ghost')}<h1>👥 Người chơi (${alive().length} còn sống)</h1>
    <div class="card">${all().map(i => `<div class="row"><span class="grow ${P(i).alive ? '' : 'dead'}">${nm(i)}
        <div class="mut">${peek ? roleTag(P(i).role) + (P(i).lover !== null ? ' 💘' : '') : '•••'} ${marks(i).join(' · ')}</div></span>${btn('edit', 'Sửa', '', i)}</div>
      ${edit === i ? `<div class="row wrap">${P(i).alive ? btn('gkill', '☠ Giết', '', i) : btn('revive', '❤ Hồi sinh', '', i)}
        ${btn('novote', P(i).noVote ? 'Trả quyền phiếu' : 'Tước phiếu', '', i)}
        <select data-r="${i}" class="wide">${Object.keys(ROLES).map(r => `<option value="${r}" ${r === P(i).role ? 'selected' : ''}>Đổi vai: ${ROLES[r].n}</option>`).join('')}</select></div>` : ''}`).join('')}
    </div>${btn('peek', peek ? '🙈 Ẩn vai' : '👁 Hiện vai', 'ghost')}
    <details class="card"><summary>Nhật ký ván (lộ vai)</summary>${S.log.map(l => `<div class="mut">${esc(l)}</div>`).join('')}</details>
    <div class="card"><h2>Kết thúc ván thủ công</h2><div class="grid">${['🌻 Phe Dân Làng thắng!', '🐺 Phe Ma Sói thắng!', '🎭 Phe thứ ba thắng!'].map((w, n) => btn('force', w, '', n)).join('')}</div></div>`;
  }
};

const stepTitle = r => r === 'doi' ? '💞 Cặp đôi' : roleTag(r);
const callName = r => r === 'doi' ? '' : r === 'soi' ? 'Ma Sói' : ROLES[r].n;

function stepBody(r) {
  if (r === 'doi') { const pair = all().filter(i => P(i).lover !== null); return pair.length ? `<p>Chạm vai: <b>${names(pair)}</b></p>` : '<p class="bad">Chưa ghép đôi.</p>'; }
  const a = S.act, t = a.sel[r] || [], x = t[0], me = holders(r);
  const who = r === 'soi' ? wolves() : me.filter(i => P(i).alive);
  let h = '';
  if (r === 'say' && a.drunk !== undefined) return `<p>${nm(a.drunk)} giờ là <b>${roleTag(P(a.drunk).role)}</b>. Cho họ xem rồi bấm tiếp.</p>`;
  if (!active(r) && !(r === 'soi' && !S.sick)) {
    return h + `<p class="bad">${ROLES[r].n} đã chết hoặc chưa/không còn chức năng. Vẫn đọc lời gọi và chờ vài giây để không bị lộ.</p>`;
  }
  const max = r === 'soi' ? wolfQuota() : NIGHT.find(n => n[0] === r)[2];
  const res = (ok, text) => `<p class="${ok ? 'bad' : 'ok'}"><b>${text}</b></p>`;
  if (r === 'soi') {
    if (!max) return h + `<p class="bad">${S.sick ? 'Sói bị lây bệnh, đêm nay không cắn được ai.' : 'Sói không còn cắn được.'} Vẫn gọi như thường.</p>`;
    if (max > 1) h += `<p><b>Được cắn ${max} người</b>${S.cubRevenge ? ' (trả thù cho Sói Con).' : ' (Sói Đại Ca: hai người ngồi cạnh nhau).'}</p>`;
  }
  if (max) h += picker('sel', t, i => !(r === 'baove' && i === S.lastGuard));
  if (r === 'soi' && !S.cubRevenge && t.length === 2 && side(t[0], -1) !== t[1] && side(t[0], 1) !== t[1]) h += '<p class="bad">Sói Đại Ca: hai nạn nhân phải ngồi cạnh nhau.</p>';
  if (r === 'tientri' || r === 'tapsu') h += t.length ? res(looksWolf(x), `${nm(x)}: ${looksWolf(x) ? '👍 LÀ Sói' : '👎 KHÔNG phải Sói'}`) : '';
  if (r === 'huyenbi' && t.length) h += res(isWolf(x), `${nm(x)} là ${roleTag(P(x).role)}`);
  if (r === 'haoquang' && t.length) { const y = !['dan','soi'].includes(P(x).role); h += res(y, y ? '👍 Có chức năng đặc biệt' : '👎 Không có'); }
  if ((r === 'thamtu' || r === 'cao') && t.length) { const y = around(x).some(isWolf); h += `<p>Xét: ${names(around(x))}</p>` + res(y, y ? '👍 Có Sói' : '👎 Không có Sói'); }
  if (r === 'ngoaicam' && t.length === 2) { const y = teamOf(t[0]) === teamOf(t[1]); h += `<p><b>${y ? '👍 Cùng phe' : '👎 Khác phe'}</b></p>`; }
  if ((r === 'phuthuysoi' || r === 'soijacole') && t.length) h += res(P(x).role === 'tientri', P(x).role === 'tientri' ? '👍 Đúng là Tiên Tri' : '👎 Không phải Tiên Tri');
  if (r === 'cupid' && t.length === 2) h += `<p>Sau đó chạm vai để ${names(t)} nhìn nhau.</p>`;
  if (['sinhdoi','chiem','anhem'].includes(r)) h += `<p>Nhận mặt: <b>${names(who)}</b></p>`;
  if (r === 'beholder') h += `<p>Chỉ cho họ Tiên Tri: <b>${names(holders('tientri'))}</b></p>`;
  if (r === 'phanboi') h += `<p>Chỉ cho họ bầy Sói: <b>${names(wolves())}</b></p>`;
  if (r === 'matngu') h += `<p>Hai người cạnh: <b>${who.length ? [side(who[0], -1), side(who[0], 1)].map(i => nm(i) + (peek ? ' ' + roleTag(P(i).role) : '')).join(' và ') : ''}</b></p>`;
  if (r === 'demso') { const half = Math.ceil(S.players.length / 2), n = wolves(); h += `<p>Nửa đầu (1–${half}): <b>${n.filter(i => i < half).length}</b> Sói. Nửa sau: <b>${n.filter(i => i >= half).length}</b> Sói.</p>`; }
  if (r === 'cholai') h += `<div class="grid">${btn('dog', 'Làm Dân', '', 'd')}${btn('dog', 'Làm Sói', '', 's')}</div>`;
  if (r === 'nostra') h += `<div class="grid">${[['d','Phe Dân'],['s','Phe Sói']].map(([k, v]) => btn('guess', v, 'pick' + (S.guess === k ? ' on' : ''), k)).join('')}</div>`;
  if (r === 'say') h += `<p>Chọn vai thật rồi cho họ xem:</p><select data-r="${me[0]}" class="wide">${Object.keys(ROLES).map(k => `<option value="${k}" ${k === 'say' ? 'selected' : ''}>${ROLES[k].n}</option>`).join('')}</select>${btn('drunk', '🎲 Random vai thật', 'ghost', me[0])}`;
  if (r === 'soitrum') h += S.wolfHanged ? btn('alpha', a.alpha ? '✓ Sẽ biến nạn nhân thành Sói' : 'Biến nạn nhân thành Sói', a.alpha ? 'pick on' : '') : '<p class="mut">Chưa dùng được: chưa có Sói nào bị treo cổ.</p>';
  if (r === 'yeutinh') { const v = (a.sel.soi || [])[0]; h += v === undefined ? '<p class="mut">Sói không cắn ai.</p>' : `<p>Người bị cắn: <b>${nm(v)}</b>. Chuyển sang:</p>${picker('shift', a.shift, i => i === side(v, -1) || i === side(v, 1))}`; }
  if (r === 'phahoai') h += btn('flag', a.flag ? '✓ Hôm nay treo hai người' : 'Dùng quyền gây rối', a.flag ? 'pick on' : '');
  if (r === 'blob') h += `<p class="mut">Bấm tiếp, app tự nuốt người kế bên phải.</p>`;
  if (r === 'phuthuy') {
    const bitten = [...(a.sel.soi || [])]; if (a.shift !== null) bitten[0] = a.shift;
    const sw = (act, v, ico, cls, title, sub, on, off) => btn(act, `<i class="tile ${cls}">${svg(ico)}</i><span class="grow"><b>${title}</b><small>${sub}</small></span><u class="${on ? 'on' : ''}"></u>`, 'item switch', v, off);
    h += `<div class="victim"><small>Nạn nhân của Sói đêm nay</small><b>${bitten.length ? bitten.map(v => `Ghế ${v + 1} · ${nm(v)}`).join(', ') : 'Không có ai'}</b></div>
      <div class="menu">${(bitten.length ? bitten : [null]).map(v => sw('heal', v ?? '', I.heart, 'good', bitten.length > 1 ? 'Cứu ' + nm(v) : 'Dùng bình cứu', S.used.heal ? 'Đã dùng hết' : 'Còn 1 bình', v !== null && a.heal === v, S.used.heal || v === null)).join('')}
      ${sw('ptoggle', '', I.flask, 'harm', 'Dùng bình độc', S.used.poison ? 'Đã dùng hết' : 'Còn 1 bình', a.pon || a.poison !== null, S.used.poison)}</div>`;
    if (!S.used.poison && (a.pon || a.poison !== null)) h += '<h4>Chọn người bị đầu độc</h4>' + picker('poison', a.poison);
  }
  return h + (ROLES[r].note ? `<p class="mut">${ROLES[r].note}</p>` : '') +
    (!ROLES[r].auto ? '<p class="mut">✋ Vai này bạn tự xử lý; dùng mục “Người chơi” nếu cần giết hoặc đổi vai.</p>' : '');
}

/* thứ tự gọi ban đêm của bộ vai đang chọn (cùng bảng NIGHT mà trong ván sử dụng) */
function nightOrder(c) {
  const list = NIGHT.filter(([r]) => r === 'soi' ? PACK.some(k => c[k]) : r === 'doi' ? c.cupid : c[r]);
  if (!list.length) return '';
  const when = {'1':'đêm 1', '2':'đêm chẵn', '3':'đêm 3'};
  return `<h4>Thứ tự gọi ban đêm</h4><ol class="order">${list.map(([r, w], i) => `<li><b>${i + 1}</b>${r === 'soi' ? 'Bầy Sói' : r === 'doi' ? 'Cặp đôi' : ROLES[r].n}${when[w] ? `<small>${when[w]}</small>` : ''}</li>`).join('')}</ol>
    <p class="mut">Trong ván, app gọi lần lượt đúng thứ tự này.</p>`;
}

function advicePanel(c) {
  const n = S.names.length, [lv, title] = verdict(c, n), list = assess(c, n);
  return `<div class="card advice a-${lv}"><h2>🩺 Đánh giá: ${title}</h2>
    ${list.map(x => `<div class="note ${x.lv}"><span>${x.text}</span>${x.fix ? btn('fix', x.fix[0], '', x.fix[1]) : ''}</div>`).join('') || '<p class="mut">Không có cảnh báo nào.</p>'}</div>${changePanel(c)}`;
}
/* "Tôi muốn đổi vai…": chọn vai đang có, xem vai thay phù hợp */
function changePanel(c) {
  const picked = Object.keys(ROLES).filter(k => k !== 'dan' && c[k]);
  if (!picked.length) return '';
  return `<div class="card"><h2>⇄ Tôi muốn đổi vai…</h2>
    <div class="chips">${picked.map(k => btn('swaptop', roleTag(k) + (c[k] > 1 ? ' ×' + c[k] : ''), 'mini' + (swapTop === k ? ' pick on' : ''), k)).join('')}</div>
    ${swapTop && c[swapTop] ? `<p class="mut">Thay 1 ${ROLES[swapTop].n} bằng (cho ${S.names.length} người):</p>${swapList(c, swapTop)}` : '<p class="mut">Chạm một vai để xem gợi ý thay thế.</p>'}</div>`;
}
const swapList = (c, r) => swaps(c, S.names.length, r).map(x => `<div class="note"><span><b>${roleTag(x.to)}</b><br><span class="mut">${x.same && KINDS[kindOf(r)] ? 'Cùng nhóm ' + kindOf(r) + ' · ' : ''}${x.verdict[1]} (${sign(x.b)})</span></span>${btn('doswap', 'Đổi', '', r + '>' + x.to)}</div>`).join('');

const SCREENS = {
  players() {
    return `<h1>🐺 Quản Trò Ma Sói</h1>${btn('open', '📖 Xem luật và giải thích vai', 'ghost wide', 'rules')}
      ${tablesPanel()}
      <div class="card"><h2>1. Người chơi (${S.names.length})</h2>
      <textarea id="name" rows="4" placeholder="Mỗi dòng một người, ví dụ:&#10;An&#10;Bình&#10;Chi" autocomplete="off"></textarea>
      <div class="row"><button class="ghost grow" data-x="paste">📋 Dán</button><button class="ghost grow" data-x="copy" ${S.names.length ? '' : 'disabled'}>📄 Sao chép</button>${btn('add', 'Thêm')}</div>
      ${S.names.map((n, i) => `<div class="row"><span class="grow">${i + 1}. ${esc(n)}</span>${btn('up', '↑', 'ghost', i, !i)}${btn('del', '✕', 'ghost', i)}</div>`).join('')}
      <p class="mut">Không tính quản trò, ít nhất 4 người. Xếp đúng thứ tự chỗ ngồi vì nhiều vai tính người ngồi cạnh.</p></div>
      ${btn('toDeck', 'Tiếp: chọn vai', 'main', '', S.names.length < 4)}`;
  },
  deck() {
    const c = S.counts, v = villagers(), w = PACK.reduce((s, k) => s + c[k], 0), bad = v < 0 || w < 1 || w * 2 >= S.names.length;
    const mode = S.level || 'vua', d = deck(), count = f => d.filter(r => f(ROLES[r].t)).length;
    const num = k => k === 'dan' ? Math.max(0, v) : c[k];
    const card = k => `<div class="role pickrole ${num(k) ? 'on' : ''}"${k === 'dan' ? ' id="danrole"' : ''} data-role="${k}">
      <div class="rr">${medal(k)}<div class="grow"><b>${ROLES[k].n}</b><p data-more>${ROLES[k].d}</p></div>
      ${k === 'dan' ? `<span class="stepper auto"><b>${num(k)}</b><small>tự tính</small></span>` : `<span class="stepper">${btn('dec', '−', '', k, !c[k])}<b>${c[k]}</b>${btn('inc', '+', '', k, c[k] >= (MANY[k] || 1))}</span>`}</div>
      ${k !== 'dan' && c[k] ? btn('swapopen', swap === k ? 'Đóng gợi ý' : '⇄ Đổi sang vai khác', 'swapbtn', k) + (swap === k ? swapList(c, k) : '') : ''}</div>`;
    // bộ có sẵn: chỉ hiện các vai đang có trong ván, chia theo phe
    const chosen = () => [['s', 'Phe Sói', t => t === 's'], ['d', 'Phe Dân', t => t === 'd'], ['x', 'Phe thứ ba', t => t !== 's' && t !== 'd']].map(([g, label, f]) => {
      const rank = k => k === 'dan' ? -1 : (POPULAR.indexOf(k) + 1) || 99;
      const list = Object.keys(ROLES).filter(k => f(ROLES[k].t) && num(k)).sort((a, b) => rank(a) - rank(b));
      return list.length ? `<details class="grp" ${shut.has('p-' + g) ? '' : 'open'}><summary data-g="p-${g}"><h3>${label}</h3><b>${count(f)}</b><span class="chev">›</span></summary>${list.map(card).join('')}</details>` : '';
    }).join('');
    const [lv, title] = verdict(c, S.names.length), notes = assess(c, S.names.length);
    const sets = [['de', 'Cơ bản', 'Dễ làm quen'], ['vua', 'Cân bằng', 'Phổ biến nhất'], ['nhieu', 'Nâng cao', 'Nhiều biến số'], ['custom', 'Tùy chỉnh', 'Tự chọn từng vai']];
    return `${wizHead(2)}
      <div class="tiles">${[[S.names.length, 'Người chơi', ''], [count(t => t === 's'), 'Phe Sói', 't-s'], [count(t => t === 'd'), 'Phe Dân', 'gold'], [count(t => t !== 's' && t !== 'd'), 'Phe thứ ba', '']].map(([n, l, k]) => `<div><b class="${k}">${n}</b><small>${l}</small></div>`).join('')}</div>
      <h4>Bộ vai trò</h4>
      <div class="sets">${sets.map(([k, t, sub]) => btn(k === 'custom' ? 'custom' : 'suggest', `<b>${t}</b><small>${sub}</small>`, mode === k ? 'on' : '', k)).join('')}</div>
      <div class="card advice a-${lv}"><b>${title}</b> <span class="mut">· điểm cân bằng ${balance() > 0 ? '+' : ''}${balance()}</span>
        ${notes.map(x => `<div class="note ${x.lv}"><span>${x.text}</span>${x.fix ? btn('fix', x.fix[0], '', x.fix[1]) : ''}</div>`).join('')}
        <p class="mut">${mode === 'custom' ? 'Chọn số lượng bằng nút + và −. Dân Làng tự tính cho đủ số người.' : 'Bấm lại bộ vai để đổi bộ khác. Muốn thay riêng một vai, bấm “Đổi sang vai khác”.'}</p></div>
      ${mode === 'custom' ? `${btn('clear', 'Bỏ chọn hết', 'ghost wide')}${filters()}${grouped(Object.keys(ROLES).filter(match), card)}`
        : chosen() + btn('custom', `⌄ Thêm vai trò khác (${Object.keys(ROLES).filter(k => k !== 'dan' && !c[k]).length})`, 'morebtn')}
      ${nightOrder(c)}
      <label class="row opt"><span class="grow">Dân hại chết Già Làng thì mất chức năng</span><input type="checkbox" id="elder" ${S.elderRule ? 'checked' : ''}></label>
      ${btn('psave', '☆ Lưu bộ vai này', 'ghost wide')}
      ${bad ? '<div class="docksp"></div>' : ''}
      <div class="dock">${bad ? `<p class="docknote" role="alert">⛔ ${v < 0 ? `Thừa ${-v} vai so với ${S.names.length} người. Bớt ${-v} vai nhé.` : w < 1 ? 'Chưa có Sói. Thêm ít nhất 1 Sói.' : 'Sói quá nhiều, phải ít hơn nửa số người.'}</p>` : ''}${btn('toConfirm', 'Tiếp tục →', 'main', '', bad)}</div>`;
  },
  reveal() {
    const i = S.ri;
    if (i >= S.players.length) return `<div class="card big"><div class="emo">🎙️</div><b>Đưa máy lại cho quản trò</b></div>
      ${btn('begin', 'Tôi là quản trò: bắt đầu đêm 1', 'main')}`;
    const r = ROLES[P(i).role];
    return shown ? `<div class="card big"><div class="cardbig">${cardArt(S.players[i].role)}</div><b>${r.n}</b><p class="mut">${TEAM[r.t]}</p><p>${r.d}</p></div>${btn('hide', 'Đã nhớ, ẩn và chuyển máy', 'main')}`
      : `<div class="card big"><div class="emo">🤫</div><p>Đưa máy cho</p><b>${nm(i)}</b><p class="mut">${i + 1}/${S.players.length}. Người khác đừng nhìn.</p></div>
         ${btn('show', 'Xem vai của tôi', 'main')}${btn('back', 'Hủy, chia lại', 'ghost', 'deck')}`;
  },
  assign() {
    const need = {}; deck().forEach(r => need[r] = (need[r] || 0) + 1);
    S.players.forEach(p => { if (p.role) need[p.role]--; });
    const done = S.players.every(p => p.role) && Object.values(need).every(x => x === 0);
    return `<h1>Điền vai theo bài đã bốc</h1><div class="card">
      <p class="mut">Còn lại: ${Object.entries(need).filter(([, x]) => x).map(([r, x]) => `${ROLES[r].n} ×${x}`).join(', ') || 'đã đủ ✓'}</p>
      ${S.players.map((p, i) => `<div class="row"><span class="grow">${esc(p.name)}</span><select data-p="${i}"><option value="">— chọn —</option>
        ${Object.keys(need).map(r => `<option value="${r}" ${p.role === r ? 'selected' : ''} ${need[r] <= 0 && p.role !== r ? 'disabled' : ''}>${ROLES[r].n}</option>`).join('')}</select></div>`).join('')}
      ${btn('fill', 'Người còn trống là Dân Làng', 'ghost')}</div>
      ${btn('begin', 'Bắt đầu đêm 1', 'main', '', !done)}${btn('back', '← Sửa bộ vai', 'ghost', 'deck')}`;
  },
  night() {
    const r = S.steps[S.step], def = NIGHT.find(n => n[0] === r);
    if (!r) return `${bar()}<h1>🌙 Đêm ${S.night}</h1>${btn('next', '☀️ Trời sáng', 'main')}`;
    const need = r === 'cupid' && active(r) && (S.act.sel.cupid || []).length !== 2;
    const last = S.step === S.steps.length - 1, call = callName(r);
    return `${bar()}<h1>🌙 Đêm ${S.night}: ${stepTitle(r)}</h1><p class="mut">Lượt ${S.step + 1}/${S.steps.length}</p>
      ${S.step ? '' : '<div class="say">“Trời tối rồi, cả làng nhắm mắt đi ngủ.”</div>'}
      <div class="say">“${call ? call + ' ơi, thức dậy. ' : ''}${def[3]}”</div><div class="card">${stepBody(r)}</div>
      <div class="say">“${call ? call + ' đi ngủ.' : 'Nhắm mắt ngủ tiếp.'}”</div>
      ${btn('next', last ? '☀️ Trời sáng' : 'Xong, gọi vai tiếp theo', 'main', '', need)}
      <details class="card"><summary>Thứ tự gọi đêm nay</summary>${S.steps.map((k, n) => `<div class="${n === S.step ? '' : 'mut'}">${n + 1}. ${stepTitle(k)}${n === S.step ? ' ◀' : ''}</div>`).join('')}</details>
      ${ROLES[r] ? roleCard(r) : ''}`;
  },
  announce() {
    return `${bar()}<h1>${S.after === 'day' ? '☀️ Trời sáng rồi' : '⚖️ Kết quả'}</h1>
      ${S.after === 'day' ? `<div class="say">“Trời sáng, cả làng thức dậy. ${S.dead.length ? 'Đêm qua ' + names(S.dead) + ' đã chết.' : 'Đêm qua bình yên, không ai chết.'}”</div>` : ''}<div class="card big">
      ${S.dead.length ? `<div class="emo">⚰️</div>${S.dead.map(i => `<b>${nm(i)}</b>`).join('')}<p>đã chết.</p>` : `<div class="emo">🕊️</div><b>Không ai chết</b>`}
      
      ${S.msg ? `<p>${esc(S.msg)}</p>` : ''}${S.bonus.filter(b => !S.seen.includes(b)).map(b => `<p class="ok">${esc(b)}</p>`).join('')}</div>${btn('cont', 'Tiếp tục', 'main')}`;
  },
  hunter() {
    return `${bar()}<h1>🏹 Thợ Săn ${nm(S.queue[0])} được bắn</h1><div class="card">${picker('shoot', null)}</div>${btn('shoot', 'Không bắn', 'main', '')}`;
  },
  day() {
    const notes = alive().filter(i => marks(i).length || ['thitruong','phaplang','ngoclang'].includes(P(i).role))
      .map(i => `<div>${nm(i)}: ${[...marks(i), peek ? roleTag(P(i).role) : ''].filter(Boolean).join(' · ') || 'có luật bỏ phiếu riêng (bấm Hiện vai)'}</div>`).join('');
    const vamp = alive().filter(i => has(i, 'vamp'));
    const martyr = !S.used.matung && !S.powersLost && holders('matung').find(i => P(i).alive && i !== S.vote);
    return `${bar()}<h1>☀️ Ngày ${S.night}: thảo luận và bỏ phiếu</h1>
      <div class="card"><div class="row"><b id="clock" style="font-size:32px">${fmt()}</b><span>${(S.shortDay ? [1] : [1, 3, 5]).map(m => btn('time', m + '′', '', m)).join(' ')} ${btn('stop', '■')}</span></div></div>
      ${notes ? `<div class="card">${notes}</div>` : ''}
      ${vamp.length ? btn('bite', `🧛 Có đề cử lần 3: ${names(vamp)} chết`, 'wide') : ''}
      <div class="card"><h2>Ai bị treo cổ?</h2>${picker('vote', S.vote)}</div>
      ${btn('hang', S.vote === null ? 'Chọn người bị treo' : 'Treo cổ ' + nm(S.vote), 'main', '', S.vote === null)}
      ${S.vote !== null && typeof martyr === 'number' ? btn('martyr', `🩸 ${nm(martyr)} (Kẻ Tử Đạo) chết thay`, 'main ghost', martyr) : ''}
      ${btn('skip', S.hanged === S.night ? 'Sang đêm' : 'Không treo ai, sang đêm', 'main ghost')}
      ${btn('extra', `Thêm lượt treo${S.dayExtra ? ` (còn ${S.dayExtra})` : ''}`, 'ghost wide')}`;
  },
  end() {
    return `<div class="card big"><div class="emo">🏆</div><b>${esc(S.winner)}</b>${[...(S.extra || []), ...S.bonus.filter(x => x !== S.winner)].map(x => `<p>${esc(x)}</p>`).join('')}</div>
      <div class="card">${S.players.map(p => `<div class="row"><span class="grow ${p.alive ? '' : 'dead'}">${esc(p.name)}</span><span>${roleTag(p.role)}</span></div>`).join('')}</div>
      ${btn('again', 'Ván mới với nhóm này', 'main')}${btn('open', '🪑 Đổi bàn', 'main ghost', 'tables')}${btn('goon', 'Chưa hết, chơi tiếp', 'main ghost')}${btn('undo', '↩ Quay lại', 'ghost', '', !hist.length)}`;
  }
};

const fmt = () => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
function stopTimer() { clearInterval(timer); timer = null; left = 0; }

app.addEventListener('click', e => {
  e.target.closest('[data-more]')?.classList.toggle('more');
  const g = e.target.closest('summary[data-g]');
  if (!g || q) return;
  g.parentElement.open ? shut.add(g.dataset.g) : shut.delete(g.dataset.g);
  try { localStorage.setItem('masoi-shut', JSON.stringify([...shut])); } catch {}
});
let lastView = '';
function render() {
  // bảng chọn hoặc menu đang mở sẵn thì không chạy lại hiệu ứng
  app.classList.toggle('had-sheet', !!app.querySelector('.sheet'));
  app.classList.toggle('had-drop', !!app.querySelector('.drop'));
  const focus = document.activeElement?.id;
  const same = app.dataset.view === [overlay, S.phase, S.step, S.ri].join();
  const keep = q => [...app.querySelectorAll(q)];
  const scrolls = same ? keep('.sheet, .tabs').map(e => [e.scrollTop, e.scrollLeft]) : [];
  const opened = same ? keep('details:not(.grp)').map(e => e.open) : [];
  app.innerHTML = overlay ? OVER[overlay]() : SCREENS[S.phase]();
  app.dataset.view = [overlay, S.phase, S.step, S.ri].join();
  keep('.sheet, .tabs').forEach((e, i) => { if (scrolls[i]) [e.scrollTop, e.scrollLeft] = scrolls[i]; });
  keep('details:not(.grp)').forEach((e, i) => { if (opened[i]) e.open = true; });
  if (focus === 'q') { const el = document.getElementById('q'); if (el) { el.focus(); el.setSelectionRange(q.length, q.length); } }
  const view = [overlay, S.phase, S.step, S.ri, shown].join();
  if (view === lastView) app.classList.remove('flip');
  if (view !== lastView) { scrollTo(0, 0); lastView = view; fxEnter(app, overlay ? 'night' : S.phase, shown && !overlay); }
}

/* sau khi có người chết ngoài đêm */
function afterDeaths(dead, after, msg = '') { S.dead = dead; S.msg = msg; S.after = after; S.phase = 'announce'; }
/* treo cổ xong: còn lượt thì ở lại ngày, hết thì sang đêm */
function nextAfterHang() { if (S.dayExtra > 0) { S.dayExtra--; return 'again'; } return 'night'; }

const ACT = {
  add() {
    const el = document.getElementById('name');
    el.value.split('\n').map(s => s.replace(/^\s*(\d+\s*[.)\-:]|[-*•])\s*/, '').trim().slice(0, 24)).filter(Boolean).forEach(n => {
      let x = n, k = 2; while (S.names.includes(x)) x = `${n} ${k++}`;
      S.names.push(x);
    });
    S.counts = null;
  },
  del(v) { S.names.splice(v, 1); S.counts = null; },
  up(v) { [S.names[v - 1], S.names[v]] = [S.names[v], S.names[v - 1]]; },
  toDeck() { if (!S.counts) S.counts = suggest(S.names.length); S.phase = 'deck'; q = team = ''; },
  suggest(v) { S.level = v; S.counts = suggest(S.names.length, v); }, clear() { S.counts = zero(); }, custom() { S.level = 'custom'; q = team = ''; },
  inc(k) { S.counts[k]++; }, dec(k) { S.counts[k]--; },
  team(k) { team = k; },
  delimg(k) { setPhoto(k, null).then(() => redrawRole(k)); },
  topen(id) { const t = T.list.find(x => x.id === String(id)); if (!t || t.id === T.cur) return; park(); openTable(t); },
  tnew() {
    let n = T.list.length + 1; while (T.list.some(t => t.name === 'Bàn ' + n)) n++;
    const t = {id:newId(), name:document.getElementById('tname')?.value.trim() || 'Bàn ' + n};
    park(); T.list.push(t); openTable(t);
  },
  tdel(id) {
    const t = T.list.find(x => x.id === String(id));
    if (!t) return;
    T.list = T.list.filter(x => x !== t);
    if (!T.list.length) T.list.push({id:newId(), name:'Bàn 1'});
    if (T.cur === t.id) openTable(T.list[0]); else tsave();
  },
  tview(id) { viewing = String(id); overlay = 'history'; },
  swapopen(r) { swap = swap === r ? null : r; },
  fix(v) { const [r, d] = v.split(':'); S.counts[r] = Math.max(0, S.counts[r] + +d); },
  doswap(v) { const [a, b] = v.split('>'); S.counts[a]--; if (b !== 'dan') S.counts[b]++; swap = swapTop = null; },
  swaptop(r) { swapTop = swapTop === r ? null : r; },
  open(k) { overlay = k; q = team = ''; edit = null; }, close() { overlay = null; q = team = ''; },
  back(to) { S.phase = to; shown = false; },
  random() { const d = shuffle(deck()); S.players = S.names.map((n, i) => newPlayer(n, d[i])); S.ri = 0; shown = false; S.phase = 'reveal'; },
  manual() { S.players = S.names.map(n => newPlayer(n, '')); S.phase = 'assign'; },
  fill() {
    const free = villagers() - S.players.filter(p => p.role === 'dan').length;
    if (S.players.filter(p => !p.role).length !== free) return notify('Hãy chọn đủ các vai đặc biệt trước.');
    S.players.forEach(p => { if (!p.role) p.role = 'dan'; });
  },
  show() { shown = true; }, hide() { shown = false; S.ri++; },
  begin() { peek = true; startGame(); },
  peek() { peek = !peek; },
  sel(i) {
    const r = S.steps[S.step], max = r === 'soi' ? wolfQuota() : NIGHT.find(n => n[0] === r)[2];
    const a = S.act.sel[r] || (S.act.sel[r] = []), k = a.indexOf(i);
    if (k >= 0) a.splice(k, 1); else { a.push(i); if (a.length > max) a.shift(); }
    if (r === 'soi') { S.act.heal = null; S.act.shift = null; }
  },
  dog(v) { if (v === 's') holders('cholai').forEach(i => { P(i).role = 'soi'; log(`${P(i).name} (Chó Lai) chọn làm Sói.`); }); ACT.next(); },
  guess(v) { S.guess = v; },
  drunk(i) { const pool = ['tientri','baove','phuthuy','thosan','soi','dan']; P(i).role = pool[rand(pool.length)]; log(`${P(i).name} tỉnh rượu: ${ROLES[P(i).role].n}.`); S.act.drunk = i; },
  alpha() { S.act.alpha = !S.act.alpha; }, flag() { S.act.flag = !S.act.flag; },
  shift(i) { S.act.shift = S.act.shift === i ? null : i; },
  heal(i) { S.act.heal = S.act.heal === i ? null : i; },
  poison(i) { S.act.poison = S.act.poison === i ? null : i; },
  next() {
        if (S.steps[S.step]) applyStep(S.steps[S.step]);
    if (++S.step >= S.steps.length) { S.step = 0; endNight(); }
  },
  cont() { proceed(); },
  shoot(v) {
    S.queue.shift();
    const before = S.dead, note = S.msg;
    const dead = v === '' ? [] : kill(v, 'Thợ Săn bắn');
    // công bố cả Thợ Săn (đã chết trước đó) lẫn người bị bắn
    afterDeaths([...new Set([...before, ...dead])], S.after, [note, v === '' ? 'Thợ Săn không bắn ai.' : ''].filter(Boolean).join(' '));
  },
  vote(i) { S.vote = S.vote === i ? null : i; },
  hang() {
    stopTimer();
    const i = S.vote, p = P(i);
    S.hanged = S.night;
    const after = nextAfterHang();
    if (p.role === 'tuongquan' && !S.powersLost) { log(`${p.name} là Hoàng Tử, thoát treo cổ.`); afterDeaths([], after, `${p.name} là Hoàng Tử: không bị treo cổ.`); }
    else if (p.role === 'ngoc' && !p.noVote && !S.powersLost) { p.noVote = true; log(`${p.name} là Thằng Ngốc, được tha.`); afterDeaths([], after, `${p.name} là Thằng Ngốc: thoát chết nhưng mất quyền bỏ phiếu.`); }
    else afterDeaths(kill(i, 'bị treo cổ'), after);
  },
  martyr(i) { stopTimer(); S.used.matung = true; S.hanged = S.night; const after = nextAfterHang(); afterDeaths(kill(i, 'chết thay người bị treo'), after); },
  bite() { const dead = alive().filter(i => has(i, 'vamp')).flatMap(i => kill(i, 'Ma Cà Rồng cắn')); untag('vamp'); afterDeaths(dead, 'again'); },
  extra() { S.dayExtra++; },
  skip() {
    stopTimer();
    if (S.hanged !== S.night) {
      log('Không treo ai.');
      holders('chanto').filter(i => P(i).alive).forEach(i => { P(i).role = 'soi'; log(`${P(i).name} (Chân To) thành Sói.`); });
    }
    S.after = 'night'; proceed();
  },
  time(m) {
    stopTimer(); left = m * 60;
    const end = Date.now() + left * 1000;
    timer = setInterval(() => {
      left = Math.max(0, Math.round((end - Date.now()) / 1000));
      const c = document.getElementById('clock'); if (c) c.textContent = fmt();
      if (!left) { clearInterval(timer); navigator.vibrate?.([400, 200, 400]); }
    }, 250);
  },
  stop() { stopTimer(); },
  edit(i) { edit = edit === i ? null : i; },
  gkill(i) {
    const dead = kill(i, 'quản trò xử lý');
    // đang trong đêm hoặc đang chờ Thợ Săn thì giữ nguyên màn hình
    if (S.phase !== 'day') return;
    overlay = null; afterDeaths(dead, 'again');
  },
  revive(i) { P(i).alive = true; S.queue = S.queue.filter(x => x !== i); log(`Quản trò hồi sinh ${P(i).name}.`); },
  novote(i) { P(i).noVote = !P(i).noVote; },
  force(n) { overlay = null; finish(['🌻 Phe Dân Làng thắng!', '🐺 Phe Ma Sói thắng!', '🎭 Phe thứ ba thắng!'][n]); },
  goon() { if (winner()) S.noAuto = true; if (S.after === 'night') startNight(); else { S.phase = 'day'; S.vote = null; } },
  undo() { if (hist.length) { S = JSON.parse(hist.pop()); stopTimer(); } },
  quit() { ACT.again(); },
  again() { const {names, counts, elderRule} = S; S = {...fresh(), names, counts, elderRule};  peek = false; overlay = null; stopTimer(); }
};

app.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const v = b.dataset.v, a = b.dataset.a;
  let arg = /^-?\d+$/.test(v) ? +v : v;
  if (GUARD[a]) {
    const answer = await GUARD[a](arg);
    if (answer === null) return;
    if (a === 'psave') arg = answer;
  }
  const before = JSON.stringify(S);
  ACT[a](arg);
  // xem vai khi chuyền máy không đưa vào lịch sử, tránh quay lại lộ vai
  if (!['undo', 'show', 'hide', 'topen', 'tnew', 'tdel', 'tview'].includes(a)) remember(before);
  save(); render(); keepAwake();
});
app.addEventListener('change', e => {
  const d = e.target.dataset, before = JSON.stringify(S);
  if (e.target.id === 'elder') S.elderRule = e.target.checked;
  else if (d.p !== undefined) P(d.p).role = e.target.value;
  else if (d.r !== undefined) { P(d.r).role = e.target.value; if (!overlay && S.steps?.[S.step] === 'say') S.act.drunk = +d.r; log(`${P(d.r).name} đổi vai thành ${ROLES[e.target.value].n}.`); }
  else return;
  remember(before); save(); render();
});
app.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; render(); } });
/* dán / sao chép danh sách: không vẽ lại màn hình để khỏi mất chữ đang gõ */
app.addEventListener('click', async e => {
  const b = e.target.closest('[data-x]');
  if (!b) return;
  const box = document.getElementById('name');
  if (b.dataset.x === 'paste') {
    try {
      const t = await navigator.clipboard.readText();
      box.value = [box.value.trim(), t.trim()].filter(Boolean).join('\n');
    } catch (err) { await notify('Máy không cho đọc bộ nhớ tạm. Hãy nhấn giữ vào ô nhập rồi chọn Dán.'); box.focus(); }
  } else {
    try { await navigator.clipboard.writeText(S.names.join('\n')); b.textContent = '✓ Đã chép'; }
    catch (err) { box.value = S.names.join('\n'); await notify('Hãy sao chép phần chữ đang được bôi đen.'); box.select(); }
  }
});

// giữ màn hình sáng khi đang chơi (nếu máy hỗ trợ)
let lock = null;
async function keepAwake() {
  if (lock || !navigator.wakeLock) return;
  try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

/* vẽ lại sau khi đổi ảnh và mở lại đúng vai đang xem */
function redrawRole(k) {
  render();
  document.querySelector(`[data-card="${k}"]`)?.closest('details')?.setAttribute('open', '');
}
document.addEventListener('change', async e => {
  const k = e.target.dataset.card, f = e.target.files?.[0];
  if (!k || !f) return;
  try { await setPhoto(k, await shrink(f)); redrawRole(k); }
  catch (err) { notify('Không lưu được ảnh này. Hãy thử ảnh khác.'); }
});
loadPhotos().then(() => { if (Object.keys(PHOTOS).length) render(); }).catch(() => {});
