// 소장품 상세: work.html?id=w01
const $ = id => document.getElementById(id);
const id = new URLSearchParams(location.search).get('id');
const idx = Math.max(0, WORKS.findIndex(w => w.id === id));
const w = WORKS[idx];
const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

document.title = `${w.name} · 소장품 · 팔금산 미술관`;
document.querySelector('meta[name="description"]').content = `${w.name} — ${w.desc}`;
$('crumbName').textContent = w.name;
$('cat').textContent = w.cat;
$('name').textContent = w.name;
$('desc').textContent = w.desc;

const link = (k, v) => `<a href="collection.html?${k}=${encodeURIComponent(v)}">${v}</a>`;
const tbd = v => v || '<span class="tbd">정보 준비 중</span>';
$('meta').innerHTML = `
  <dt>분류</dt><dd>${link('cat', w.cat)}</dd>
  <dt>장식 기법</dt><dd>${link('tech', w.tech)}</dd>
  <dt>그릇 모양</dt><dd>${link('form', w.form)}</dd>
  <dt>시대</dt><dd>${tbd(w.era)}</dd>
  <dt>크기</dt><dd>${tbd(w.size)}</dd>
  <dt>사진</dt><dd>${w.imgs.length}장</dd>`;
$('tip').innerHTML = `<h2>감상 도움말 · ${w.tech}</h2><p>${GLOSSARY[w.tech]}</p>`;

// 사진: 옆으로 밀기 + 썸네일 + 크게 보기
const imgs = w.imgs.map((n, i) => `<img src="${imgUrl(n)}" alt="${w.name} 사진 ${i + 1}"${i ? ' loading="lazy"' : ''}>`).join('');
const track = $('track');
track.innerHTML = imgs;
const many = w.imgs.length > 1;
$('thumbs').hidden = !many;
$('pos').hidden = !many;
$('thumbs').innerHTML = w.imgs.map((n, i) => `<button type="button" aria-label="사진 ${i + 1} 보기"><img src="${imgUrl(n)}" alt=""></button>`).join('');
const current = () => Math.round(track.scrollLeft / track.clientWidth);
const mark = () => {
  const c = current();
  $('pos').textContent = `${c + 1} / ${w.imgs.length}`;
  [...$('thumbs').children].forEach((b, i) => b.setAttribute('aria-current', i === c));
};
track.addEventListener('scroll', mark, {passive:true});
$('thumbs').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  track.scrollTo({left:[...$('thumbs').children].indexOf(b) * track.clientWidth, behavior:smooth});
};
track.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    const c = Math.min(w.imgs.length - 1, Math.max(0, current() + (e.key === 'ArrowRight' ? 1 : -1)));
    track.scrollTo({left:c * track.clientWidth, behavior:smooth});
  }
});
mark();

const viewer = $('viewer');
const openViewer = () => {
  const c = current();
  $('vTrack').innerHTML = imgs;
  viewer.showModal();
  document.body.classList.add('lock');
  $('vTrack').scrollLeft = c * $('vTrack').clientWidth;
};
$('zoomBtn').onclick = openViewer;
track.onclick = e => { if (e.target.tagName === 'IMG') openViewer(); };
$('vClose').onclick = () => viewer.close();
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
viewer.onclose = () => document.body.classList.remove('lock');

// 공유
$('shareBtn').onclick = async () => {
  const data = {title:w.name, text:`팔금산 미술관 소장품 · ${w.name}`, url:location.href};
  try {
    if (navigator.share) { await navigator.share(data); return; }
    await navigator.clipboard.writeText(location.href);
    $('shareStatus').textContent = '작품 주소를 복사했습니다.';
  } catch (err) {
    if (err.name !== 'AbortError') $('shareStatus').textContent = '주소창의 주소를 복사해 공유해 주세요.';
  }
};

// 이전·다음, 같은 분류
const prev = WORKS[(idx - 1 + WORKS.length) % WORKS.length], next = WORKS[(idx + 1) % WORKS.length];
$('pager').innerHTML = `<a href="${workUrl(prev)}"><small>‹ 이전 작품</small>${prev.name}</a><a href="${workUrl(next)}"><small>다음 작품 ›</small>${next.name}</a>`;
let rel = WORKS.filter(x => x.cat === w.cat && x !== w);
if (rel.length < 2) { rel = WORKS.filter(x => x !== w); $('relTitle').textContent = '다른 소장품'; }
else $('relTitle').textContent = `${w.cat}의 다른 작품`;
$('relWorks').innerHTML = rel.slice(0, 4).map(x => `<li><a href="${workUrl(x)}">
  <span class="frame"><img src="${imgUrl(x.imgs[0])}" alt="" loading="lazy"></span>
  <strong>${x.name}</strong><span class="tags">${x.tech} · ${x.form}</span></a></li>`).join('');
