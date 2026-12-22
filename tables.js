'use strict';
/* Nhiều bàn chơi: mỗi bàn giữ một ván riêng và các bước quay lại riêng */
const TKEY = 'masoi-tables', MAXT = 10;
let T;
try { T = JSON.parse(localStorage.getItem(TKEY)); } catch (e) {}
if (!T || !T.list?.length) T = {cur:'b1', list:[{id:'b1', name:'Bàn 1'}]};
const tsave = () => { try { localStorage.setItem(TKEY, JSON.stringify(T)); } catch (e) { alert('Bộ nhớ đầy, hãy xóa bớt bàn hoặc nhóm cũ.'); } };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const day = x => new Date(x).toLocaleString('vi-VN', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'});
const curTable = () => T.list.find(t => t.id === T.cur) || T.list[0];
/* cất bàn đang mở; chỉ giữ 10 bước quay lại để đỡ tốn bộ nhớ */
const park = () => { curTable().data = {S, hist:hist.slice(-10)}; };
/* ván kết thúc thì ghi vào lịch sử của bàn; quay lại hoặc chơi tiếp thì gỡ ra */
function syncHistory() {
  if (!S.gameId) return;
  const tb = curTable(), games = tb.games || (tb.games = []), i = games.findIndex(x => x.id === S.gameId);
  if (S.phase === 'end') {
    const rec = {id:S.gameId, at:i < 0 ? Date.now() : games[i].at, winner:S.winner, nights:S.night, name:S.name,
      mins:i >= 0 ? games[i].mins : S.started ? Math.round((Date.now() - S.started) / 60000) : undefined,
      players:S.players.map(p => [p.name, p.role, p.alive])};
    if (i < 0) games.unshift(rec); else games[i] = rec;
    games.length = Math.min(games.length, 30);
  } else if (i >= 0) games.splice(i, 1);
  else return;
  tsave();
}
const tableDetail = () => historyView(viewing);
function openTable(t) {
  T.cur = t.id; const d = t.data || {S:{...fresh(), elderRule:S.elderRule}, hist:[]};
  S = d.S; hist = d.hist; delete t.data;
  peek = false; overlay = null; stopTimer(); tsave();
}
const PHASE = {players:'Đang nhập người', deck:'Đang chọn vai', reveal:'Đang chia bài', assign:'Đang điền vai', end:'Đã kết thúc'};
function tablesPanel() {
  return `<div class="card"><h2>🪑 Bàn chơi (${T.list.length})</h2>
  ${T.list.map(t => {
    const s = t.id === T.cur ? S : t.data?.S || fresh();
    return `<div class="note"><span><b>${esc(t.name)}</b>${t.id === T.cur ? ' <span class="ok">đang mở</span>' : ''}<br>
      <span class="mut">${s.names.length} người · ${PHASE[s.phase] || 'Đang chơi, đêm ' + s.night} · ${t.games?.length || 0} ván</span></span>
      ${btn('topen', 'Vào', '', t.id, t.id === T.cur)}${btn('tview', '📜', 'ghost', t.id)}${btn('tdel', '🗑', 'ghost', t.id)}</div>`;
  }).join('')}
  <div class="row"><input id="tname" class="grow" placeholder="Tên bàn mới (bỏ trống cũng được)" autocomplete="off" maxlength="30">${btn('tnew', '➕ Tạo bàn', '', '', T.list.length >= MAXT)}</div></div>`;
}
/* xin trình duyệt đừng tự xóa dữ liệu khi máy gần đầy */
navigator.storage?.persist?.().catch(() => {});
