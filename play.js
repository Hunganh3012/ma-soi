'use strict';
/* Màn điều hành ván: thanh tab dưới, tiến trình đêm, lưới ghế, nút hành động cố định */
Object.assign(I, {
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 100 6 3 3 0 000-6z', eyeoff:'M3 3l18 18M10 6a10 10 0 0112 6 12 12 0 01-3 4M6 7a13 13 0 00-4 5s4 7 10 7a10 10 0 004-1',
  more:'M12 5h.01M12 12h.01M12 19h.01', check:'M5 13l4 4L19 7', ban:'M12 3a9 9 0 100 18 9 9 0 000-18zM6 18L18 6', moon:'M20 14A8 8 0 1110 4a7 7 0 0010 10z',
  sun:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1', grid:'M4 4h6v7H4zM14 4h6v4h-6zM14 12h6v8h-6zM4 15h6v5H4z',
  people:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M17 4a4 4 0 010 7M18 15c3 1 4 3 4 6', log:'M6 3h11v18H6zM9 8h5M9 12h5M9 16h3', right:'M5 12h14M13 6l6 6-6 6', left:'M19 12H5M11 6l-6 6 6 6',
});
let gtab = 'run', intro = '', gmenu = false, gfilter = 'all';
const medal = r => `<span class="medal t-${ROLES[r].t}">${cardArt(r)}</span>`;

/* lưới ghế dùng cho mọi lần chọn người */
picker = (a, sel, filter = () => true, v2 = '') =>
  `<div class="seatgrid">${alive().filter(filter).map(i => btn(a,
    `<small>Ghế ${i + 1}</small><b>${nm(i)}</b>${peek ? `<em>${ROLES[P(i).role].n}</em>` : ''}`,
    'pick' + ([].concat(sel).includes(i) ? ' on' : ''), v2 + i)).join('')}</div>`;

const dayPhase = () => ['day', 'announce'].includes(S.phase) && S.after !== 'night';
function ghead() {
  const isDay = dayPhase() || S.phase === 'hunter', n = alive().length;
  return `<header class="ghead"><b class="grow">${esc(curTable().name)}</b>
      ${btn('undo', svg(I.undo) + '<span class="sr">Quay lại</span>', 'icon', '', !hist.length)}
      ${btn('peek', svg(peek ? I.eye : I.eyeoff) + '<span class="sr">Hiện hoặc ẩn vai</span>', 'icon' + (peek ? ' lit' : ''))}
      ${btn('gmenu', svg(I.more) + '<span class="sr">Thêm</span>', 'icon')}</header>
    ${gmenu ? `<div class="menu drop">${[['home', '', 'Trang chủ'], ['open', 'tables', 'Bàn chơi'], ['open', 'rules', 'Thư viện vai trò'], ['open', 'board', 'Sửa người chơi'], ['quit', '', 'Ván mới']]
      .map(([a, v, t]) => btn(a, t, 'item', v)).join('')}</div>` : ''}
    <div class="status"><span class="pill ${isDay ? 'day' : ''}">${svg(isDay ? I.sun : I.moon)} ${isDay ? 'NGÀY' : 'ĐÊM'} ${S.night}</span>
      <span><b class="ok">${n}</b> sống · <b class="bad">${S.players.length - n}</b> loại</span></div>
    ${peek ? '<p class="secret">Đang hiện thông tin bí mật.</p>' : ''}`;
}
const gnav = () => `<nav class="nav">${[['home', I.grid, 'Tổng quan'], ['players', I.people, 'Người chơi'], ['run', dayPhase() ? I.sun : I.moon, 'Điều hành'], ['log', I.log, 'Nhật ký']]
  .map(([k, ico, t]) => btn('gtab', svg(ico) + t, gtab === k ? 'on' : '', k)).join('')}</nav>`;
const dock = h => `<div class="dock above">${h}</div>`;
const backBtn = () => btn('undo', svg(I.left), 'sq', '', !hist.length);
const banner = (day, kicker, title) => `<div class="banner ${day ? 'day' : ''}"><i></i>
  <svg viewBox="0 0 320 60" preserveAspectRatio="none" aria-hidden="true"><path fill="#090d1a" d="M0 60V38l14-22 12 22 12-14 14 20 40-18 30 16 14-12v-8l10-8 10 8v10l18-6 12-10 12 10v10l30 6 34-20 18 20 14-30 14 28 12-16v34z"/></svg>
  <div><small>${kicker}</small><h2>${title}</h2></div></div>`;

const run = {
  night() {
    const r = S.steps[S.step], key = S.gameId + ':' + S.night, first = S.step === 0 && intro !== key;
    const total = S.steps.length + 1, cur = first ? 1 : S.step + 2;
    const track = `<div class="kicker">Đêm ${S.night} · Bước ${cur}/${total}</div><div class="track">${Array.from({length:total}, (_, i) => `<i class="${i + 1 < cur ? 'done' : i + 1 === cur ? 'on' : ''}"></i>`).join('')}</div>`;
    if (first) return `${track}<div class="call"><div class="call-head"><img src="icon-192.png" alt=""><div><small>Mở đầu đêm</small><h2>Cả làng đi ngủ</h2></div></div>
        <blockquote>“Trời tối rồi. Cả làng nhắm mắt lại và đi ngủ.”</blockquote></div>
      <div class="info">Đợi cả làng nhắm mắt rồi bấm “Bước tiếp”. App sẽ dẫn bạn gọi từng vai theo đúng thứ tự.</div>
      ${dock(`${backBtn()}${btn('intro', 'Bước tiếp ' + svg(I.right), 'main grow', key)}`)}`;
    if (!r) return `${track}${dock(`${backBtn()}${btn('next', '☀️ Trời sáng', 'main grow')}`)}`;
    const def = NIGHT.find(n => n[0] === r), call = callName(r), body = stepBody(r), art = r === 'doi' ? 'cupid' : r;
    const max = r === 'soi' ? wolfQuota() : def[2], sel = S.act.sel[r] || [], picks = body.includes('data-a="sel"');
    const need = picks && (r === 'cupid' ? sel.length !== 2 : !sel.length), last = S.step === S.steps.length - 1;
    return `${track}
      <div class="call ${PACK.includes(r) ? 'wolf' : ''}"><div class="call-head">${medal(art)}<div><small>Đang gọi</small><h2>${r === 'soi' ? 'Bầy Sói' : r === 'doi' ? 'Cặp đôi' : ROLES[r].n}</h2></div></div>
        <blockquote>“${call ? call + ' ơi, thức dậy. ' : ''}${def[3]} … ${call ? call + ' đi ngủ.' : 'Nhắm mắt ngủ tiếp.'}”</blockquote>
        ${ROLES[r] && r !== 'soi' ? `<p class="mut">${ROLES[r].d}</p>` : ''}</div>
      ${picks ? `<div class="pickhead"><h4>Chọn ${max > 1 ? max + ' người' : 'mục tiêu'}</h4><b>${sel.length}/${max}</b></div>` : ''}
      <div class="stepbody">${body}</div>
      <details class="card"><summary>Thứ tự gọi đêm nay</summary>${S.steps.map((k, n) => `<div class="${n === S.step ? '' : 'mut'}">${n + 1}. ${stepTitle(k)}${n === S.step ? ' ◀' : ''}</div>`).join('')}</details>
      ${dock(`${backBtn()}${picks ? btn('pass', svg(I.ban) + ' Bỏ qua', 'sq wide2') : ''}${btn('next', svg(I.check) + (last ? ' Trời sáng' : ' Xác nhận'), 'main grow', '', need)}`)}`;
  },
  announce() {
    const day = S.after === 'day';
    return `${banner(S.after !== 'night', day ? 'Trời sáng' : 'Kết quả', day ? 'Ngày ' + S.night : 'Vừa xảy ra')}
      <h4>${day ? 'Kết quả đêm qua' : 'Kết quả'}</h4>
      ${day ? `<div class="say">“Trời sáng, cả làng thức dậy. ${S.dead.length ? 'Đêm qua ' + names(S.dead) + ' đã chết.' : 'Đêm qua bình yên, không ai chết.'}”</div>` : ''}
      <div class="result ${S.dead.length ? 'lost' : ''}">${S.dead.length ? `<h2>${S.dead.map(nm).join(', ')}</h2><p>đã bị loại.</p>` : `<h2>${day ? 'Đêm bình yên' : 'Không ai chết'}</h2><p>Không ai bị loại.</p>`}
        ${S.msg ? `<p>${esc(S.msg)}</p>` : ''}${S.bonus.filter(b => !S.seen.includes(b)).map(b => `<p class="ok">${esc(b)}</p>`).join('')}</div>
      <p class="mut">Chỉ công bố tên người bị loại, không nói vai hay nguyên nhân (tùy luật nhà).</p>
      ${dock(`${backBtn()}${btn('cont', 'Tiếp tục ' + svg(I.right), 'main grow')}`)}`;
  },
  hunter() {
    return `<div class="call"><div class="call-head">${medal('thosan')}<div><small>Trước khi chết</small><h2>Thợ Săn bắn</h2></div></div><blockquote>“${nm(S.queue[0])}, bạn muốn bắn ai?”</blockquote></div>
      ${picker('shoot', null)}${dock(`${backBtn()}${btn('shoot', 'Không bắn', 'main grow', '')}`)}`;
  },
  day() {
    const notes = alive().filter(i => marks(i).length || ['thitruong','phaplang','ngoclang'].includes(P(i).role))
      .map(i => `<div>${nm(i)}: ${[...marks(i), peek ? roleTag(P(i).role) : ''].filter(Boolean).join(' · ') || 'có luật bỏ phiếu riêng (bật con mắt để xem)'}</div>`).join('');
    const vamp = alive().filter(i => has(i, 'vamp'));
    const martyr = !S.used.matung && !S.powersLost && holders('matung').find(i => P(i).alive && i !== S.vote);
    return `${banner(true, 'Ban ngày', 'Ngày ' + S.night)}
      <div class="timer"><div class="ring"><b id="clock">${timer || left ? fmt() : S.shortDay ? '1:00' : '3:00'}</b></div>
        <div class="grow"><h4>Thảo luận</h4>${btn('time', '▶ Bắt đầu', 'main', S.shortDay ? 1 : 3)}
          <div class="row">${S.shortDay ? '' : [1, 5].map(m => btn('time', m + '′', 'soft grow', m)).join('')}${btn('stop', '■ Dừng', 'soft grow')}</div></div></div>
      ${notes ? `<div class="card">${notes}</div>` : ''}
      ${vamp.length ? btn('bite', `🧛 Có đề cử lần 3: ${names(vamp)} chết`, 'wide') : ''}
      <div class="pickhead"><h4>Chạm vào người bị treo cổ</h4><b>${alive().length}</b></div>${picker('vote', S.vote)}
      ${S.vote !== null && typeof martyr === 'number' ? btn('martyr', `🩸 ${nm(martyr)} (Kẻ Tử Đạo) chết thay`, 'main ghost', martyr) : ''}
      ${btn('extra', `Thêm lượt treo${S.dayExtra ? ` (còn ${S.dayExtra})` : ''}`, 'ghost wide')}
      ${dock(`${btn('skip', svg(I.moon) + (S.hanged === S.night ? ' Sang đêm' : ' Không ai'), 'sq wide2')}${btn('hang', S.vote === null ? 'Chọn người bị loại' : 'Treo cổ ' + nm(S.vote), 'main red grow', '', S.vote === null)}`)}`;
  },
};

function overview() {
  const isDay = dayPhase(), al = alive(), w = wolves().length, third = al.filter(i => !isWolf(i) && ROLES[P(i).role].t === 'b').length;
  const stat = (v, t, c = '') => `<div><b class="${c}">${v}</b><small>${t}</small></div>`;
  const next = {night:`Đang gọi: ${S.steps[S.step] ? stepTitle(S.steps[S.step]) : 'trời sáng'}`, day:'Thảo luận và bỏ phiếu', announce:'Công bố kết quả', hunter:'Thợ Săn được bắn'}[S.phase];
  return `${banner(isDay, isDay ? 'Ban ngày' : 'Ban đêm', (isDay ? 'Ngày ' : 'Đêm ') + S.night)}
    <div class="tiles">${stat(al.length, 'Còn sống', 'ok')}${stat(S.players.length - al.length, 'Đã loại', 'bad')}${stat(S.night, 'Vòng')}</div>
    <h4>Thế trận (bí mật)</h4>${peek ? `<div class="tiles">${stat(w, 'Sói còn sống', 'bad')}${stat(al.length - w - third, 'Dân còn sống')}${stat(third, 'Phe khác')}</div>` : '<p class="mut">Bật biểu tượng con mắt ở trên để xem.</p>'}
    <div class="next"><h4>Việc tiếp theo</h4><h2>${next}</h2>${btn('gtab', 'Điều hành ' + svg(I.right), 'main', 'run')}</div>
    <div class="row">${btn('gtab', svg(I.people) + ' Người chơi', 'soft grow', 'players')}${btn('gtab', svg(I.log) + ' Nhật ký', 'soft grow', 'log')}</div>`;
}
function playerList() {
  const F = [['all', 'Tất cả', () => true], ['alive', 'Còn sống', i => P(i).alive], ['dead', 'Đã loại', i => !P(i).alive],
    ...(peek ? [['wolf', 'Phe Sói', isWolf], ['good', 'Còn lại', i => !isWolf(i)]] : [])];
  const cur = F.find(f => f[0] === gfilter) || F[0];
  const info = i => [peek ? ROLES[P(i).role].n + (P(i).lover !== null ? ' 💘' : '') : '', !P(i).alive ? 'đã loại' : '', ...marks(i),
    peek && P(i).role === 'phuthuy' ? `bình cứu ${S.used.heal ? 0 : 1}/1 · bình độc ${S.used.poison ? 0 : 1}/1` : ''].filter(Boolean).join(' · ');
  return `<div class="tabs">${F.map(([k, t, f]) => btn('gfilter', `${t} ${all().filter(f).length}`, gfilter === k ? 'pick on' : 'ghost', k)).join('')}</div>
    ${all().filter(cur[2]).map(i => btn('editp', `<i class="${peek && isWolf(i) ? 'w' : ''}">${i + 1}</i>${peek ? medal(P(i).role) : ''}<span class="grow ${P(i).alive ? '' : 'dead'}"><b>${nm(i)}</b><small>${info(i)}</small></span>${svg(I.next)}`, 'seat', i)).join('')}`;
}
const logView = () => `<h4>Nhật ký ván</h4>${peek ? `<div class="card">${[...S.log].reverse().map(l => `<div>${esc(l)}</div>`).join('') || '<p class="mut">Chưa có gì.</p>'}</div>` : '<p class="mut">Nhật ký có lộ vai. Bật biểu tượng con mắt ở trên để xem.</p>'}`;

for (const k of Object.keys(run)) SCREENS[k] = () => ghead() + ({home:overview, players:playerList, log:logView, run:run[k]})[gtab]() + gnav();

Object.assign(ACT, {
  gtab(k) { gtab = k; gmenu = false; }, gmenu() { gmenu = !gmenu; }, gfilter(k) { gfilter = k; }, intro(k) { intro = String(k); },
  editp(i) { ACT.open('board'); edit = i; },
  pass() {
    const r = S.steps[S.step];
    delete S.act.sel[r]; if (r === 'soi') { S.act.heal = null; S.act.shift = null; }
    ACT.next();
  },
});
const openOver = ACT.open, beginPlay = ACT.begin, goHome = ACT.home;
ACT.open = k => { gmenu = false; openOver(k); };
ACT.home = () => { gmenu = false; goHome(); };
// vai được ẩn sẵn, quản trò bấm con mắt khi cần xem
ACT.begin = () => { beginPlay(); peek = false; gtab = 'run'; intro = ''; };
render();

/* thanh điều hướng dưới cho các màn ngoài ván */
const MAIN_TABS = [['home', I.home, 'Trang chủ'], ['rules', I.book, 'Vai trò'], ['tables', I.table, 'Bàn chơi'], ['allhistory', I.clock, 'Lịch sử']];
const mainNav = () => {
  const on = overlay === 'history' ? 'allhistory' : ['presets', 'backup'].includes(overlay) ? 'home' : overlay;
  return `<nav class="nav">${MAIN_TABS.map(([k, ico, t]) => btn('tab', svg(ico) + t, on === k ? 'on' : '', k)).join('')}</nav>`;
};
for (const k of ['home', 'rules', 'tables', 'allhistory', 'history', 'presets', 'backup']) {
  const view = OVER[k];
  // mở từ giữa ván thì chỉ có nút quay lại, không hiện thanh này
  OVER[k] = () => view() + (overlay === 'home' || from ? mainNav() : '');
}
ACT.tab = k => { overlay = k; from = k === 'home' ? null : 'home'; q = team = ''; edit = null; scrollTo(0, 0); };
render();
