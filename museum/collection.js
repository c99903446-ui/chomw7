// 소장품 아카이브: 검색 + 분류·기법·그릇 모양 필터. 조건은 주소(?cat=&tech=&form=&q=)에 남아 공유할 수 있습니다.
const $ = id => document.getElementById(id);
const OPTS = {cat:CATS, tech:TECHS, form:FORMS};
const params = new URLSearchParams(location.search);
const state = {cat:params.get('cat')||'', tech:params.get('tech')||'', form:params.get('form')||'', q:params.get('q')||''};

function chips(){
  document.querySelectorAll('.chips[data-key]').forEach(box => {
    const k = box.dataset.key;
    box.innerHTML = ['', ...OPTS[k]].map(v => {
      const n = v ? WORKS.filter(w => w[k] === v).length : WORKS.length;
      return `<button type="button" data-v="${v}" aria-pressed="${state[k] === v}"${n ? '' : ' hidden'}>${v || '전체'} <small>${n}</small></button>`;
    }).join('');
  });
}
const card = w => `<li><a href="${workUrl(w)}">
  <span class="frame"><img src="${imgUrl(w.imgs[0])}" alt="" loading="lazy"></span>
  <strong>${w.name}</strong>
  <span class="tags">${w.cat} · ${w.tech} · ${w.form}${w.imgs.length > 1 ? ` · 사진 ${w.imgs.length}장` : ''}</span>
</a></li>`;

function render(){
  const q = state.q.trim();
  const list = WORKS.filter(w =>
    (!state.cat || w.cat === state.cat) && (!state.tech || w.tech === state.tech) && (!state.form || w.form === state.form) &&
    (!q || [w.name, w.desc, w.tech, w.form, w.cat].join(' ').includes(q)));
  $('works').innerHTML = list.map(card).join('');
  $('empty').hidden = list.length > 0;
  $('count').innerHTML = `작품 <b>${list.length}</b>점${list.length < WORKS.length ? ` / 전체 ${WORKS.length}점` : ''}`;
  const active = state.cat || state.tech || state.form || q;
  $('reset').hidden = !active;
  const p = new URLSearchParams();
  for (const k of ['cat','tech','form','q']) if (state[k]) p.set(k, state[k]);
  history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
}

document.querySelectorAll('.chips[data-key]').forEach(box => box.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  state[box.dataset.key] = b.dataset.v;
  box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  render();
});
$('q').value = state.q;
$('q').addEventListener('input', e => { state.q = e.target.value; render(); });
$('reset').onclick = () => { Object.assign(state, {cat:'', tech:'', form:'', q:''}); $('q').value = ''; chips(); render(); };
$('gloss').innerHTML = TECHS.map(t => `<div><dt>${t}</dt><dd>${GLOSSARY[t]}</dd></div>`).join('');

chips();
render();
