'use strict';
/* Mỗi dòng: id | tên Việt | tên Anh | biểu tượng | phe | điểm cân bằng | chức năng | ghi chú cho quản trò (có thể trống) | A = app tự xử lý, M = quản trò xử lý
   Phe: d = Dân, s = Sói, b = phe thứ ba, x = có thể đổi phe */
const RAW = `
dan|Dân Làng|Villager|🧑‍🌾|d|1|Không có chức năng. Suy luận và bỏ phiếu để tìm ra Sói.||A
tientri|Tiên Tri|Seer|🔮|d|7|Mỗi đêm soi một người để biết người đó có phải Sói không.|Người Hóa Sói hiện là Sói. Người Sói Giả Dân và Kẻ Phản Bội hiện là Dân.|A
tapsu|Tiên Tri Tập Sự|Apprentice Seer|📘|d|4|Khi Tiên Tri chết, bạn trở thành Tiên Tri và bắt đầu soi mỗi đêm.||A
haoquang|Tiên Tri Hào Quang|Aura Seer|✨|d|3|Mỗi đêm soi một người để biết người đó có chức năng đặc biệt không (không phải Dân thường, không phải Sói thường).||A
huyenbi|Tiên Tri Huyền Bí|Mystic Seer|👁️|d|9|Mỗi đêm chọn một người và biết chính xác vai của người đó.||A
thamtu|Thám Tử|P.I.|🕵️|d|3|Một lần trong ván, chọn một người: biết trong người đó và hai người ngồi cạnh có Sói hay không.|Chỗ ngồi theo thứ tự danh sách người chơi.|A
ngoaicam|Nhà Ngoại Cảm|Mentalist|🧠|d|6|Mỗi đêm chọn hai người để biết họ có cùng phe không.||A
cao|Cáo|Fox|🦊|d|.|Mỗi đêm chọn một người: biết trong người đó và hai người cạnh bên có Sói không. Nếu không có, Cáo mất chức năng.||A
baove|Bảo Vệ|Bodyguard|🛡️|d|3|Mỗi đêm bảo vệ một người, không chọn một người hai đêm liền.||A
thaytu|Thầy Tu|Priest|✝️|d|3|Một lần trong ván, ban phước cho một người. Người đó được che chở khỏi một lần Sói cắn.||A
phuthuy|Phù Thủy|Witch|🧪|d|4|Có một bình cứu và một bình độc, mỗi bình dùng một lần.||A
thosan|Thợ Săn|Hunter|🏹|d|3|Khi chết được bắn kéo theo một người.||A
nuthosan|Nữ Thợ Săn|Huntress|🎯|d|3|Một lần trong ván, ban đêm chọn giết một người.||A
phathien|Kẻ Khám Phá|Revealer|🫵|d|4|Mỗi đêm có thể chỉ một người. Nếu là Sói, người đó chết. Nếu không, chính bạn chết.||A
tuongquan|Hoàng Tử|Prince|🤴|d|3|Không chết vì bị treo cổ: lật bài và được sống.||A
thitruong|Thị Trưởng|Mayor|🎖️|d|2|Phiếu bầu của bạn tính thành hai.||A
phaplang|Người Yêu Hòa Bình|Pacifist|🕊️|d|-1|Luôn phải bỏ phiếu cho người bị đề cử được sống.||M
ngoclang|Kẻ Ngốc Làng|Village Idiot|🙃|d|2|Luôn phải bỏ phiếu treo người bị đề cử.||M
ngoc|Thằng Ngốc|The Fool|🤪|d|.|Bị treo cổ lần đầu thì không chết, nhưng mất quyền bỏ phiếu.||A
gialang|Già Làng|The Elder|👴|d|0|Chịu được một lần Sói cắn. Nếu dân hại chết Già Làng, phe Dân mất chức năng.|Luật mất chức năng bật hoặc tắt ở màn chọn vai.|A
cungcoi|Người Cứng Cỏi|Tough Guy|💪|d|3|Bị Sói cắn thì sống thêm đến hết đêm sau mới chết.||A
benh|Người Bị Bệnh|Diseased|🤒|d|3|Nếu bị Sói cắn chết, đêm sau Sói không cắn được ai.||A
hiepsi|Hiệp Sĩ Kiếm Gỉ|Rusty Knight|⚔️|d|.|Bị Sói cắn chết thì con Sói gần nhất bên trái nhiễm trùng và chết vào đêm sau.||A
matung|Kẻ Tử Đạo|Martyr|🩸|d|3|Một lần trong ván, được chết thay người sắp bị treo cổ.|Chọn ở màn bỏ phiếu.|A
thophiphap|Pháp Sư Câm|Spellcaster|🤐|d|1|Mỗi đêm chọn một người không được nói vào ngày hôm sau.||A
phuthuygia|Bà Già Khó Tính|Old Hag|👵|d|1|Mỗi đêm chọn một người phải rời làng (không nói, không bỏ phiếu) ngày hôm sau.||A
phahoai|Kẻ Phá Rối|Troublemaker|🌀|d|-3|Một lần trong ván, khiến ngày hôm đó làng được treo cổ hai người.||A
xacuop|Xác Ướp|Mummy|⚱️|d|2|Mỗi đêm thôi miên một người. Ngày hôm sau người đó phải bỏ phiếu giống bạn.||A
sinhdoi|Hội Kín (Sinh Đôi)|Mason|🤝|d|2|Đêm đầu thức dậy nhận mặt nhau.||A
chiem|Hai Chị Em|Two Sisters|👭|d|.|Đêm đầu nhận mặt nhau, biết chắc người kia là Dân.||A
anhem|Ba Anh Em|Three Brothers|👬|d|.|Đêm đầu nhận mặt nhau, biết chắc hai người kia là Dân.||A
beholder|Người Chứng Kiến|Beholder|👀|d|2|Đêm đầu được biết ai là Tiên Tri.||A
matngu|Kẻ Mất Ngủ|Insomniac|🥱|d|3|Mỗi đêm biết hai người ngồi cạnh có thức dậy hay không.|App hiện hai người bên cạnh, bạn gật hoặc lắc đầu.|M
demso|Bá Tước|The Count|🧮|d|5|Đêm đầu biết số Sói ở mỗi nửa làng.|Nửa đầu và nửa sau của danh sách chỗ ngồi.|A
cobe|Cô Bé|Little Girl|👧|d|.|Được hé mắt nhìn trộm khi Sói thức. Bị Sói phát hiện thì dễ bị cắn.||M
gau|Người Huấn Gấu|Bear Tamer|🐻|d|.|Buổi sáng, nếu người sống ngồi cạnh bạn là Sói thì gấu gầm.||A
qua|Con Quạ|Raven|🐦‍⬛|d|.|Mỗi đêm nguyền một người: ngày hôm sau người đó bị cộng sẵn hai phiếu.||A
thamphan|Thẩm Phán Lắp Bắp|Stuttering Judge|⚖️|d|.|Một lần trong ván, ra ám hiệu để làng bỏ phiếu treo cổ thêm một lượt.|Dùng nút “Thêm lượt treo” ở màn ban ngày.|A
hau|Người Hầu Tận Tụy|Devoted Servant|🙇|d|.|Trước khi lật bài người bị treo, có thể nhận lấy vai của người đó.|Dùng “Đổi vai” trong danh sách người chơi.|M
phapsu|Ảo Thuật Gia|Magician|🎩|d|5|Mỗi đêm dùng một năng lực đêm khác nhau do quản trò chuẩn bị.||M
thienluong|Thứ Vật|The Thing|👆|d|3|Mỗi đêm chạm vào một người ngồi cạnh mình.||M
frank|Quái Vật Frankenstein|Frankenstein's Monster|🧟‍♂️|d|2|Nhận thêm năng lực của mỗi vai đặc biệt đã chết.||M
yeutinh|Yêu Tinh May Mắn|Leprechaun|🍀|d|5|Mỗi đêm có thể chuyển vết cắn của Sói sang người ngồi cạnh nạn nhân.||A
ma|Con Ma|Ghost|👻|d|2|Chết ngay đêm đầu, sau đó mỗi ngày được gợi ý cho làng một chữ cái.||A
soi|Ma Sói|Werewolf|🐺|s|-6|Mỗi đêm cùng bầy chọn một người để cắn.||A
soicon|Sói Con|Wolf Cub|🐶|s|-8|Là Sói. Nếu bạn chết, đêm sau bầy Sói được cắn hai người.||A
soitrum|Sói Đầu Đàn|Alpha Wolf|👑|s|-9|Là Sói. Một lần, sau khi có Sói bị treo cổ, biến nạn nhân bị cắn thành Sói thay vì giết.||A
soidaica|Sói Đại Ca|Big Bad Wolf|🦴|s|-9|Là Sói. Khi bạn còn sống, bầy được cắn hai người ngồi cạnh nhau.||A
soigia|Người Sói Giả Dân|Wolf Man|🥸|s|-9|Là Sói nhưng Tiên Tri soi ra Dân.||A
soimo|Sói Ngủ Mơ|Dreamwolf|😴|s|-5|Là Sói nhưng chưa dậy cùng bầy cho đến khi có một Sói chết.||M
soinanh|Sói Nanh Dài|Fang Face|🦷|s|-5|Chỉ dậy cùng bầy đêm đầu, rồi ngủ đến khi là Sói cuối cùng.||M
soico|Sói Cô Đơn|Lone Wolf|🌑|s|-5|Săn cùng bầy nhưng chỉ thắng khi là kẻ duy nhất sống sót.||A
soituyet|Sói Đồng Hành|Dire Wolf|❄️|s|-4|Đêm đầu chọn một bạn đồng hành. Người đó chết thì bạn chết theo.||A
soicuong|Sói Móng Sắt|Wolverine|🗡️|s|-4|Khi bạn là Sói ngồi gần nạn nhân nhất, cả làng nghe tiếng kim loại.||M
soiteen|Sói Tuổi Teen|Teenage Werewolf|🛹|s|-4|Mỗi ngày phải nói từ “Ma Sói” ít nhất một lần, nếu không sẽ chết.||M
soichay|Sói Ăn Chay|Fruit Brute|🥕|s|-3|Khi là Sói cuối cùng thì không cắn được ai nữa.||A
soiralph|Sói Ralph|Ralph|🐾|s|-4|Là Sói. Nếu hết giờ trước khi bỏ phiếu, bạn phải bỏ phiếu tha.||M
soijacole|Sói Đánh Hơi|Jacole Teria|👃|s|-6|Là Sói. Đêm đầu chọn một người để biết người đó có phải Tiên Tri không.||A
soitrang|Sói Trắng|White Werewolf|🤍|s|.|Săn cùng bầy, cứ cách một đêm được giết thêm một Sói khác. Thắng khi sống một mình.||A
phanboi|Kẻ Phản Bội|Minion|🗝️|s|-6|Biết ai là Sói, giúp Sói thắng. Tiên Tri soi ra Dân.||A
phuthuysoi|Pháp Sư Sói|Sorceress|🕯️|s|-3|Mỗi đêm tìm Tiên Tri. Thắng cùng phe Sói.||A
bisoi|Người Hóa Sói|Lycan|🌕|d|-1|Là Dân nhưng Tiên Tri soi ra Sói.||A
nguyen|Kẻ Bị Nguyền|Cursed|🧿|x|-3|Là Dân. Nếu bị Sói cắn thì không chết mà biến thành Sói.||A
say|Kẻ Say Rượu (Bợm Nhậu)|Drunk|🍺|x|4|Là Dân thường cho đến đêm thứ ba, lúc đó mới biết vai thật.|Đêm 3 app cho bạn chọn hoặc random vai thật.|A
nhanban|Kẻ Nhân Bản|Doppelganger|🪞|x|-2|Đêm đầu chọn một người. Khi người đó chết, bạn nhận vai của họ.||A
chanhvai|Kẻ Đánh Cắp Vai|Dr. Helgo|🩺|x|1|Đêm đầu lấy vai của một người khác. Người bị lấy thành Dân thường.||A
saochep|Kẻ Sao Chép|Hackmaster|💻|x|1|Đêm đầu xem vai một người và trở thành vai giống vậy.||A
trom|Kẻ Trộm|Thief|🥷|x|.|Đêm đầu được đổi sang một trong hai lá bài thừa.|Dùng “Đổi vai” trong danh sách người chơi.|M
chanhoang|Đứa Trẻ Hoang|Wild Child|🌿|x|.|Đêm đầu chọn một hình mẫu. Hình mẫu chết thì bạn thành Sói.||A
cholai|Chó Lai Sói|Wolf Dog|🐕|x|.|Đêm đầu chọn làm Dân hay làm Sói.||A
chanto|Chân To|Sasquatch|🦶|x|-2|Là Dân. Nếu một ngày không ai bị treo cổ, bạn thành Sói.||A
ke2mat|Kẻ Hai Phe|Turncoat|🎭|x|-2|Chưa theo phe nào cho đến khi một phe sắp thua thì theo phe đó. Phải sống mới thắng.||M
cupid|Cupid|Cupid|💘|d|-3|Đêm đầu ghép đôi hai người. Một người chết, người kia chết theo. Hai người khác phe thắng khi chỉ còn họ.||A
virginia|Quý Bà Virginia|Virginia Woolf|🖋️|d|-2|Đêm đầu chọn một người. Nếu bạn chết, người đó chết theo.||A
boom|Bác Sĩ Bom|Dr. Boom|💣|d|-2|Khi chết, hai người ngồi sát bên trái và phải chết theo.||A
danhbom|Kẻ Đánh Bom|Mad Bomber|🧨|d|.|Khi chết, hai người ngồi cạnh cũng chết.||A
ongia|Ông Già|Old Man|🧓|d|0|Qua đời vào đêm có số thứ tự bằng số Sói ban đầu cộng một.||A
mary|Bloody Mary|Bloody Mary|🩷|d|1|Sau khi chết, mỗi đêm kéo theo một người: Dân nếu bị treo, Sói nếu bị cắn.|Dùng nút “Giết” trong danh sách người chơi.|M
thienthan|Thiên Thần|Angel|😇|b|.|Thắng ngay nếu bị loại trong đêm 1 hoặc ngày 1.||A
chandoi|Kẻ Chán Đời|Tanner|🪢|b|-2|Chỉ thắng khi bị loại.||A
giaochu|Trưởng Giáo Phái|Cult Leader|🛐|b|1|Mỗi đêm kết nạp một người. Thắng khi mọi người còn sống đều trong giáo phái.||A
thoisao|Người Thổi Sáo|Pied Piper|🎶|b|.|Mỗi đêm thôi miên hai người. Thắng khi mọi người còn sống đều bị thôi miên.||A
macarong|Ma Cà Rồng|Vampire|🧛|b|-7|Mỗi đêm đánh dấu một người; người đó chết khi ngày hôm sau có người bị đề cử lần thứ ba. Sói không cắn chết được.||A
dracula|Bá Tước Dracula|Count Dracula|🦇|b|-2|Mỗi đêm chọn một “cô dâu”. Thắng khi có ba cô dâu sống qua một ngày.||A
zombie|Zombie|Zombie|🧟|b|-3|Mỗi đêm ăn não một người, người đó mất quyền bỏ phiếu. Thắng khi mọi người còn sống đều mất não.||A
blob|Chất Nhầy|The Blob|🫠|b|-1|Mỗi đêm nuốt thêm người ngồi bên phải. Thắng khi mọi người còn sống đều bị nuốt.||A
chupa|Chupacabra|Chupacabra|🦎|b|4|Mỗi đêm chọn một người: nếu là Sói thì người đó chết. Khi hết Sói thì giết được bất kỳ ai.||A
ongke|Ông Kẹ|Bogeyman|🌚|b|-6|Chọn thay mục tiêu nếu Sói chần chừ. Thắng khi mọi vai thức ban đêm đều đã chết.||M
dudang|Du Côn|Hoodlum|🔪|b|0|Đêm đầu chọn hai người. Thắng nếu cả hai chết và bạn còn sống đến cuối.||A
nostra|Nostradamus|Nostradamus|📜|b|1|Đêm đầu đoán phe thắng. Đoán đúng và còn sống thì cùng thắng.||A
motle|Kẻ Sống Dai|Mo T. Le'Sav|🐢|b|-3|Thắng một mình nếu còn sống khi ván kết thúc.||A
thoigian|Lão Thời Gian|Father Time|⏳|b|-5|Thắng nếu trong một ván có ba lần hết giờ bỏ phiếu.||M
cuopgio|Kẻ Cướp Giờ|Time Bandit|⌛|d|-3|Khi bạn bị loại, mỗi ngày chỉ còn một phút.||A
sam|Sam|Sam|🧢|d|-2|Nếu hết giờ trước khi bỏ phiếu, bạn phải bỏ phiếu tha.||M
`.trim().split('\n').map(l => l.split('|'));

const ROLES = Object.fromEntries(RAW.map(([id, n, en, e, t, v, d, note, a]) =>
  [id, {id, n, en, e, t, v: v === '.' ? null : +v, d, note, auto: a === 'A'}]));
const TEAM = {d:'Phe Dân', s:'Phe Sói', b:'Phe thứ ba', x:'Đổi phe'};
// các vai thức dậy và cắn cùng bầy
const PACK = ['soi','soicon','soitrum','soidaica','soigia','soimo','soinanh','soico','soituyet','soicuong','soiteen','soichay','soiralph','soijacole','soitrang'];
const MANY = {dan:99, soi:20, sinhdoi:4, chiem:2, anhem:3};

/* Lượt gọi ban đêm, theo đúng thứ tự.
   [vai, khi nào, số người phải chọn tối đa, câu đọc]
   khi nào: 1 = chỉ đêm đầu, * = mỗi đêm, o = một lần trong ván */
const NIGHT = [
  ['chanhvai','1',1,'Chọn một người để lấy vai của họ.'],
  ['saochep','1',1,'Chọn một người để sao chép vai.'],
  ['trom','1',0,'Bạn có muốn đổi bài không?'],
  ['say','3',0,'Bạn đã tỉnh rượu, đây là vai thật của bạn.'],
  ['cupid','1',2,'Chọn hai người yêu nhau.'],
  ['doi','1',0,'Ai được chạm vai thì mở mắt, nhận người yêu của mình.'],
  ['nhanban','1',1,'Chọn người bạn muốn nhân bản.'],
  ['chanhoang','1',1,'Chọn hình mẫu của bạn.'],
  ['cholai','1',0,'Bạn muốn làm Dân hay làm Sói?'],
  ['virginia','1',1,'Chọn người sẽ chết theo bạn.'],
  ['dudang','1',2,'Chọn hai người bạn muốn họ phải chết.'],
  ['nostra','1',0,'Bạn đoán phe nào sẽ thắng?'],
  ['sinhdoi','1',0,'Hãy nhận mặt nhau.'],
  ['chiem','1',0,'Hãy nhận mặt nhau.'],
  ['anhem','1',0,'Hãy nhận mặt nhau.'],
  ['beholder','1',0,'Đây là Tiên Tri.'],
  ['demso','1',0,'Số Sói ở mỗi nửa làng là…'],
  ['thaytu','o',1,'Bạn muốn ban phước cho ai?'],
  ['baove','*',1,'Đêm nay bạn bảo vệ ai?'],
  ['soi','*',1,'Đêm nay các bạn muốn cắn ai?'],
  ['soijacole','1',1,'Chọn một người để kiểm tra.'],
  ['soituyet','1',1,'Chọn bạn đồng hành của bạn.'],
  ['soitrum','o',0,'Bạn có muốn biến nạn nhân thành Sói không?'],
  ['soitrang','2',1,'Bạn có muốn giết một con Sói không?'],
  ['phanboi','1',0,'Đây là bầy Sói.'],
  ['yeutinh','*',0,'Bạn có muốn chuyển vết cắn sang người bên cạnh không?'],
  ['phuthuysoi','*',1,'Ai là Tiên Tri?'],
  ['phuthuy','*',0,'Bạn có muốn cứu người bị cắn? Có muốn đầu độc ai?'],
  ['tientri','*',1,'Bạn muốn soi ai?'],
  ['tapsu','*',1,'Nếu đã kế vị, bạn muốn soi ai?'],
  ['huyenbi','*',1,'Bạn muốn biết vai của ai?'],
  ['haoquang','*',1,'Bạn muốn xem hào quang của ai?'],
  ['thamtu','o',1,'Bạn muốn điều tra ai?'],
  ['ngoaicam','*',2,'Chọn hai người để so phe.'],
  ['cao','*',1,'Bạn muốn đánh hơi ai?'],
  ['nuthosan','o',1,'Bạn có muốn bắn ai không?'],
  ['phathien','*',1,'Bạn có muốn chỉ mặt ai không?'],
  ['chupa','*',1,'Bạn muốn săn ai?'],
  ['macarong','*',1,'Bạn muốn đánh dấu ai?'],
  ['dracula','*',1,'Bạn chọn ai làm cô dâu?'],
  ['zombie','*',1,'Bạn muốn ăn não ai?'],
  ['blob','*',0,'Bạn lan sang người bên phải.'],
  ['giaochu','*',1,'Bạn muốn kết nạp ai?'],
  ['thoisao','*',2,'Bạn muốn thôi miên hai người nào?'],
  ['qua','*',1,'Bạn muốn nguyền ai?'],
  ['thophiphap','*',1,'Ai sẽ bị câm ngày mai?'],
  ['phuthuygia','*',1,'Ai phải rời làng ngày mai?'],
  ['xacuop','*',1,'Bạn muốn thôi miên ai?'],
  ['phahoai','o',0,'Bạn có muốn gây rối ngày mai không?'],
  ['matngu','*',0,'Hai người bên cạnh bạn có thức không?'],
  ['phapsu','*',0,'Hãy dùng năng lực đêm nay.'],
  ['thienluong','*',0,'Chạm vào người ngồi cạnh bạn.'],
  ['ongke','*',0,'Nếu Sói chưa chọn được, bạn chọn.']
];
