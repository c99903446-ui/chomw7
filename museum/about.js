// 미술관 소개·메인 공용: 소장품 수 집계, 차오르는 글자, 나타나는 효과
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 소장품 수 (data.js에서 자동 집계)
  const wc = document.getElementById('workCount'), cc = document.getElementById('catCount');
  if (typeof WORKS !== 'undefined' && wc) {
    wc.textContent = WORKS.length;
    if (cc) cc.textContent = CATS.map(c => `${c} ${WORKS.filter(w => w.cat === c).length}`).join(' · ');
  }

  // 큰 문장: 스크롤할수록 단어가 진해짐
  const fill = document.getElementById('fillText');
  if (fill) {
  const text = fill.textContent.trim();
  fill.setAttribute('aria-label', text);
  fill.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
  const words = fill.querySelectorAll('.w');
  const paint = () => {
    const r = fill.getBoundingClientRect(), vh = innerHeight;
    const p = still ? 1 : Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };
  addEventListener('scroll', paint, {passive:true});
  addEventListener('resize', paint);
  paint();
  }

  // 화면에 들어오면 나타남
  const items = document.querySelectorAll('.reveal');
  if (still || !('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), {rootMargin:'0px 0px -8% 0px'});
  items.forEach(el => io.observe(el));
})();
