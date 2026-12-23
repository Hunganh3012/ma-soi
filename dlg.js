/* Hộp thoại, danh sách chọn và hiệu ứng chạm dùng chung cho iOS và Android (không dùng popup của máy) */
const Dlg = (() => {
  let open = null;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  function show({title, text = '', ok = 'Đồng ý', cancel = 'Hủy', danger = false, input, options, value}) {
    if (open) open.close(null);
    return new Promise(done => {
      const wrap = el('div', 'dlg-wrap' + (options ? ' list' : '')), box = el('div', 'dlg'), back = document.activeElement;
      box.setAttribute('role', danger ? 'alertdialog' : 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title);
      box.append(el('h2', '', title));
      if (text) box.append(el('p', '', text));
      let field;
      const close = result => {
        if (open?.wrap !== wrap) return;
        open = null; wrap.classList.add('out'); setTimeout(() => wrap.remove(), 160);
        back?.focus?.({preventScroll: true}); done(result);
      };
      const button = (label, cls, result) => { const b = el('button', cls, label); b.type = 'button'; b.onclick = () => close(result()); return b; };
      if (input !== undefined) {
        field = el('input', 'wide'); field.value = input; field.autocomplete = 'off';
        field.onkeydown = e => { if (e.key === 'Enter') close(field.value.trim() || null); };
        box.append(field);
      }
      if (options) {
        const list = el('div', 'dlg-list');
        const items = options.map(([v, label]) => { const b = button(label, v === value ? 'on' : '', () => v); list.append(b); return b; });
        if (items.length > 12) {
          const find = el('input', 'wide'); find.placeholder = 'Tìm…';
          const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
          find.oninput = () => items.forEach(b => b.hidden = !plain(b.textContent).includes(plain(find.value)));
          box.append(find);
        }
        box.append(list);
      }
      const row = el('div', 'dlg-row');
      if (cancel) row.append(button(cancel, 'cancel', () => null));
      if (!options) row.append(button(ok, danger ? 'ok danger' : 'ok', () => field ? field.value.trim() || null : true));
      box.append(row); wrap.append(box); document.body.append(wrap);
      wrap.addEventListener('click', e => { if (e.target === wrap) close(null); });
      open = {wrap, close};
      (field || box.querySelector('.cancel, .ok'))?.focus({preventScroll: true});
      field?.select();
    });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') open?.close(null); });
  return {show, isOpen: () => !!open, cancel: () => open?.close(null)};
})();
const notify = (text, title = 'Thông báo') => Dlg.show({title, text, ok: 'Đã hiểu', cancel: ''});
const ask = (title, text, ok, danger = true) => Dlg.show({title, text, ok, danger});

/* các thao tác cần hỏi lại trước khi chạy; trả null là hủy */
const GUARD = {
  tdel: id => { const t = T.list.find(x => x.id === String(id)); return t ? ask(`Xóa ${t.name}?`, 'Ván đang dở và lịch sử của bàn này sẽ mất.', 'Xóa bàn') : null; },
  gkill: i => ask(`Giết ${P(i).name}?`, 'Người này sẽ bị loại khỏi ván.', 'Giết'),
  force: () => ask('Kết thúc ván?', 'Ván sẽ kết thúc với phe thắng bạn vừa chọn.', 'Kết thúc'),
  quit: () => ask('Bỏ ván hiện tại?', 'Quay lại chọn người chơi.', 'Bỏ ván'),
  hclear: () => ask('Xóa lịch sử ván đấu?', 'Không lấy lại được.', 'Xóa'),
  clearn: () => ask('Xóa hết người chơi?', 'Danh sách người chơi sẽ trống.', 'Xóa hết'),
  pdel: () => ask('Xóa bộ vai đã lưu?', 'Không lấy lại được.', 'Xóa'),
  psave: () => Dlg.show({title: 'Lưu bộ vai', text: 'Đặt tên cho bộ vai này:', input: `${S.names.length} người`, ok: 'Lưu'}),
};

/* ô chọn: thay danh sách xổ xuống của máy bằng bảng chọn của app */
function skinSelects(root) {
  root.querySelectorAll('select:not([data-skin])').forEach(sel => {
    sel.dataset.skin = '1'; sel.hidden = true;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'select' + (sel.className ? ' ' + sel.className : '');
    b.textContent = sel.options[sel.selectedIndex]?.textContent || 'Chọn';
    b.onclick = async () => {
      const v = await Dlg.show({title: 'Chọn vai', options: [...sel.options].map(o => [o.value, o.textContent]), value: sel.value});
      if (v === null || v === sel.value) return;
      sel.value = v; sel.dispatchEvent(new Event('change', {bubbles: true}));
    };
    sel.after(b);
  });
}
new MutationObserver(() => skinSelects(document.getElementById('app'))).observe(document.getElementById('app'), {childList: true, subtree: true});

/* hiệu ứng lan tỏa khi chạm nút: vẽ ở lớp riêng nên không mất khi màn hình vẽ lại */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button, summary, label.photo, label.opt');
  if (!b || b.disabled || b.classList.contains('sheet-bg') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = b.getBoundingClientRect(), box = document.createElement('span'), dot = document.createElement('i');
  box.className = 'ripple';
  Object.assign(box.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: getComputedStyle(b).borderRadius});
  const size = Math.hypot(r.width, r.height) * 2;
  Object.assign(dot.style, {width: size + 'px', height: size + 'px', left: e.clientX - r.left - size / 2 + 'px', top: e.clientY - r.top - size / 2 + 'px'});
  box.append(dot); document.body.append(box); setTimeout(() => box.remove(), 500);
}, {passive: true});
// rung nhẹ (Android; iPhone không cho web rung)
document.addEventListener('click', e => { if (e.target.closest('button:not(:disabled)')) navigator.vibrate?.(8); });
// iOS chỉ hiện trạng thái :active khi có lắng nghe chạm
document.addEventListener('touchstart', () => {}, {passive: true});

/* nút Back của Android: đóng hộp thoại, bảng chọn hoặc màn đang mở trước khi thoát app */
let armed = false;
const arm = () => { if (!armed) { history.pushState({masoi: 1}, ''); armed = true; } };
document.addEventListener('click', arm, true);
addEventListener('popstate', () => {
  armed = false;
  if (Dlg.isOpen()) { Dlg.cancel(); return arm(); }
  const b = document.querySelector('#app .sheet-bg, #app [data-a=close], #app [data-a=wback], #app [data-a=back]');
  if (b) { b.click(); return arm(); }
  history.back();
});
