'use strict';
/* Trang chủ và luồng tạo ván 3 bước */
const svg = d => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  back:'M15 5l-7 7 7 7', next:'M9 5l7 7-7 7', undo:'M9 7L4 12l5 5M4 12h10a6 6 0 010 12', up:'M12 19V5M6 11l6-6 6 6', down:'M12 5v14M6 13l6 6 6-6',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', sort:'M8 4v16M4 16l4 4 4-4M16 20V4M12 8l4-4 4 4',
  mix:'M3 6h4l10 12h4M3 18h4l3-4M14 9l3-3h4M18 3l3 3-3 3M18 15l3 3-3 3', copy:'M9 9h11v11H9zM5 15H4V4h11v1',
  paste:'M9 4h6v3H9zM9 5H5v16h14v-5M12 12h9M18 9l3 3-3 3', plus:'M12 5v14M5 12h14',
  book:'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', table:'M3 9h18M5 9l-2 11M19 9l2 11M8 9V4h8v5',
  clock:'M3 12a9 9 0 109-9 9 9 0 00-7 3M5 2v4h4M12 7v5l3 2', star:'M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4',
  save:'M4 7c0-4 16-4 16 0s-16 4-16 0zM4 7v10c0 4 16 4 16 0V7M4 12c0 4 16 4 16 0', home:'M3 11l9-8 9 8M6 9v11h12V9',
};
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { alert('Bộ nhớ đầy, không lưu được.'); return false; } };
let ptab = 'paste', seat = null, from = null, amode = 'hand';

const STEPS = ['Người chơi', 'Bộ vai trò', 'Xác nhận'];
const stepOf = () => ({players:1, deck:2, assign:3, reveal:3})[S.phase];
function wizHead(n) {
  return `<header class="top">${btn('wback', svg(I.back), 'icon', '')}<div class="grow"><h1>Ván mới</h1><small>Bước ${n}/3 · ${STEPS[n - 1]}</small></div>
    ${hist.length ? btn('undo', svg(I.undo) + '<span class="sr">Quay lại thao tác</span>', 'icon') : ''}</header>
    <ol class="steps">${STEPS.map((t, i) => `<li class="${i + 1 < n ? 'done' : i + 1 === n ? 'on' : ''}"><i>${i + 1 < n ? '✓' : i + 1}</i>${t}</li>`).join('')}</ol>`;
}

const wolfN = c => PACK.reduce((s, k) => s + (c[k] || 0), 0);
const tool2 = (a, v, ico, title, sub) => btn(a, `<i class="tile">${svg(ico)}</i><span class="grow"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${svg(I.next)}`, 'item', v);
function home() {
  const last = read('masoi-last'), presets = read('masoi-presets') || [], done = T.list.reduce((s, t) => s + (t.games?.length || 0), 0);
  const playing = !['players', 'deck', 'assign', 'end'].includes(S.phase), draft = !playing && S.phase !== 'end' && S.names.length;
  return `<div class="hero"><img src="icon-192.png" alt=""><div><h1>Quản Trò Ma Sói</h1><p>Làm chủ màn đêm, dẫn dắt ván chơi.</p></div></div>
    ${playing || draft ? `<div class="menu">${tool2('resume', '', I.table, playing ? 'Tiếp tục ván đang chơi' : 'Tiếp tục thiết lập dở', `${esc(curTable().name)} · ${S.names.length} người · ${playing ? 'đêm ' + S.night : 'bước ' + stepOf() + '/3'}`)}</div>` : ''}
    ${btn('newgame', svg(I.plus) + ' Tạo ván mới', 'main big-btn')}
    ${last ? `<h4>Bắt đầu nhanh</h4><div class="menu">${tool2('uselast', '', I.undo, 'Dùng cấu hình ván trước', `${last.names.length} người · ${wolfN(last.counts)} Sói · giữ tên và bộ vai`)}</div>` : ''}
    <h4>Công cụ</h4><div class="menu">
      ${tool2('open', 'rules', I.book, 'Thư viện vai trò', `${Object.keys(ROLES).length} vai, luật và lá bài`)}
      ${tool2('open', 'tables', I.table, 'Bàn chơi', `${T.list.length} bàn · đang ở ${esc(curTable().name)}`)}
      ${tool2('open', 'allhistory', I.clock, 'Lịch sử ván đấu', done ? `${done} ván đã hoàn thành` : 'Chưa có ván nào')}
      ${tool2('open', 'presets', I.star, 'Cấu hình đã lưu', presets.length ? `${presets.length} bộ vai` : 'Chưa có bộ nào')}
      ${tool2('open', 'backup', I.save, 'Sao lưu & khôi phục', '')}
    </div>`;
}

OVER.home = home;
OVER.allhistory = () => `${btn('close', '← Quay lại', 'ghost')}<h1>Lịch sử ván đấu</h1>
  <div class="menu">${T.list.map(t => tool2('tview', t.id, I.clock, esc(t.name), `${t.games?.length || 0} ván`)).join('')}</div>`;
OVER.presets = () => {
  const list = read('masoi-presets') || [];
  return `${btn('close', '← Quay lại', 'ghost')}<h1>Cấu hình đã lưu</h1>
    ${list.map((p, i) => `<div class="card"><b>${esc(p.name)}</b><p class="mut">${Object.entries(p.counts).filter(([k, v]) => v && ROLES[k]).map(([k, v]) => `${ROLES[k].n} ×${v}`).join(', ')}</p>
      <div class="row">${btn('puse', 'Dùng', 'grow', i)}${btn('pdel', svg(I.trash), 'icon danger', i)}</div></div>`).join('')
      || '<p class="mut">Ở bước 2 (Bộ vai trò), bấm “Lưu bộ vai này” để dùng lại lần sau.</p>'}`;
};
OVER.backup = () => `${btn('close', '← Quay lại', 'ghost')}<h1>Sao lưu &amp; khôi phục</h1>
  <div class="card"><p>Tải về một file chứa bàn chơi, lịch sử và cấu hình đã lưu. Ảnh lá bài tự chụp không nằm trong file này.</p>${btn('backup', 'Tải file sao lưu', 'main')}</div>
  <div class="card"><p>Khôi phục sẽ <b>thay toàn bộ</b> dữ liệu đang có trên máy này.</p><label class="photo">Chọn file sao lưu<input type="file" accept=".json,application/json" data-restore hidden></label></div>`;

SCREENS.players = () => {
  const n = S.names.length;
  const box = {
    paste:`<textarea id="name" rows="6" placeholder="Dán danh sách người chơi, mỗi tên một dòng.&#10;Ví dụ:&#10;Nguyễn An&#10;Minh Tuấn&#10;Hoàng Nam" autocomplete="off"></textarea>
      <div class="row"><button class="soft" data-x="paste">${svg(I.paste)} Dán từ bộ nhớ tạm</button>${btn('add', 'Thêm vào danh sách', 'soft')}</div><p class="mut">Dòng trống sẽ tự bỏ qua.</p>`,
    count:`<div class="row"><input id="count" class="grow" type="number" inputmode="numeric" min="1" max="45" placeholder="Số người, ví dụ 10">${btn('fillcount', 'Tạo chỗ ngồi', 'soft')}</div><p class="mut">Tạo nhanh “Người 1, Người 2…” cho đủ số.</p>`,
    manual:`<div class="row"><input id="name" class="grow" placeholder="Tên người chơi" autocomplete="off" maxlength="24">${btn('add', 'Thêm', 'soft')}</div>`,
  }[ptab];
  return `${wizHead(1)}
    <div class="seg">${[['paste', I.paste, 'Dán tên'], ['count', I.sort, 'Số lượng'], ['manual', I.plus, 'Thủ công']].map(([k, ico, t]) => btn('ptab', svg(ico) + t, ptab === k ? 'on' : '', k)).join('')}</div>
    ${box}
    <div class="seats"><h4>Chỗ ngồi <em>${n} người</em></h4>
      <button class="icon" data-x="copy" ${n ? '' : 'disabled'} aria-label="Sao chép danh sách">${svg(I.copy)}</button>
      ${btn('sortn', svg(I.sort), 'icon', '', n < 2)}${btn('mixn', svg(I.mix), 'icon', '', n < 2)}${btn('clearn', svg(I.trash), 'icon', '', !n)}</div>
    ${S.names.map((x, i) => `<div class="seat"><i>${i + 1}</i><span class="grow">${esc(x)}</span>${btn('up', svg(I.up), 'icon', i, !i)}${btn('down', svg(I.down), 'icon', i, i === n - 1)}${btn('del', svg(I.trash), 'icon danger', i)}</div>`).join('')
      || '<p class="mut">Chưa có ai. Cần ít nhất 4 người, không tính quản trò.</p>'}
    ${n ? '<p class="mut">Xếp đúng thứ tự chỗ ngồi vì nhiều vai tính người ngồi cạnh.</p>' : ''}
    <div class="dock">${btn('toDeck', n < 4 ? 'Cần ít nhất 4 người' : `Tiếp tục · ${n} người →`, 'main', '', n < 4)}</div>`;
};

SCREENS.assign = () => {
  const need = {}; deck().forEach(r => need[r] = (need[r] || 0) + 1);
  const left = {...need}; S.players.forEach(p => { if (p.role) left[p.role]--; });
  const missing = S.players.filter(p => !p.role).length, done = !missing && Object.values(left).every(x => !x);
  const p = seat === null ? null : S.players[seat], hand = amode === 'hand';
  return `${wizHead(3)}
    <h4>Phân vai</h4><div class="seg two">${btn('amode', '✋ Thủ công', hand ? 'on' : '', 'hand')}${btn('amode', '🎲 Ngẫu nhiên', hand ? '' : 'on', 'rand')}</div>
    <div class="chips">${Object.entries(need).map(([r, x]) => `<span class="rchip"><span class="mini-card">${cardArt(r)}</span>${ROLES[r].n} <b>${hand && !left[r] ? '✓' : '×' + x}</b></span>`).join('')}</div>
    ${hand ? `${done ? '<p class="ok">Đã phân đủ vai ✓</p>' : `<div class="warnbox">⚠️ ${missing ? `Còn ${missing} người chưa có vai. Chạm vào từng ghế để chọn lá bài người đó nhận được.` : 'Số vai chưa khớp với bộ đã chọn.'}</div>`}
      ${missing ? btn('fill', 'Người còn trống là Dân Làng', 'soft wide') : ''}
      ${S.players.map((q, i) => btn('seat', `<i>${i + 1}</i><span class="grow">${esc(q.name)}</span>${q.role ? `<em>${ROLES[q.role].n}</em><span class="mini-card">${cardArt(q.role)}</span>` : '<em>Chọn vai</em><span class="plus">+</span>'}`, 'seat', i)).join('')}
      <div class="dock">${btn('begin', done ? '🌙 Bắt đầu đêm 1' : '🌙 Chưa phân vai xong', 'main', '', !done)}</div>`
    : `<div class="info">Không có bài thật? App chia vai ngẫu nhiên, rồi chuyền máy để từng người xem vai của mình.</div>
      <div class="dock">${btn('random', '🎲 Chia ngẫu nhiên và chuyền máy', 'main')}</div>`}
    ${p && hand ? `${btn('seat', '<span class="sr">Đóng</span>', 'sheet-bg', seat)}<div class="sheet" role="dialog">
      <div class="row"><h2 class="grow">Ghế ${seat + 1} · ${esc(p.name)}</h2>${btn('seat', '✕', 'icon', seat)}</div>
      <p class="mut">Chọn lá bài người này nhận được. Chọn xong sẽ tự chuyển sang ghế kế tiếp chưa có vai.</p>
      <div class="picker">${Object.keys(need).map(r => btn('give', `${medal(r)}${ROLES[r].n}<small>${left[r] > 0 ? 'còn ' + left[r] : 'hết'}</small>`, p.role === r ? 'on' : '', r, left[r] <= 0 && p.role !== r)).join('')}</div>
      ${p.role ? btn('give', 'Bỏ vai', 'ghost wide', '') : ''}${btn('seat', 'Xong', 'soft wide', seat)}</div>` : ''}`;
};

const reset = keep => { S = {...fresh(), elderRule:S.elderRule, ...keep}; peek = false; shown = false; seat = null; stopTimer(); };
Object.assign(ACT, {
  home() { overlay = 'home'; from = null; },
  resume() { overlay = null; },
  newgame() {
    // đang chơi dở thì mở bàn mới, không xóa ván cũ
    if (!['players', 'deck', 'assign', 'end'].includes(S.phase)) {
      if (T.list.length >= MAXT) return alert('Đã đủ 10 bàn. Hãy xóa bớt một bàn.');
      ACT.tnew();
    } else reset();
    overlay = null; ptab = 'paste';
  },
  uselast() {
    const l = read('masoi-last'); if (!l) return;
    if (!['players', 'deck', 'assign', 'end'].includes(S.phase)) { if (T.list.length >= MAXT) return alert('Đã đủ 10 bàn. Hãy xóa bớt một bàn.'); ACT.tnew(); }
    reset({names:[...l.names], counts:{...zero(), ...l.counts}, elderRule:l.elderRule, phase:'deck'}); overlay = null; q = team = '';
  },
  wback() {
    seat = null;
    if (S.phase === 'players') overlay = 'home';
    else S.phase = S.phase === 'deck' ? 'players' : 'deck';
  },
  ptab(k) { ptab = k; }, amode(k) { amode = k; seat = null; },
  down(i) { [S.names[i], S.names[i + 1]] = [S.names[i + 1], S.names[i]]; },
  sortn() { S.names.sort((a, b) => a.localeCompare(b, 'vi')); },
  mixn() { S.names = shuffle([...S.names]); },
  clearn() { if (confirm('Xóa hết người chơi trong danh sách?')) { S.names = []; S.counts = null; } },
  fillcount() {
    const n = Math.min(45, Math.floor(+document.getElementById('count').value));
    if (!(n > 0)) return alert('Nhập số người, ví dụ 10.');
    let k = 1; while (S.names.length < n) { const x = 'Người ' + k++; if (!S.names.includes(x)) S.names.push(x); }
    S.names.length = n; S.counts = null;
  },
  toConfirm() {
    // giữ lại vai đã gán nếu người đó vẫn còn và bộ vai còn chỗ
    const room = {}; deck().forEach(r => room[r] = (room[r] || 0) + 1);
    const old = Object.fromEntries(S.players.map(p => [p.name, p.role]));
    S.players = S.names.map(n => { const r = old[n]; return newPlayer(n, r && room[r]-- > 0 ? r : ''); });
    S.phase = 'assign'; seat = null;
  },
  seat(i) { seat = seat === i ? null : i; },
  give(r) { if (seat !== null) S.players[seat].role = r; const next = S.players.findIndex(p => !p.role); seat = r && next >= 0 ? next : null; },
  psave() {
    const name = prompt('Đặt tên cho bộ vai này:', `${S.names.length} người`); if (!name) return;
    const list = read('masoi-presets') || []; list.unshift({name:name.slice(0, 40), counts:S.counts, elderRule:S.elderRule});
    write('masoi-presets', list.slice(0, 20));
  },
  puse(i) {
    const p = (read('masoi-presets') || [])[i]; if (!p) return;
    if (!['players', 'deck', 'assign', 'end'].includes(S.phase)) return alert('Bàn này đang chơi dở. Hãy tạo ván mới trước.');
    S.counts = {...zero(), ...p.counts}; S.elderRule = p.elderRule;
    S.phase = S.names.length >= 4 ? 'deck' : 'players'; overlay = null; q = team = '';
  },
  pdel(i) { const list = read('masoi-presets') || []; if (confirm('Xóa bộ vai đã lưu này?')) { list.splice(i, 1); write('masoi-presets', list); } },
  backup() {
    const data = {app:'masoi', v:1, items:{}};
    for (const k of [KEY, TKEY, 'masoi-presets', 'masoi-last']) { const v = localStorage.getItem(k); if (v) data.items[k] = v; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], {type:'application/json'}));
    a.download = 'masoi-sao-luu.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
});

/* mở thư viện, bàn chơi… từ trang chủ thì đóng lại về trang chủ */
const openScreen = ACT.open, viewHistory = ACT.tview;
ACT.open = k => { from = overlay; openScreen(k); };
ACT.tview = id => { from = overlay; viewHistory(id); };
ACT.close = () => { overlay = from; from = overlay && overlay !== 'home' ? 'home' : null; q = team = ''; };
const enterTable = ACT.topen;
ACT.topen = id => { enterTable(id); overlay = null; };

const begin = ACT.begin;
ACT.begin = () => { write('masoi-last', {names:S.names, counts:S.counts, elderRule:S.elderRule}); begin(); };

app.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !['name', 'count'].includes(e.target.id) || e.target.tagName === 'TEXTAREA') return;
  app.querySelector(e.target.id === 'count' ? '[data-a=fillcount]' : '[data-a=add]').click();
  document.getElementById(e.target.id)?.focus();
});
app.addEventListener('change', async e => {
  const f = e.target.dataset.restore !== undefined && e.target.files[0];
  if (!f) return;
  try {
    const data = JSON.parse(await f.text()), keys = [KEY, TKEY, 'masoi-presets', 'masoi-last'];
    if (data.app !== 'masoi' || !data.items?.[KEY]) throw 0;
    keys.forEach(k => data.items[k] && JSON.parse(data.items[k]));
    if (!confirm('Thay toàn bộ dữ liệu trên máy này bằng file sao lưu?')) return;
    keys.forEach(k => data.items[k] ? localStorage.setItem(k, data.items[k]) : localStorage.removeItem(k));
    location.reload();
  } catch (err) { alert('File này không đúng định dạng sao lưu.'); }
});

overlay = 'home';
render();
