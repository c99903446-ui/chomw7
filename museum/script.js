// 메인 페이지 전용: 첫 화면 작품 넘김, 소장품 미리보기 (작품 데이터는 data.js)
(() => {
  const $ = id => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 첫 화면: 6초마다 다음 작품으로 (멈춤 버튼 제공, 움직임 줄이기 설정 시 자동 넘김 없음)
  const slides = [...document.querySelectorAll('.hm-slide')], total = slides.length, DELAY = 6000;
  let cur = 0, timer = null, paused = still;
  const restart = () => {
    clearTimeout(timer);
    const bar = $('bar');
    bar.style.animation = 'none'; void bar.offsetWidth;
    if (paused || document.hidden) return;
    bar.style.animation = `hm-bar ${DELAY}ms linear`;
    timer = setTimeout(() => show(cur + 1), DELAY);
  };
  const show = i => {
    cur = (i + total) % total;
    slides.forEach((s, n) => {
      s.classList.toggle('is-on', n === cur);
      s.setAttribute('aria-hidden', n !== cur);
    });
    $('count').textContent = `${cur + 1} / ${total}`;
    restart();
  };
  const setPaused = p => {
    paused = p;
    const b = $('pause');
    b.setAttribute('aria-pressed', p);
    b.setAttribute('aria-label', p ? '자동 넘김 다시 시작' : '자동 넘김 멈춤');
    restart();
  };
  $('prev').onclick = () => show(cur - 1);
  $('next').onclick = () => show(cur + 1);
  $('pause').onclick = () => setPaused(!paused);
  document.addEventListener('visibilitychange', restart);
  // 다음 사진 미리 불러오기
  addEventListener('load', () => slides.forEach(s => s.querySelector('img').loading = 'eager'));
  // 손가락으로 밀어 넘기기
  let x0 = null;
  const hero = document.querySelector('.hm-hero');
  hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive:true});
  hero.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });
  setPaused(still);

  // 소장품 미리보기: 분류별 최대 8점, 누르면 상세 페이지로
  const LIMIT = 8;
  let filter = 'all';
  const render = () => {
    const list = WORKS.filter(w => filter === 'all' || w.cat === filter).slice(0, LIMIT);
    $('works').innerHTML = list.map(w => `
      <li><a href="${workUrl(w)}">
        <span class="frame"><img src="${imgUrl(w.imgs[0])}" alt="" loading="lazy"></span>
        <strong>${w.name}</strong>
        <small>${w.cat} · ${w.tech}${w.imgs.length > 1 ? ` · 사진 ${w.imgs.length}장` : ''}</small>
      </a></li>`).join('');
  };
  document.querySelector('.filters').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    filter = b.dataset.f;
    document.querySelectorAll('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  };
  render();
})();
