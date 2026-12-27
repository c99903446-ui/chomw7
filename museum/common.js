// 모든 페이지 공통: 전체메뉴, 주소 복사
(() => {
  const menuBtn = document.getElementById('menuBtn'), drawer = document.getElementById('drawer');
  if (menuBtn && drawer) {
    const setMenu = open => {
      drawer.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open);
      menuBtn.setAttribute('aria-label', open ? '전체메뉴 닫기' : '전체메뉴 열기');
      document.body.classList.toggle('lock', open);
    };
    menuBtn.onclick = () => setMenu(drawer.hidden);
    drawer.onclick = e => { if (e.target.closest('a')) setMenu(false); };
    addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) setMenu(false); });
  }
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.onclick = async () => {
      const out = document.getElementById(btn.dataset.status);
      try { await navigator.clipboard.writeText(btn.dataset.copy); out.textContent = btn.dataset.done || '복사했습니다.'; }
      catch { out.textContent = '복사가 지원되지 않습니다. 길게 눌러 복사해 주세요.'; }
    };
  });
})();
