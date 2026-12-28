{
const $ = s => document.querySelector(s), raiz = document.documentElement;
const T = { passiva: ['Passiva', 'Passive'], s1: ['Skill 1', 'Skill 1'], s2: ['Avanço', 'Dash'], s3: ['Skill 2', 'Skill 2'], ult: ['Ultimate', 'Ultimate'], todos: ['Todos', 'All'] };
const L = () => raiz.lang === 'en' ? 1 : 0;      // cada texto é [português, inglês]
let quem = 'fenix', filtro = '';

function ficha() {
  const h = HEROIS.find(x => x.id === quem), l = L();
  $('#ficha').innerHTML = `<img src="img/h/${h.id}.webp" width="320" height="320" alt="${h.nome[l]}"><h3>${h.nome[l]}</h3>
    <p class="tipo">${h.titulo[l]}. ${CLASSES[h.classe][l]}, tier ${h.tier}</p>
    <dl>${['passiva', 's1', 's2', 's3', 'ult'].map(k => `<div><dt>${T[k][l]}</dt><dd><b>${h[k][l][0]}</b>${h[k][l][1]}</dd></div>`).join('')}</dl>`;
  document.querySelectorAll('#todos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === quem));
}
function lista() {
  const l = L();
  $('#filtros').innerHTML = [['', T.todos], ...Object.entries(CLASSES)].map(([k, n]) => `<button type="button" data-c="${k}" aria-pressed="${k === filtro}">${n[l]}</button>`).join('');
  $('#todos').innerHTML = HEROIS.filter(h => !filtro || h.classe === filtro).map(h => `<button type="button" data-id="${h.id}" title="${h.nome[l]}"><img src="img/r/${h.id}.webp" width="112" height="112" loading="lazy" alt="${h.nome[l]}"></button>`).join('');
}
function tudo() {
  const l = L();
  $('#b-pt').setAttribute('aria-pressed', !l); $('#b-en').setAttribute('aria-pressed', !!l);
  lista(); ficha();
  $('#lista').innerHTML = ARENAS.map(a => `<article><img src="img/a/${a.id}.webp" width="640" height="480" loading="lazy" alt=""><h3>${a.nome[l]}</h3><p>${a.texto[l]}.</p></article>`).join('');
  const v = $('#trailer'), arq = `video/trailer-${raiz.lang}.mp4`;
  if (v.getAttribute('src') !== arq) { v.src = arq; v.setAttribute('aria-label', ['Trailer do jogo', 'Game trailer'][l]); }
  const x = $('#fotos').scrollLeft;
  $('#fotos').innerHTML = FOTOS.map(f => `<figure><button type="button" data-f="${f.arq}"><img src="img/f/${f.arq}" width="1600" height="900" loading="lazy" alt="${f.nome[l]}"></button><figcaption>${f.nome[l]}</figcaption></figure>`).join('');
  $('#fotos').scrollLeft = x;
}
function lingua(q) { raiz.lang = q; try { localStorage.lingua = q } catch (e) {} tudo(); }

$('#b-pt').onclick = () => lingua('pt'); $('#b-en').onclick = () => lingua('en');
$('#todos').onclick = e => { const b = e.target.closest('button'); if (b) { quem = b.dataset.id; ficha(); if (innerWidth <= 860) $('#ficha').scrollIntoView(); } };
$('#filtros').onclick = e => { const b = e.target.closest('button'); if (b) { filtro = b.dataset.c; lista(); ficha(); } };
const anda = n => $('#fotos').scrollBy({ left: n * $('#fotos figure').offsetWidth, behavior: 'smooth' });
$('#antes').onclick = () => anda(-1); $('#depois').onclick = () => anda(1);
$('#fotos').onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); anda(e.key === 'ArrowRight' ? 1 : -1); } };
$('#fotos').onclick = e => { const b = e.target.closest('button'); if (b) { $('#grande').src = 'img/f/' + b.dataset.f; $('#zoom').showModal(); } };
$('#zoom').onclick = () => $('#zoom').close();
tudo();

// Antes do primeiro lançamento o arquivo ainda não existe: o botão avisa em vez de abrir uma página de erro.
if (location.hostname.endsWith('github.io')) fetch('https://api.github.com/repos/rfcalderaro/mythic-era/releases/latest').then(r => {
  if (r.ok) return r.json().then(d => {      // o jogo pode subir em .zip (abre em qualquer Windows) ou .rar
    const a = ['MythicEra.zip', 'MythicEra.rar'].map(n => d.assets.find(x => x.name === n)).find(Boolean);
    if (a) document.querySelectorAll('.baixa').forEach(b => { b.href = a.browser_download_url; });
  });
  if (r.status !== 404) return;
  document.querySelectorAll('.baixa').forEach(b => {
    b.removeAttribute('href'); b.classList.add('breve');
    b.querySelector('b').innerHTML = '<i lang="pt">Download em breve</i><i lang="en">Download coming soon</i>';
  });
}).catch(() => {});
}
