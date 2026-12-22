'use strict';
/* Đánh giá bộ bài và gợi ý vai thay thế. "c" là số lượng từng vai, "n" là số người. */
const KINDS = {
  'thông tin': ['tientri','tapsu','haoquang','huyenbi','thamtu','ngoaicam','cao','beholder','demso','matngu'],
  'che chở': ['baove','thaytu','gialang','benh','cungcoi','tuongquan','ngoc','matung'],
  'sát thương': ['phuthuy','thosan','nuthosan','phathien','boom','danhbom','hiepsi'],
  'bỏ phiếu': ['thitruong','phaplang','ngoclang','thophiphap','phuthuygia','phahoai','xacuop','qua','thamphan']
};
const kindOf = r => Object.keys(KINDS).find(k => KINDS[k].includes(r)) || (PACK.includes(r) ? 'sói' : TEAM[ROLES[r].t]);
const val = r => ROLES[r].v || 0;
const score = (c, n) => Object.entries(c).reduce((s, [r, k]) => s + (r === 'dan' ? 0 : k * val(r)), 0) + (n - total(c)) * val('dan');
const wolvesIn = c => PACK.reduce((s, r) => s + c[r], 0);
const sign = x => (x > 0 ? '+' : '') + x;

function verdict(c, n) {
  const b = score(c, n), w = wolvesIn(c), ideal = wolfCount(n);
  if (w < 1 || w * 2 >= n || n - total(c) < 0) return ['bad', '⛔ Chưa chơi được'];
  if (b <= -8 || w >= ideal + 2) return ['bad', '🐺 Lệch hẳn về Sói'];
  if (b >= 8 || w <= ideal - 2) return ['bad', '🌻 Lệch hẳn về Dân'];
  if (b < -3 || w > ideal) return ['warn', '🐺 Hơi nghiêng về Sói'];
  if (b > 3 || w < ideal) return ['warn', '🌻 Hơi nghiêng về Dân'];
  return ['ok', '⚖️ Khá cân bằng'];
}

/* danh sách cảnh báo: {lv:'bad'|'warn'|'info', text, fix:[nhãn, thay đổi]} */
function assess(c, n) {
  const out = [], add = (lv, text, fix) => out.push({lv, text, fix});
  const w = wolvesIn(c), ideal = wolfCount(n), villagers = n - total(c), b = score(c, n);
  const anyWolf = PACK.find(r => r !== 'soi' && c[r]);
  if (villagers < 0) add('bad', `Đang thừa ${-villagers} vai so với số người. Hãy bớt vai.`);
  if (!w) add('bad', 'Chưa có Sói.', ['Thêm 1 Ma Sói', 'soi:1']);
  else if (w * 2 >= n) add('bad', 'Sói chiếm từ một nửa trở lên: Sói thắng ngay.', c.soi ? ['Bớt 1 Ma Sói', 'soi:-1'] : null);
  else if (w > ideal) add(w >= ideal + 2 ? 'bad' : 'warn', `Nhiều Sói quá: ${w} Sói cho ${n} người, nên khoảng ${ideal}.`, c.soi ? ['Bớt 1 Ma Sói', 'soi:-1'] : [`Bỏ ${ROLES[anyWolf].n}`, anyWolf + ':-1']);
  if (w && w < ideal) add(w <= ideal - 2 ? 'bad' : 'warn', `Ít Sói: ${w} Sói cho ${n} người, nên khoảng ${ideal}.`, ['Thêm 1 Ma Sói', 'soi:1']);
  [['tapsu','Tiên Tri Tập Sự'],['beholder','Người Chứng Kiến'],['phuthuysoi','Pháp Sư Sói'],['soijacole','Sói Đánh Hơi']].forEach(([r, name]) => {
    if (c[r] && !c.tientri) add('bad', `${name} cần có Tiên Tri.`, ['Thêm Tiên Tri', 'tientri:1']);
  });
  [['sinhdoi',2,'Hội Kín'],['chiem',2,'Hai Chị Em'],['anhem',3,'Ba Anh Em']].forEach(([r, k, name]) => {
    if (c[r] && c[r] < k) add('bad', `${name} cần đủ ${k} người.`, [`Cho đủ ${k}`, `${r}:${k - c[r]}`]);
  });
  if (!['tientri','huyenbi','haoquang','thamtu','ngoaicam','cao'].some(r => c[r])) add('warn', 'Phe Dân không có vai lấy thông tin, khó tìm ra Sói.', ['Thêm Tiên Tri', 'tientri:1']);
  if (n >= 9 && !['baove','thaytu','phuthuy'].some(r => c[r])) add('warn', 'Không có vai cứu người, ván sẽ kết thúc nhanh.', ['Thêm Bảo Vệ', 'baove:1']);
  if (c.bisoi && !c.tientri) add('info', 'Người Hóa Sói gần như vô nghĩa khi không có Tiên Tri.');
  if (c.cupid && n < 7) add('warn', 'Nhóm dưới 7 người: Cupid làm ván kết thúc rất nhanh.', ['Bỏ Cupid', 'cupid:-1']);
  if (c.chandoi || c.thienthan) add('info', 'Kẻ Chán Đời hoặc Thiên Thần có thể làm ván kết thúc ngay khi bị loại.');
  const third = Object.keys(c).filter(r => c[r] && ROLES[r].t === 'b').length;
  if (third > Math.max(1, Math.floor(n / 10))) add('warn', `${third} vai phe thứ ba là nhiều, dễ rối.`);
  const manual = Object.keys(c).filter(r => c[r] && !ROLES[r].auto).length;
  if (manual) add('info', `${manual} vai bạn phải tự xử lý (✋).`);
  if (c.gialang && S.elderRule && ['phuthuy','thosan'].some(r => c[r])) add('info', 'Có Già Làng cùng Phù Thủy hoặc Thợ Săn: lỡ tay hại Già Làng là phe Dân mất chức năng.');
  if (n >= 8 && villagers === 0) add('warn', 'Không còn Dân thường: Sói khó giả vai, người mới dễ rối.');
  if (w === ideal && villagers >= 0 && Math.abs(b) > 3) {
    const opts = balanceMoves(c, n);
    if (opts.length) add('warn', `Điểm cân bằng ${sign(b)}, đang nghiêng về ${b < 0 ? 'Sói' : 'Dân'}.`, [opts[0].label, opts[0].ops]);
  }
  return out;
}

const COMMON = ['soi','soicon','tientri','baove','phuthuy','thosan','cupid','nguyen','benh','chandoi','say','gialang','tuongquan','cungcoi','thitruong','bisoi','nguyen','thophiphap','phuthuygia','thaytu','nuthosan','haoquang'];
/* thêm hoặc bớt một vai để kéo điểm về gần 0 */
function balanceMoves(c, n) {
  const b = score(c, n), list = [];
  if (n - total(c) > 0) COMMON.filter(r => !c[r]).forEach(r => list.push({ops:`${r}:1`, label:`Thêm ${ROLES[r].n}`, b:b + val(r) - val('dan')}));
  COMMON.filter(r => c[r] && r !== 'tientri').forEach(r => list.push({ops:`${r}:-1`, label:`Bỏ ${ROLES[r].n}`, b:b - val(r) + val('dan')}));
  return list.filter(x => Math.abs(x.b) < Math.abs(b)).sort((x, y) => Math.abs(x.b) - Math.abs(y.b));
}

/* vai thay cho "r": hợp số người, ưu tiên cân bằng, rồi cùng nhóm chức năng và vai thường dùng */
function swaps(c, n, r) {
  const b = score(c, n), wolf = PACK.includes(r), kind = kindOf(r);
  const after = to => { const x = {...c}; x[r]--; if (to !== 'dan') x[to]++; return x; };
  // Sói đổi lấy Sói để giữ nguyên số Sói; vai khác không đổi thành Sói
  const pool = Object.keys(ROLES).filter(x => x !== r && x !== 'dan' && (x === 'soi' || !c[x]) && ROLES[x].auto && ROLES[x].v !== null &&
    PACK.includes(x) === wolf && n >= (MIN_PLAYERS[x] || 0) && !['sinhdoi','ma','ongia'].includes(x) &&
    (c.tientri && r !== 'tientri' || !['tapsu','beholder','phuthuysoi'].includes(x)));
  if (!wolf) pool.push('dan');
  const list = pool.map(to => ({to, b:b - val(r) + val(to), same:kindOf(to) === kind, verdict:verdict(after(to), n)}));
  const rank = x => Math.max(Math.abs(x.b), 3) * 100 + (COMMON.includes(x.to) || x.to === 'dan' ? 0 : 20) + (x.same ? 0 : 10) + Math.abs(val(x.to) - val(r));
  return list.sort((x, y) => rank(x) - rank(y)).slice(0, 6);
}
