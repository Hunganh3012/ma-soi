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
    `<small>Ghế ${i + 1}</small><b>${nm(i)}</b>${peek ? `<em>${medal(P(i).role)}<span>${ROLES[P(i).role].n}</span></em>` : ''}`,
    'pick' + (peek && isWolf(i) ? ' wolfseat' : '') + ([].concat(sel).includes(i) ? ' on' : ''), v2 + i)).join('')}</div>`;

const dayPhase = () => ['day', 'announce'].includes(S.phase) && S.after !== 'night';
function ghead() {
  const isDay = dayPhase() || S.phase === 'hunter', n = alive().length;
  return `<header class="ghead"><b class="grow">${esc(S.name || curTable().name)}</b>
      ${btn('undo', svg(I.undo) + '<span class="sr">Quay lại</span>', 'icon', '', !hist.length)}
      ${btn('peek', svg(peek ? I.eye : I.eyeoff) + '<span class="sr">Hiện hoặc ẩn vai</span>', 'icon' + (peek ? ' lit' : ''))}
      ${btn('gmenu', svg(I.more) + '<span class="sr">Thêm</span>', 'icon')}</header>
    ${gmenu ? `<div class="menu drop">${[['home', '', 'Trang chủ'], ['open', 'tables', 'Bàn chơi'], ['open', 'rules', 'Thư viện vai trò'], ['open', 'board', 'Sửa người chơi'], ['quit', '', 'Ván mới']]
      .map(([a, v, t]) => btn(a, t, 'item', v)).join('')}</div>` : ''}
    <div class="status"><span class="pill ${isDay ? 'day' : ''}">${svg(isDay ? I.sun : I.moon)} ${isDay ? 'NGÀY' : 'ĐÊM'} ${S.night}</span>
      <span><b class="ok">${n}</b> sống · <b class="bad">${S.players.length - n}</b> loại${S.started ? ` · ${Math.round((Date.now() - S.started) / 60000)}p` : ''}</span></div>`;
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
    const total = S.steps.length + 1, cur = first ? 1 : Math.min(S.step + 2, total + 1);
    const track = `<div class="kicker">Đêm ${S.night} · ${cur > total ? 'Tổng hợp kết quả' : `Bước ${cur}/${total}`}</div><div class="track">${Array.from({length:total + 1}, (_, i) => `<i class="${i + 1 < cur ? 'done' : i + 1 === cur ? 'on' : ''}"></i>`).join('')}</div>`;
    if (first) return `${track}<div class="call"><div class="call-head"><img src="icon-192.png" alt=""><div><small>Mở đầu đêm</small><h2>Cả làng đi ngủ</h2></div></div>
        <blockquote>“Trời tối rồi. Cả làng nhắm mắt lại và đi ngủ.”</blockquote></div>
      <div class="info">Đợi cả làng nhắm mắt rồi bấm “Bước tiếp”. App sẽ dẫn bạn gọi từng vai theo đúng thứ tự.</div>
      ${dock(`${backBtn()}${btn('intro', 'Bước tiếp ' + svg(I.right), 'main grow', key)}`)}`;
    if (!r) return `${track}${nightSummary()}${dock(`${backBtn()}${btn('dawn', svg(I.sun) + ' Xác nhận & sang ngày', 'main grow')}`)}`;
    const def = NIGHT.find(n => n[0] === r), call = callName(r), body = stepBody(r), art = r === 'doi' ? 'cupid' : r;
    const max = r === 'soi' ? wolfQuota() : def[2], sel = S.act.sel[r] || [], picks = body.includes('data-a="sel"');
    const need = picks && (r === 'cupid' ? sel.length !== 2 : !sel.length), last = S.step === S.steps.length - 1;
    return `${track}
      <div class="call ${PACK.includes(r) ? 'wolf' : ''}"><div class="call-head">${medal(art)}<div><small>Đang gọi</small><h2>${r === 'soi' ? 'Bầy Sói' : r === 'doi' ? 'Cặp đôi' : ROLES[r].n}</h2><span class="who">${peek && r !== 'doi' ? (r === 'soi' ? wolves() : holders(r).filter(i => P(i).alive)).map(i => `${i + 1}. ${nm(i)}`).join(' · ') : '• • •'}</span></div></div>
        <blockquote>“${call ? call + ' ơi, thức dậy. ' : ''}${def[3]} … ${call ? call + ' đi ngủ.' : 'Nhắm mắt ngủ tiếp.'}”</blockquote>
        ${ROLES[r] && r !== 'soi' ? `<p class="mut">${ROLES[r].d}</p>` : ''}</div>
      ${picks ? `<div class="pickhead"><h4>Chọn ${max > 1 ? max + ' người' : 'mục tiêu'}</h4><b>${sel.length}/${max}</b></div>` : ''}
      <div class="stepbody">${body}</div>
      <details class="card"><summary>Thứ tự gọi đêm nay</summary>${S.steps.map((k, n) => `<div class="${n === S.step ? '' : 'mut'}">${n + 1}. ${stepTitle(k)}${n === S.step ? ' ◀' : ''}</div>`).join('')}</details>
      ${dock(`${backBtn()}${picks || r === 'phuthuy' ? btn('pass', svg(I.ban) + ' Bỏ qua', 'sq wide2') : ''}${btn(last ? 'review' : 'next', svg(I.check) + ' Xác nhận', 'main grow', '', need)}`)}`;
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
    return `<div class="call"><div class="call-head">${medal('thosan')}<div><small>Trước khi chết</small><h2>Thợ Săn bắn</h2></div></div><blockquote>“${nm(S.queue[0])}, bạn muốn bắn ai?”</blockquote><p class="mut">${S.after === 'day' ? 'Muốn giữ bí mật vai: hỏi riêng Thợ Săn trước khi gọi làng dậy, rồi công bố các tên cùng một lúc.' : 'Thợ Săn bị loại giữa ban ngày nên bắn công khai trước cả làng.'}</p></div>
      ${picker('shoot', null)}${dock(`${backBtn()}${btn('shoot', 'Không bắn', 'main grow', '')}`)}`;
  },
  day() {
    const notes = alive().filter(i => marks(i).length || ['thitruong','phaplang','ngoclang'].includes(P(i).role))
      .map(i => `<div>${nm(i)}: ${[...marks(i), peek ? roleTag(P(i).role) : ''].filter(Boolean).join(' · ') || 'có luật bỏ phiếu riêng (bật con mắt để xem)'}</div>`).join('');
    const vamp = alive().filter(i => has(i, 'vamp'));
    const martyr = !S.used.matung && !S.powersLost && holders('matung').find(i => P(i).alive && i !== S.vote);
    return `${banner(true, 'Ban ngày', 'Ngày ' + S.night)}
      ${S.after === 'day' ? `<div class="pickhead"><h4>Kết quả đêm qua</h4><b>${S.dead.length}</b></div>
        <div class="result ${S.dead.length ? 'lost' : ''}"><h2>${S.dead.length ? S.dead.map(nm).join(', ') : 'Đêm bình yên'}</h2><p>${S.dead.length ? 'đã bị loại.' : 'Không ai bị loại.'}</p>${S.msg ? `<p>${esc(S.msg)}</p>` : ''}</div>
        <p class="mut"><b>Được công bố:</b> tên người bị loại. Không nói vai hay nguyên nhân (tùy luật nhà).</p>` : ''}
      <div class="timer"><div class="ring"><b id="clock">${timer || left ? fmt() : S.shortDay ? '1:00' : '3:00'}</b></div>
        <div class="grow"><h4>Thảo luận</h4>${btn('time', svg(I.play) + ' Bắt đầu', 'main', S.shortDay ? 1 : 3)}
          <div class="row">${S.shortDay ? '' : [1, 5].map(m => btn('time', m + '′', 'soft grow', m)).join('')}${btn('stop', '■ Dừng', 'soft grow')}</div></div></div>
      ${notes ? `<div class="card">${notes}</div>` : ''}
      ${vamp.length ? btn('bite', `🧛 Có đề cử lần 3: ${names(vamp)} chết`, 'wide') : ''}
      <div class="pickhead"><h4>Chạm vào người bị loại</h4><b>${alive().length}</b></div>${picker('vote', S.vote)}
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
  gtab(k) { gtab = k; gmenu = false; scrollTo(0, 0); }, gmenu() { gmenu = !gmenu; }, gfilter(k) { gfilter = k; }, intro(k) { intro = String(k); },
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

/* ---------- đồng bộ: lịch sử, Phù Thủy, tổng hợp đêm ---------- */
Object.assign(I, {
  search:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', heart:'M12 20S3 15 3 9a4.5 4.5 0 019-2 4.5 4.5 0 019 2c0 6-9 11-9 11zM6 12h3l2-3 2 6 2-3h3',
  flask:'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M7.5 15h9', shield:'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6', bite:'M4 4l16 16M20 4L4 20M4 4v4M4 4h4M20 4v4M20 4h-4',
  note:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7h.01', play:'M7 5l12 7-12 7z',
});
let hq = '', hfilter = 'all';
const winKind = w => /Phe Dân/.test(w) ? 'd' : /Phe Ma Sói/.test(w) ? 's' : 'o';
function historyView(tableId) {
  const tables = T.list.filter(t => !tableId || t.id === tableId);
  const games = tables.flatMap(t => (t.games || []).map(g => ({...g, table:t.name}))).sort((a, b) => b.at - a.at);
  const chips = [['all', 'Tất cả'], ['d', 'Dân thắng'], ['s', 'Sói thắng'], ['o', 'Khác']];
  const shown = games.filter(g => hfilter === 'all' || winKind(g.winner) === hfilter);
  return `<header class="top">${btn('close', svg(I.back), 'icon')}<div class="grow"><h1>Lịch sử ván đấu</h1><small>${games.length} ván đã hoàn thành</small></div>
      ${games.length ? btn('hclear', svg(I.trash) + '<span class="sr">Xóa lịch sử</span>', 'icon', tableId || '') : ''}</header>
    <label class="search">${svg(I.search)}<input id="hq" placeholder="Tìm theo tên ván hoặc người chơi" value="${esc(hq)}" autocomplete="off"></label>
    <div class="tabs filters">${chips.map(([k, t]) => btn('hfilter', `${t} ${games.filter(g => k === 'all' || winKind(g.winner) === k).length}`, hfilter === k ? 'pick on' : 'ghost', k)).join('')}</div>
    ${shown.map(g => {
      const title = g.name || 'Ván ' + day(g.at), text = norm([title, g.table, ...g.players.map(p => p[0])].join(' '));
      return `<details class="game" data-text="${esc(text)}" ${hq && !text.includes(norm(hq)) ? 'hidden' : ''}><summary><b>${esc(title)}</b>
        <span class="chips"><span class="chip win">${esc(g.winner.replace(/^[^\p{L}]+/u, ''))}</span><span class="chip">${g.players.length} người</span><span class="chip">${g.nights} vòng</span>${g.mins === undefined ? '' : `<span class="chip">${g.mins} phút</span>`}</span>
        <small class="mut">${day(g.at)} · ${esc(g.table)}</small></summary>
        ${g.players.map(([n, r, alive]) => `<div class="row"><span class="grow ${alive ? '' : 'dead'}">${esc(n)}</span><span>${roleTag(r)}</span></div>`).join('')}</details>`;
    }).join('') || '<p class="mut">Chưa có ván nào.</p>'}`;
}
app.addEventListener('input', e => {
  if (e.target.id !== 'hq') return;
  hq = e.target.value;
  app.querySelectorAll('.game').forEach(g => g.hidden = !g.dataset.text.includes(norm(hq)));
});

/* diễn biến đêm và người chết dự kiến: chạy thử trên bản sao rồi trả lại */
function nightPreview() {
  const snap = JSON.stringify(S);
  endNight();
  const dead = [...S.dead], msg = S.msg;
  S = JSON.parse(snap);
  return {dead, msg};
}
function nightEvents() {
  const a = S.act, out = [], add = (ico, text, c = '') => out.push(`<div class="ev ${c}">${svg(ico)}<span>${text}</span></div>`);
  for (const r of S.steps) {
    const t = a.sel[r] || [];
    if (r === 'phuthuy') {
      if (a.heal !== null) add(I.shield, `Phù Thủy cứu ${nm(a.heal)}.`, 'good');
      if (a.poison !== null) add(I.flask, `Phù Thủy đầu độc ${nm(a.poison)}.`, 'harm');
    } else if (!t.length) continue;
    else if (r === 'cupid') add(I.heart, `${names(t)} trở thành cặp đôi.`);
    else if (r === 'baove') add(I.note, `${nm(t[0])} được bảo vệ.`);
    else if (r === 'soi') add(I.bite, `Sói cắn ${names(t)}.`, 'harm');
    else if (r === 'tientri' || r === 'tapsu') add(I.note, `${ROLES[r].n} soi ${nm(t[0])}: ${looksWolf(t[0]) ? 'LÀ SÓI' : 'KHÔNG PHẢI SÓI'}.`);
    else add(I.note, `${ROLES[r] ? ROLES[r].n : stepTitle(r)} chọn ${names(t)}.`);
  }
  return out.join('') || '<p class="mut">Đêm nay không có hành động nào.</p>';
}
function nightSummary() {
  const {dead, msg} = nightPreview();
  return `<h4>Diễn biến trong đêm (bí mật)</h4><div class="card">${peek ? nightEvents() : '<p class="mut">Bật biểu tượng con mắt để xem.</p>'}</div>
    <div class="pickhead"><h4>Người chết dự kiến</h4><b>${dead.length}</b></div>
    <div class="result ${dead.length ? 'lost' : ''}">${dead.length ? `<h2>${dead.map(nm).join(', ')}</h2><p>sẽ bị loại.</p>` : '<h2>Đêm bình yên</h2><p>Không ai chết đêm nay.</p>'}${msg ? `<p>${esc(msg)}</p>` : ''}</div>
    ${btn('open', svg(I.plus) + ' Thêm người chết thủ công', 'ghost wide', 'board')}
    <p class="mut">App tính theo luật của từng vai. Kết quả chỉ áp dụng sau khi bạn xác nhận.</p>`;
}

Object.assign(ACT, {
  hfilter(k) { hfilter = k; },
  hclear(id) {
    T.list.forEach(t => { if (!id || t.id === String(id)) t.games = []; });
    S.gameId = S.phase === 'end' ? null : S.gameId; tsave();
  },
  // xử lý vai cuối rồi dừng ở màn tổng hợp, chưa áp dụng người chết
  review() { if (S.steps[S.step]) applyStep(S.steps[S.step]); S.step++; },
  dawn() { ACT.next(); if (S.phase === 'announce' && S.after === 'day') ACT.cont(); },
  ptoggle() { S.act.pon = !S.act.pon; if (!S.act.pon) S.act.poison = null; },
});
const passStep = ACT.pass;
ACT.pass = () => {
  const r = S.steps[S.step];
  if (r === 'phuthuy') { S.act.heal = S.act.poison = null; S.act.pon = false; }
  if (S.step < S.steps.length - 1) return passStep();
  delete S.act.sel[r]; if (r === 'soi') { S.act.heal = null; S.act.shift = null; }
  ACT.review();
};
const startPlay = ACT.begin;
ACT.begin = () => {
  startPlay();
  const d = new Date(), two = n => String(n).padStart(2, '0');
  S.started = d.getTime(); S.name = `Ván ${two(d.getHours())}:${two(d.getMinutes())} ${two(d.getDate())}-${two(d.getMonth() + 1)}`;
};
render();
