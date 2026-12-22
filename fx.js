'use strict';
/* Bầu trời trang trí: sao, sao băng, trăng hoặc mặt trời. Chỉ dùng CSS, chạy offline. */
(() => {
  const sky = document.getElementById('sky'), r = (a, b) => a + Math.random() * (b - a);
  let h = '<i class="orb"></i><i class="shoot"></i><i class="shoot s2"></i>';
  for (let i = 0; i < 60; i++) {
    const big = i % 9 === 0;
    h += `<i class="star${big ? ' big-star' : ''}" style="left:${r(0, 100)}%;top:${r(0, 100)}%;` +
      `${big ? `font-size:${r(10, 16)}px` : `width:${r(1.5, 3)}px`};animation-delay:-${r(0, 4)}s;animation-duration:${r(2, 5)}s">${big ? '✦' : ''}</i>`;
  }
  sky.innerHTML = h;
})();
/* gọi mỗi khi sang màn khác: đổi trời ngày/đêm và chạy lại hiệu ứng vào màn */
function fxEnter(el, phase, revealed) {
  document.body.dataset.sky = ['day', 'announce', 'hunter', 'end'].includes(phase) ? 'day' : 'night';
  el.classList.remove('in', 'flip');
  void el.offsetWidth; // ép trình duyệt tính lại để animation chạy từ đầu
  el.classList.add(revealed ? 'flip' : 'in');
}
