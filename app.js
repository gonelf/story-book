{
const $ = id => document.getElementById(id), F = window.Fonetica;
const el = (t, props = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(props)) k.includes('-') ? e.setAttribute(k, v) : (e[k] = v); e.append(...f); return e; };
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const copia = o => JSON.parse(JSON.stringify(o));

const CORES = { creme: ['#fff6dc', '#1b2458'], amarelo: ['#ffdf6b', '#1b2458'], ceu: ['#bfe5ff', '#12305c'], rosa: ['#ffd0d6', '#5a1230'], verde: ['#cdeeb4', '#173f22'], noite: ['#1b2458', '#fff3cf'], branco: ['#ffffff', '#1b1b1b'] };
const NOMES_COR = { creme: 'Creme', amarelo: 'Amarelo', ceu: 'Céu', rosa: 'Rosa', verde: 'Verde', noite: 'Noite', branco: 'Branco' };

// Ilustrações do livro de exemplo: o mesmo muro e a mesma lua, em posições diferentes.
const CENAS = {
  1: { lx: 455, ly: 88, r: 50, gx: 372, gy: 262, muro: 1 },
  2: { lx: 470, ly: 68, r: 42, gx: 385, gy: 215, muro: 1 },
  3: { lx: 415, ly: 150, r: 78, gx: 325, gy: 300, muro: 0 },
};
function cena(n) {
  const c = CENAS[n]; if (!c) return '';
  const est = [[320, 34], [350, 100], [300, 190], [370, 170], [60, 180], [190, 170], [240, 240], [120, 250], [500, 200], [20, 270]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.6 + i % 3}" fill="#ffeeb0"/>`).join('');
  const g = `<g transform="translate(${c.gx} ${c.gy})"><path d="M28 24C70 30 78-10 60-34" fill="none" stroke="#ff8a3d" stroke-width="13" stroke-linecap="round"/><path d="M-32 40C-38-10-20-32 0-32S38-10 32 40Z" fill="#ff8a3d"/><path d="M12 40C22 10 14-20 0-32 34-32 38-10 32 40Z" fill="#e06a24"/><path d="M-34-78-28-40H28L34-78 12-62H-12Z" fill="#ff8a3d"/><ellipse cy="-44" rx="35" ry="28" fill="#ff8a3d"/><ellipse cx="-13" cy="-48" rx="7" ry="8" fill="#fff"/><ellipse cx="13" cy="-48" rx="7" ry="8" fill="#fff"/><circle cx="-10" cy="-50" r="4" fill="#1b2458"/><circle cx="16" cy="-50" r="4" fill="#1b2458"/><path d="M-4-37H4L0-32Z" fill="#c8321f"/><path d="M-9-29Q-4-24 0-30 4-24 9-29" fill="none" stroke="#7a2f0c" stroke-width="2.5" stroke-linecap="round"/><ellipse cy="14" rx="15" ry="20" fill="#ffd9b0"/></g>`;
  const chao = c.muro ? `<path d="M0 300H534V400H0Z" fill="#b0503c"/><path d="M0 300H534V312H0Z" fill="#d97a5c"/><path d="M0 344H534M0 376H534M60 312V344M170 312V344M280 312V344M380 312V344M480 312V344M430 344V376M110 344V376M225 344V376M335 344V376" stroke="#8a3a2b" stroke-width="4"/>`
    : `<path d="M0 340H534V400H0Z" fill="#7d4fa0"/><path d="M0 340H534V352H0Z" fill="#a679c6"/><path d="M20 20H40V340H20ZM494 20H514V340H494ZM20 10H514V30H20Z" fill="#a679c6"/>`;
  const cara = n === '3' || n === 3 ? `<path d="M${c.lx - 30} ${c.ly - 8}q9-11 18 0M${c.lx + 10} ${c.ly - 8}q9-11 18 0M${c.lx - 24} ${c.ly + 20}q23 24 46 0" fill="none" stroke="#a86b00" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="${c.lx - 16}" cy="${c.ly - 12}" r="9" fill="#f2c64a"/><circle cx="${c.lx + 18}" cy="${c.ly + 14}" r="13" fill="#f2c64a"/>`;
  return `<svg viewBox="0 0 534 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Um gato cor de laranja e a lua cheia"><path d="M0 0H534V400H0Z" fill="#25317a"/><circle cx="${c.lx}" cy="${c.ly}" r="${c.r * 1.45}" fill="#35439a"/>${est}<circle cx="${c.lx}" cy="${c.ly}" r="${c.r}" fill="#ffe07a"/>${cara}${chao}${g}</svg>`;
}

const EXEMPLO = () => ({
  id: novoId(), titulo: 'O gato que queria a lua', autor: 'Livro de exemplo', esquema: '', letra: 'Andika', tamanho: 100, formato: 'imagem', ajuste: 'caber', unidade: 'cm', atualizado: 0,
  paginas: [
    { id: 'p1', cor: 'creme', imagem: 'cena:1', estilo: 'letraclara', pos: { x: 3, y: 6, w: 0 }, texto: 'O gato subiu ao muro\npara ver a lua cheia.\n— Que queijo grande e maduro!\nVou comê-lo todo à ceia!' },
    { id: 'p2', cor: 'ceu', imagem: 'cena:2', estilo: 'letraclara', pos: { x: 4, y: 7, w: 0 }, texto: 'Saltou, pulou e correu,\nmas a lua não desceu.\nDeu um pulo no telhado\ne ficou muito cansado.' },
    { id: 'p3', cor: 'amarelo', imagem: 'cena:3', estilo: 'letraclara', pos: { x: 9, y: 10, w: 0 }, texto: 'A lua riu-se, amarela,\ne desceu devagarinho.\nEntrou-lhe pela janela\ne deu-lhe um grande beijinho.' },
  ],
});
const paginaNova = (cor = 'creme') => ({ id: novoId(), cor, imagem: '', estilo: 'claro', pos: null, dim: null, img: null, formato: '', texto: '' });
const FORMATOS = { '4:3': 4 / 3, '1:1': 1, '3:4': 3 / 4, '2:1': 2 }, ESTILOS = ['claro', 'escuro', 'letraclara', 'letraescura'];
// Tamanho das páginas, em milímetros. Formato: 'imagem', um dos FORMATOS ou uma medida própria como '210x148.5'.
const MEDIDA = /^(\d{2,4}(?:\.\d+)?)x(\d{2,4}(?:\.\d+)?)$/;
const eFormato = f => f === 'imagem' || !!FORMATOS[f] || (typeof f === 'string' && f.length < 20 && MEDIDA.test(f));
const validaDim = d => (d && d.l > 0 && d.a > 0 && d.l < 1e5 && d.a < 1e5 ? { l: +(+d.l).toFixed(2), a: +(+d.a).toFixed(2) } : null);
const PONTO = 25.4 / 300; // um ficheiro de imagem conta-se a 300 pontos por polegada
const daImagem = p => (/^cena:/.test(p.imagem) ? { l: 240, a: 180 } : p.imagem ? p.dim : null);
function medidas(p) {
  const f = p.formato || livro.formato, m = MEDIDA.exec(f);
  if (m) return { l: +m[1], a: +m[2] };
  if (FORMATOS[f]) { const a = Math.min(210, 297 / FORMATOS[f]); return { l: a * FORMATOS[f], a }; }
  return daImagem(p) || livro.paginas.map(daImagem).find(Boolean) || { l: 280, a: 210 }; // sem imagem: como a primeira que a tem
}
// Lugar da imagem na página, em percentagem; null = o que as definições mandam. A altura vem da proporção.
function validaImg(g) {
  if (!g || ![g.x, g.y, g.w].every(Number.isFinite)) return null;
  const l = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)) * 100) / 100;
  return { x: l(g.x, -395, 95), y: l(g.y, -395, 95), w: l(g.w, 5, 400) };
}
function lugarImagem(p) {
  const m = medidas(p), n = daImagem(p);
  if (!n) return { x: 0, y: 0, w: 100, h: 100 };
  const alt = w => w * m.l / n.l * n.a / m.a; // altura para uma largura, ambas em %
  if (p.img) return { ...p.img, h: alt(p.img.w) };
  const cheia = 100 / alt(100) * 100; // largura que enche a altura
  const w = livro.ajuste === 'real' ? n.l / m.l * 100 : livro.ajuste === 'encher' ? Math.max(100, cheia) : Math.min(100, cheia), h = alt(w);
  return { x: (100 - w) / 2, y: (100 - h) / 2, w, h };
}
function poeImagem(f, p) { const g = lugarImagem(p); for (const [k, v] of [['left', g.x], ['top', g.y], ['width', g.w], ['height', g.h]]) f.style[k] = v.toFixed(3) + '%'; }
// Livros antigos não guardavam a medida das imagens.
async function completa() {
  const l = livro, faltam = l.paginas.filter(p => urlImagem(p.imagem) && !p.dim);
  await Promise.all(faltam.map(async p => { const i = new Image(), r = p.imagem; i.src = urlImagem(r); try { await i.decode(); if (p.imagem === r) p.dim = validaDim({ l: i.naturalWidth * PONTO, a: i.naturalHeight * PONTO }); } catch { /* fica como as outras */ } }));
  if (faltam.length && l === livro) { desenhaPagina(); tiras(); }
}
// Posição do texto em percentagem da página; w 0 = largura do próprio texto; null = lugar habitual.
function validaPos(p) {
  if (!p || ![p.x, p.y].every(Number.isFinite)) return null;
  const l = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)) * 100) / 100;
  return { x: l(p.x, 0, 95), y: l(p.y, 0, 95), w: p.w > 0 ? l(p.w, 8, 100) : 0 };
}

// Aceita só o que conhece: serve para cópias de segurança e para o que vem da base de dados.
function valida(o) {
  if (!o || !Array.isArray(o.paginas)) throw new Error('formato');
  const s = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const ps = o.paginas.slice(0, 300).map(p => ({ id: s(p.id, 40) || novoId(), cor: CORES[p.cor] ? p.cor : 'creme', imagem: urlImagem(p.imagem) || /^cena:[123]$/.test(p.imagem) ? p.imagem : '', estilo: ESTILOS.includes(p.estilo) ? p.estilo : 'claro', pos: validaPos(p.pos), dim: validaDim(p.dim), img: validaImg(p.img), formato: eFormato(p.formato) ? p.formato : '', texto: s(p.texto, 8000) }));
  return { id: /^[\w-]{4,40}$/.test(o.id) ? o.id : novoId(), titulo: s(o.titulo, 90), autor: s(o.autor, 80), esquema: /^[ABC]{4}$/.test(o.esquema) ? o.esquema : '', letra: ['Andika', 'Patrick Hand', 'Lora', 'Grandstander'].includes(o.letra) ? o.letra : 'Andika', tamanho: Math.min(140, Math.max(70, +o.tamanho || 100)), formato: (o.ajuste || o.encaixe) && eFormato(o.formato) ? o.formato : 'imagem', ajuste: ['caber', 'real', 'encher'].includes(o.ajuste) ? o.ajuste : 'caber', unidade: o.unidade === 'px' ? 'px' : 'cm', atualizado: +o.atualizado || 0, paginas: ps.length ? ps : [paginaNova()] };
}
function urlImagem(r) {
  if (typeof r !== 'string') return '';
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r)) return r;
  const m = r.match(/^blob:([\w.-]+)$/);
  return m ? '/_blob/' + m[1] : '';
}

let livro = EXEMPLO(), pag = 0, motor = null, livros = new Map(), aba = 'rimas', loja = null, sujo = false, escolhida = null, alvo = null;

// ---------- guardar
const noClaude = !!(window.claude && window.claude.use);
const usa = n => (noClaude ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
const fichas = usa('downloads'), acervo = usa('assets');

function lojaLocal() {
  const abre = new Promise((ok, no) => { const r = indexedDB.open('livro-de-rimas', 1); r.onupgradeneeded = () => r.result.createObjectStore('livros', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const faz = async (modo, f) => { const b = await abre; return new Promise((ok, no) => { const t = b.transaction('livros', modo), q = f(t.objectStore('livros')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
  return { onde: 'neste browser', ouve: async cb => cb(await faz('readonly', s => s.getAll())), guarda: l => faz('readwrite', s => s.put(l)), apaga: id => faz('readwrite', s => s.delete(id)) };
}
async function escolheLoja() {
  const [db, user] = await Promise.all([usa('db'), usa('user')]);
  if (!db || !user) return lojaLocal();
  const base = 'data/users/' + await user.id();
  return {
    onde: 'na tua conta',
    ouve: cb => new Promise((ok, no) => db.collection(base).onSnapshot(s => { cb(s.docs.map(d => d.data())); ok(); }, no)),
    guarda: l => db.doc(base + '/' + l.id).set(l), apaga: id => db.doc(base + '/' + id).delete(),
  };
}
let relogio = 0, fila = Promise.resolve();
function mudou() {
  regista();
  livro.atualizado = Date.now(); sujo = true;
  $('estado').textContent = loja ? 'A guardar…' : 'A ligar…';
  clearTimeout(relogio); relogio = setTimeout(grava, 700);
}
function grava() {
  clearTimeout(relogio);
  if (!loja || !sujo) return fila;
  const l = copia(livro); sujo = false;
  livros.set(l.id, l); listaLivros();
  return (fila = fila.then(() => loja.guarda(l)).then(
    () => { if (!sujo) $('estado').textContent = 'Guardado ' + loja.onde; },
    () => { if (livro.id === l.id) sujo = true; $('estado').textContent = 'Não foi possível guardar. Descarrega uma cópia.'; if (movel.matches) diz($('estado').textContent); }));
}
function recebe(ds) {
  const vistos = new Map();
  for (const d of ds) try { const l = valida(d); vistos.set(l.id, l); } catch { /* registo estragado: ignora */ }
  if (sujo && livros.has(livro.id)) vistos.set(livro.id, livros.get(livro.id));
  const primeira = !recebe.feito; recebe.feito = true;
  livros = vistos;
  const daqui = livros.get(livro.id);
  if (primeira && !sujo && !daqui && livros.size) { livro = copia([...livros.values()].sort((a, b) => b.atualizado - a.atualizado)[0]); pag = 0; tudo(); }
  else if (daqui && !sujo && daqui.atualizado > livro.atualizado) { livro = copia(daqui); pag = Math.min(pag, livro.paginas.length - 1); tudo(); }
  listaLivros();
}

// ---------- anular e refazer
// Cada estado é uma cópia leve do livro: as imagens e os textos são partilhados entre estados.
const estado = () => ({ ...livro, paginas: livro.paginas.map(p => ({ ...p })) });
let hist = { de: null, passados: [], agora: null, futuros: [], chave: '', quando: 0 };
function comecaHist() { hist = { de: livro, passados: [], agora: estado(), futuros: [], chave: '', quando: 0 }; botoesHist(); }
// O que mudou entre dois estados, por exemplo «3.texto»; serve para juntar letras seguidas num só passo.
function mudanca(a, b) {
  const r = Object.keys(b).filter(k => k !== 'paginas' && k !== 'atualizado' && a[k] !== b[k]);
  if (a.paginas.length !== b.paginas.length) return [...r, 'paginas'];
  b.paginas.forEach((p, i) => { for (const k of new Set([...Object.keys(p), ...Object.keys(a.paginas[i])])) if (k !== 'dim' && a.paginas[i][k] !== p[k]) r.push(i + '.' + k); });
  return r;
}
function regista() {
  if (hist.de !== livro) return comecaHist();
  const novo = estado(), m = mudanca(hist.agora, novo); if (!m.length) return;
  const chave = m.join(), t = Date.now();
  if (chave !== hist.chave || t - hist.quando > 1000) { hist.passados.push(hist.agora); if (hist.passados.length > 200) hist.passados.shift(); }
  hist.agora = novo; hist.futuros = []; hist.chave = chave; hist.quando = t; botoesHist();
}
const fechaPasso = () => { hist.chave = ''; };
function botoesHist() { $('b-desfaz').disabled = !hist.passados.length; $('b-refaz').disabled = !hist.futuros.length; }
function salta(de, para) {
  if (hist.de !== livro || !hist[de].length) return;
  const antes = hist.agora, novo = hist[de].pop(), t = $('texto'), noTexto = document.activeElement === t;
  hist[para].push(antes); hist.agora = novo; hist.chave = '';
  // mostra a página onde houve a mudança
  const i = novo.paginas.findIndex((p, k) => { const o = antes.paginas[k]; return !o || Object.keys(p).some(c => c !== 'dim' && p[c] !== o[c]); });
  const velho = antes.paginas[i]?.texto ?? '';
  livro = { ...novo, atualizado: livro.atualizado, paginas: novo.paginas.map(p => ({ ...p })) }; hist.de = livro;
  pag = Math.min(i < 0 ? pag : i, livro.paginas.length - 1);
  alvo = parIdeia = null; porLevar = false; $('aviso').hidden = true; if ($('defs').open && document.activeElement.type === 'number') document.activeElement.blur();
  mudou(); tudo(); botoesHist(); if ($('defs').open) mostraDefs();
  if (noTexto) { // o cursor fica no fim do que mudou
    const v = t.value; let f = 0; while (f < v.length && f < velho.length && v[v.length - 1 - f] === velho[velho.length - 1 - f]) f++;
    t.focus({ preventScroll: true }); t.setSelectionRange(v.length - f, v.length - f);
  }
}
const desfaz = () => salta('passados', 'futuros'), refaz = () => salta('futuros', 'passados');

// ---------- mensagens
let relAviso = 0;
function diz(t, botao, f) {
  $('aviso').replaceChildren(t, ...(botao ? [el('button', { textContent: botao, onclick: () => { $('aviso').hidden = true; f(); } })] : []));
  $('aviso').hidden = false; clearTimeout(relAviso); relAviso = setTimeout(() => { $('aviso').hidden = true; }, botao ? 9000 : 4000);
}

// ---------- página
function desenha(p, capa) {
  const [fundo, tinta] = CORES[p.cor] || CORES.creme;
  const m = medidas(p);
  const cx = el('div', { className: 'pagina' + (capa ? ' capa' : '') });
  cx.style.cssText = `--p:${fundo};--t:${tinta};--k:${livro.tamanho / 100};--f:"${livro.letra}";--r:${(m.l / m.a).toFixed(4)}`;
  const u = urlImagem(p.imagem), c = /^cena:/.test(p.imagem) && cena(p.imagem.slice(5));
  if (u || c) { const f = el('figure'); if (u) f.append(el('img', { src: u, alt: '', draggable: false })); else f.innerHTML = c; poeImagem(f, p); cx.append(f); } else cx.classList.add('so');
  const v = el('div', { className: 'verso' + (u || c ? ' ' + p.estilo : '') });
  if (capa) v.append(livro.titulo || 'Sem título', el('small', { textContent: livro.autor }));
  else { v.textContent = p.texto; v.hidden = !p.texto.trim(); poePos(v, p.pos); }
  cx.append(v);
  return cx;
}
function poePos(v, p) {
  v.classList.toggle('posto', !!p);
  v.style.left = p ? p.x + '%' : ''; v.style.top = p ? p.y + '%' : ''; v.style.width = p && p.w ? p.w + '%' : '';
}
const atual = () => livro.paginas[pag];
function desenhaPagina() {
  const c = desenha(atual()), v = c.querySelector('.verso');
  v.tabIndex = 0; v.setAttribute('role', 'group'); v.setAttribute('aria-label', 'Texto da página. Usa as setas para o mover.');
  v.append(el('span', { className: 'puxa' }));
  $('palco').style.setProperty('--r', c.style.getPropertyValue('--r'));
  const f = c.querySelector('figure');
  if (f) { f.tabIndex = 0; f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Imagem da página. Setas para mover, mais e menos para mudar o tamanho.'); f.append(el('span', { className: 'canto' })); mexeImagem(f, c); }
  $('palco').replaceChildren(c); mexe(v, c);
}
// Arrastar o texto, mudar-lhe a largura ou movê-lo com as setas.
function mexe(v, c) {
  const p = atual();
  const mede = () => { const a = v.getBoundingClientRect(), b = c.getBoundingClientRect(); return { x: (a.left - b.left) / b.width * 100, y: (a.top - b.top) / b.height * 100, w: a.width / b.width * 100, h: a.height / b.height * 100, W: b.width, H: b.height }; };
  const poe = (m, x, y, w) => {
    const larg = w || m.w;
    p.pos = validaPos({ x: Math.min(Math.max(0, x), Math.max(0, 100 - larg)), y: Math.min(Math.max(0, y), Math.max(0, 100 - m.h)), w: w || (p.pos ? p.pos.w : 0) });
    poePos(v, p.pos);
  };
  const acaba = () => { mudou(); tiras(); botoes(); };
  let g = null;
  v.addEventListener('pointerdown', e => {
    if (e.button) return;
    g = { m: mede(), X: e.clientX, Y: e.clientY, larg: e.target.className === 'puxa', andou: false };
    v.setPointerCapture(e.pointerId); v.focus({ preventScroll: true }); e.preventDefault();
  });
  v.addEventListener('pointermove', e => {
    if (!g) return;
    const dx = e.clientX - g.X, dy = e.clientY - g.Y;
    if (!g.andou && Math.hypot(dx, dy) < 4) return;
    g.andou = true;
    if (g.larg) poe(g.m, g.m.x, g.m.y, Math.max(8, Math.min(100 - g.m.x, g.m.w + dx / g.m.W * 100)));
    else poe(g.m, g.m.x + dx / g.m.W * 100, g.m.y + dy / g.m.H * 100);
  });
  for (const t of ['pointerup', 'pointercancel']) v.addEventListener(t, () => { if (g && g.andou) acaba(); g = null; });
  v.addEventListener('dblclick', () => $('texto').focus());
  v.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault(); const m = mede(), k = e.shiftKey ? 5 : 1; poe(m, m.x + d[0] * k, m.y + d[1] * k); acaba();
  });
}
// Arrastar a imagem ou puxar-lhe o canto. Perto das margens e do centro, encosta.
function mexeImagem(f, c) {
  const p = atual();
  const encosta = (v, t) => [0, (100 - t) / 2, 100 - t].find(a => Math.abs(v - a) < 1.2) ?? v;
  const poe = (x, y, w) => { p.img = validaImg({ x, y, w }); poeImagem(f, p); };
  const acaba = () => { mudou(); tiras(); botoes(); };
  let g = null;
  f.addEventListener('pointerdown', e => {
    // com o dedo, o primeiro toque só escolhe a imagem: assim continua a dar para deslizar o ecrã
    if (e.button || (e.pointerType === 'touch' && !f.classList.contains('escolhida'))) return;
    const b = c.getBoundingClientRect();
    g = { m: lugarImagem(p), X: e.clientX, Y: e.clientY, W: b.width, H: b.height, canto: e.target.className === 'canto', andou: false };
    f.setPointerCapture(e.pointerId); f.focus({ preventScroll: true }); e.preventDefault();
  });
  f.addEventListener('pointermove', e => {
    if (!g) return;
    const dx = (e.clientX - g.X) / g.W * 100, dy = (e.clientY - g.Y) / g.H * 100, m = g.m;
    if (!g.andou && Math.hypot(e.clientX - g.X, e.clientY - g.Y) < 4) return;
    g.andou = true;
    if (g.canto) poe(m.x, m.y, m.w * Math.max(.05, 1 + (dx / m.w + dy / m.h) / 2));
    else poe(encosta(Math.min(95, Math.max(5 - m.w, m.x + dx)), m.w), encosta(Math.min(95, Math.max(5 - m.h, m.y + dy)), m.h), m.w);
  });
  f.addEventListener('click', () => { f.classList.add('escolhida'); f.focus({ preventScroll: true }); });
  f.addEventListener('blur', () => f.classList.remove('escolhida'));
  f.addEventListener('touchstart', e => { if (f.classList.contains('escolhida') && e.touches.length === 1) e.preventDefault(); }, { passive: false });
  for (const t of ['pointerup', 'pointercancel']) f.addEventListener(t, () => { if (g && g.andou) acaba(); g = null; });
  f.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], z = { '+': 1.05, '-': 1 / 1.05 }[e.key], k = e.shiftKey ? 5 : 1, m = lugarImagem(p);
    if (d) poe(m.x + d[0] * k, m.y + d[1] * k, m.w); else if (z) larguraImagem(p, m.w * z), poeImagem(f, p); else return;
    e.preventDefault(); acaba();
  });
}
// Muda a largura (em %) sem tirar a imagem do seu centro.
function larguraImagem(p, w) { const m = lugarImagem(p), h = m.h * w / m.w; p.img = validaImg({ x: m.x + (m.w - w) / 2, y: m.y + (m.h - h) / 2, w }); }
function tiras() {
  const s = $('tiras').scrollLeft;
  $('tiras').replaceChildren(...livro.paginas.map((p, i) => {
    const b = el('button', { onclick: () => vai(i), 'aria-label': 'Página ' + (i + 1) }, desenha(p), String(i + 1));
    if (i === pag) b.setAttribute('aria-current', 'page');
    return b;
  }), el('button', { className: 'mais', textContent: 'Página nova', onclick: () => insere(paginaNova(atual().cor), livro.paginas.length) }));
  $('tiras').scrollLeft = s;
  const a = $('tiras').querySelector('[aria-current]');
  if (a.offsetLeft - $('tiras').offsetLeft < s || a.offsetLeft - $('tiras').offsetLeft + a.offsetWidth > s + $('tiras').clientWidth) $('tiras').scrollLeft = a.offsetLeft - $('tiras').offsetLeft - 20;
}
function botoes() {
  const n = livro.paginas.length;
  $('b-ant').disabled = $('b-esq').disabled = pag === 0; $('b-seg').disabled = $('b-dir').disabled = pag === n - 1;
  $('b-tira-img').hidden = !atual().imagem; $('estilo').parentElement.hidden = !atual().imagem; $('estilo').value = atual().estilo; $('b-repoe').hidden = !atual().pos; $('b-repoe-img').hidden = !(atual().imagem && atual().img); $('t-pag').textContent = `Página ${pag + 1} de ${n}`;
  for (const b of $('cores').children) b.setAttribute('aria-pressed', b.dataset.cor === atual().cor);
}
function vai(i) { alvo = parIdeia = null; porLevar = false; pag = Math.max(0, Math.min(i, livro.paginas.length - 1)); $('texto').value = atual().texto; desenhaPagina(); tiras(); botoes(); analisaTexto(); }
function insere(p, i) { livro.paginas.splice(i, 0, p); mudou(); vai(i); }
function tudo() {
  if (hist.de !== livro) comecaHist();
  $('titulo').value = livro.titulo; $('autor').value = livro.autor; $('esquema').value = livro.esquema; $('letra').value = livro.letra; $('tamanho').value = livro.tamanho;
  vai(pag); completa();
}
function redesenha() { mudou(); desenhaPagina(); tiras(); botoes(); }

// ---------- análise dos versos
const ultima = l => (l.match(/[A-Za-zÀ-ÿ]+(?:-[A-Za-zÀ-ÿ]+)*(?=[^A-Za-zÀ-ÿ]*$)/) || [''])[0];
let versos = [];
function analisaTexto() {
  const ls = $('texto').value.split('\n');
  versos = ls.map(l => ({ l, u: ultima(l), n: l.trim() ? F.metrica(l) : 0, letra: null, quase: false, par: null }));
  let estrofe = 0, prox = 0;
  versos.forEach((v, i) => {
    if (!v.l.trim()) { estrofe = i + 1; return; }
    const pos = i - estrofe;
    if (livro.esquema) {
      const q = pos % 4, bloco = i - q, let_ = livro.esquema[q];
      for (let j = i - 1; j >= bloco; j--) if (livro.esquema[j - bloco] === let_) { v.par = j; break; }
    }
    if (!motor || !v.u) return;
    let melhor = null;
    for (let j = i - 1; j >= estrofe; j--) {
      const r = versos[j].u && motor.rimam(v.u, versos[j].u);
      if (r === 'sim') { melhor = [j, r]; break; }
      if (r && !melhor) melhor = [j, r];
    }
    if (melhor) { const o = versos[melhor[0]]; if (o.letra === null) o.letra = prox++; v.letra = o.letra; v.quase = melhor[1] === 'quase'; v.com = melhor[0]; }
  });
  const nomes = new Map(); // letras pela ordem do texto
  versos.forEach(v => { if (v.letra !== null && !nomes.has(v.letra)) nomes.set(v.letra, nomes.size); });
  $('letras').replaceChildren(...versos.map(v => el('div', {}, v.letra === null ? (v.u ? '·' : '') : el('b', { className: 'r' + nomes.get(v.letra) % 6, textContent: String.fromCharCode(65 + nomes.get(v.letra) % 26) }))));
  $('contas').replaceChildren(...versos.map(v => el('div', { textContent: v.n || '', className: v.com !== undefined && Math.abs(v.n - versos[v.com].n) > 1 ? 'fora' : '' })));
  $('fundo').replaceChildren(...versos.flatMap(v => {
    if (v.letra === null) return [v.l + '\n'];
    const c = F.cauda(v.u).length, f = v.l.lastIndexOf(v.u) + v.u.length;
    return [v.l.slice(0, f - c), el('i', { className: 'r' + nomes.get(v.letra) % 6, textContent: v.l.slice(f - c, f) }), v.l.slice(f) + '\n'];
  }));
  const t = $('texto'); t.style.height = Math.max(224, versos.length * 34 + 34) + 'px';
  $('avisos').replaceChildren(...versos.flatMap((v, i) => {
    const m = [];
    if (motor && v.par !== null && v.u && versos[v.par].u && motor.rimam(v.u, versos[v.par].u) !== 'sim')
      m.push([`Verso ${i + 1}: «${v.u}» ${motor.rimam(v.u, versos[v.par].u) ? 'quase rima' : 'não rima'} com «${versos[v.par].u}». Ver rimas`, versos[v.par].u]);
    else if (v.quase && !livro.esquema) m.push([`Verso ${i + 1}: «${v.u}» quase rima com «${versos[v.com].u}». Ver rimas`, versos[v.com].u]);
    return m.map(([x, w]) => el('li', {}, el('button', { textContent: x, onclick: () => { aba = 'rimas'; procura(w); if (movel.matches) vaiPara('palavras'); else $('ajuda').scrollIntoView({ block: 'nearest' }); } })));
  }));
}

// ---------- palavra no cursor
function noCursor() {
  const t = $('texto'), s = t.value, c = t.selectionStart;
  const L = /[A-Za-zÀ-ÿ-]/;
  let c0 = c; while (c0 < t.selectionEnd && !L.test(s[c0])) c0++; // seleção que começa num espaço
  let a = c0, b = c0;
  while (a > 0 && L.test(s[a - 1])) a--;
  while (b < s.length && L.test(s[b])) b++;
  while (a < b && s[a] === '-') a++;
  return { a, b, w: s.slice(a, b), linha: s.slice(0, c).split('\n').length - 1 };
}
// Verso com que o verso i deve rimar: pelo esquema; sem esquema, o que já rima ou, se nenhum, como em ABAB.
function versoPar(i) {
  const v = versos[i]; if (!v) return null;
  let ini = i, fim = i; while (ini > 0 && versos[ini - 1].l.trim()) ini--; while (fim + 1 < versos.length && versos[fim + 1].l.trim()) fim++;
  const perto = f => { for (let j = i - 1; j >= ini; j--) if (f(j)) return j; for (let j = i + 1; j <= fim; j++) if (f(j)) return j; return null; };
  const bloco = i - (i - ini) % 4, segue = e => perto(j => versos[j].u && j >= bloco && j < bloco + 4 && e[j - bloco] === e[i - bloco]);
  if (livro.esquema) return segue(livro.esquema);
  return (v.letra !== null ? perto(j => versos[j].letra === v.letra) : null) ?? segue('ABAB');
}
// A palavra escolhida no texto passa a ser a primeira ideia; a que rima com ela, a segunda.
let porLevar = false, parIdeia = null;
function levaIdeias() {
  if (!porLevar || !alvo) return;
  porLevar = false; analisaTexto();
  const v = versos[alvo.linha], j = v && v.u === alvo.w && alvo.b >= inicioVerso(alvo.linha) + v.l.lastIndexOf(v.u) ? versoPar(alvo.linha) : null;
  parIdeia = j === null ? null : { linha: j, w: versos[j].u };
  $('d-1').value = alvo.w.toLowerCase(); $('d-2').value = parIdeia ? parIdeia.w.toLowerCase() : ''; $('d-rima').value = ''; quantas = 12;
}
const inicioVerso = i => versos.slice(0, i).reduce((s, v) => s + v.l.length + 1, 0);
function abreIdeias() { olhaSelecao(); aba = 'ideias'; escolhida = null; levaIdeias(); mostra(); }
function segueCursor(e) {
  const c = noCursor(), v = versos[c.linha];
  alvo = c.w ? c : null; porLevar = !!c.w;
  // a escrever, as ideias ficam como estão; ao tocar numa palavra, mudam
  if (c.w) { if (aba === 'ideias' && e?.type === 'click') levaIdeias(); return procura(c.w, ''); }
  // verso vazio: procura rimas para o verso com que este deve rimar
  if (v && !v.l.trim() && c.linha > 0) {
    let j = v.par;
    let ini = c.linha; while (ini > 0 && versos[ini - 1].l.trim()) ini--;
    if (livro.esquema) { const q = (c.linha - ini) % 4, bl = c.linha - q; j = null; for (let k = c.linha - 1; k >= bl; k--) if (livro.esquema[k - bl] === livro.esquema[q]) { j = k; break; } }
    else { j = null; for (let k = ini; k < c.linha; k++) if (versos[k].u && versos[k].letra === null && k < c.linha - 1) { j = k; break; } if (j === null && c.linha > ini) j = c.linha - 1; }
    if (j !== null && versos[j].u) { if (aba === 'ideias') $('d-rima').value = versos[j].u; else aba = 'rimas'; procura(versos[j].u, `Para rimar com o verso ${j + 1}`); }
  }
}
function poeTexto(novo, a, b) {
  if (movel.matches) vaiPara('texto');
  const t = $('texto'); fechaPasso(); t.focus({ preventScroll: true }); t.setSelectionRange(a, b);
  if (!document.execCommand('insertText', false, novo)) { t.setRangeText(novo, a, b, 'end'); t.dispatchEvent(new Event('input')); }
  if (movel.matches && dedo.matches) t.blur(); // sem isto o teclado tapava o resultado
  fechaPasso();
}

// ---------- telemóvel: uma parte de cada vez
const movel = matchMedia('(max-width:679px)'), dedo = matchMedia('(pointer:coarse)');
function vaiPara(v) {
  document.body.dataset.vista = v;
  for (const b of $('separadores').children) if (b.dataset.ir === v) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  if (movel.matches) { scrollTo(0, 0); if (v === 'texto') analisaTexto(); }
}
function fechaMenu() { $('menu').classList.remove('aberto'); $('b-menu').setAttribute('aria-expanded', 'false'); }

// ---------- resultados
let maximo = 60;
function procura(w, porque = '') { w = F.limpa(w); if (!w) return; $('palavra').value = w; $('q-rimas').textContent = `Rimas com «${w}»`; $('porque').textContent = porque; escolhida = null; maximo = 60; mostra(); }
function passa(p, comum = 27) {
  const s = +$('f-sil').value, t = $('f-tipo').value;
  return (!s || (s === 4 ? p.silabas >= 4 : p.silabas === s)) && (!t || p.classes.has(t)) && (!$('f-comuns').checked || p.z >= comum);
}
const fichas_ = (l, par, segunda) => el('div', { className: 'grupo' }, ...l.map(p => {
  const b = el('button', { textContent: p.w, onclick: () => escolhe(p, segunda) });
  if (escolhida && escolhida.w === p.w) b.setAttribute('aria-pressed', 'true');
  if (par && motor.rimam(p.w, par) === 'sim') b.className = 'rima';
  return b;
}));
// ---------- ideias: palavras com um sentido, a rimar
let sentidos = null, quantas = 12;
function abreSentidos() {
  return (sentidos ||= fetch('dados/sentidos.bin').then(r => { if (!r.ok) throw new Error('sentidos'); return r.arrayBuffer(); }).then(b => motor.ligaSentidos(b)).catch(e => { sentidos = null; throw e; }));
}
// Uma palavra com vários sentidos (ramo): escolhe o que combina com os versos, e deixa trocar.
const sentidoDe = new Map(); // o que foi escolhido à mão, por palavra
function sentidoEscolhido(t, i) {
  const s = $('s-' + i), w = t.toLowerCase(), { lista, certo } = t && !/\s/.test(t) ? motor.sentidosNoTexto(w, atual().texto) : { lista: [], certo: null };
  s.hidden = !lista.length; if (!lista.length) return null;
  const v = sentidoDe.has(w) ? lista.find(x => x.nomes[0] === sentidoDe.get(w)) || null : certo;
  s.replaceChildren(el('option', { value: '', textContent: 'Sentido: todos' }), ...lista.map(x => el('option', { value: x.nomes[0], textContent: x.nomes.slice(0, 3).join(', ') })));
  s.value = v ? v.nomes[0] : '';
  s.onchange = () => { sentidoDe.set(w, s.value); quantas = 12; mostra(); };
  return v;
}
function mostraIdeias(r) {
  const [x, y, com] = ['d-1', 'd-2', 'd-rima'].map(i => $(i).value.trim());
  if (!x) $('s-1').hidden = true; if (!y) $('s-2').hidden = true;
  if (!x && !y) return r.replaceChildren(el('p', { textContent: 'Escreve uma ideia, por exemplo «cansado». Com duas, aparecem palavras de uma que rimam com palavras da outra.' }));
  if (!motor.temSentidos) {
    r.replaceChildren(el('p', { textContent: 'A abrir as ideias…' }));
    abreSentidos().then(mostra, () => r.replaceChildren(el('p', { textContent: 'Não foi possível abrir as ideias. Confirma a ligação à internet e carrega em Procurar.' })));
    return;
  }
  const saida = [], ids = [x, y].map((t, i) => t && { t, campo: ['d-1', 'd-2'][i], ...motor.ideia(t, sentidoEscolhido(t, i + 1)) }).filter(Boolean);
  const corrige = (w, campo) => {
    const s = motor.parecida(w), p = el('p', {}, `Não conheço «${w}». `);
    if (s) p.append('Querias dizer ', el('button', { textContent: s, className: 'rima', onclick: () => { $(campo).value = $(campo).value.toLowerCase().replace(w, s); mostra(); } }), '?');
    saida.push(p);
  };
  for (const i of ids) i.falta.forEach(w => corrige(w, i.campo));
  const boas = ids.filter(i => i.lista.length), vale = p => passa(p, 20);
  if (com) {
    // qualquer palavra serve de rima, mesmo inventada
    const alvos = F.limpa(com.split(/\s+/).pop()), grau = { sim: [], quase: [] };
    const notas = new Map();
    for (const i of boas) for (const { p, n } of i.lista) if (vale(p) && p.w !== alvos) notas.set(p, Math.max(n, notas.get(p) || 0));
    for (const [p] of [...notas].sort((a, b) => b[1] - a[1])) grau[motor.rimam(p.w, alvos)]?.push(p);
    if (grau.sim.length) saida.push(el('h3', { textContent: `Rimam com «${alvos}»` }), fichas_(grau.sim.slice(0, 60)));
    if (grau.quase.length) saida.push(el('h3', { textContent: 'Quase rimam' }), fichas_(grau.quase.slice(0, 24)));
    if (boas.length && !grau.sim.length) saida.push(el('p', { textContent: `Nenhuma palavra desta ideia rima bem com «${alvos}». Experimenta outra ideia parecida${$('f-comuns').checked ? ' ou tira «Só palavras comuns», nos Filtros' : ''}.` }));
  } else if (boas.length) {
    const [a, b] = boas, gs = motor.cruza(a.lista, b && b.lista, vale);
    if (gs.length) saida.push(el('h3', { textContent: b ? `«${a.t}» a rimar com «${b.t}»` : `Palavras de «${a.t}» que rimam entre si` }));
    for (const g of gs.slice(0, quantas)) saida.push(b
      ? el('div', { className: 'cruza' }, el('span', { className: 'nota', textContent: a.t }), fichas_(g.a.slice(0, 8)), el('span', { className: 'nota', textContent: b.t }), fichas_(g.b.slice(0, 8), null, true))
      : el('div', { className: 'cruza', style: 'grid-template-columns:1fr' }, fichas_(g.a.slice(0, 10))));
    if (gs.length > quantas) saida.push(el('button', { textContent: 'Mostrar mais', onclick: () => { quantas += 24; mostra(); } }));
    if (!b) saida.push(el('h3', { textContent: `Outras palavras ligadas a «${a.t}»` }), fichas_(a.lista.map(i => i.p).filter(vale).slice(0, 40)));
    else if (!gs.length) saida.push(el('p', { textContent: 'Não encontrei rimas entre estas duas ideias. Experimenta palavras parecidas.' }));
  }
  r.replaceChildren(...saida);
}
function mostra() {
  $('a-rimas').setAttribute('aria-selected', aba === 'rimas'); $('a-sin').setAttribute('aria-selected', aba === 'sin'); $('a-ideias').setAttribute('aria-selected', aba === 'ideias');
  $('procura').hidden = aba === 'ideias'; $('ideias').hidden = aba !== 'ideias'; $('porque').hidden = aba === 'ideias';
  $('acao').hidden = !escolhida;
  if (!motor) return;
  const w = $('palavra').value, r = $('resultados');
  if (aba === 'ideias') return mostraIdeias(r);
  if (!w) { r.replaceChildren(el('p', { textContent: 'Toca numa palavra do texto ou escreve uma aqui.' })); return; }
  const saida = [];
  if (aba === 'rimas') {
    const g = motor.rimas(w);
    for (const [t, l, m] of [['Rimam', g.perfeitas, maximo], ['Quase rimam', g.quase, 24], ['Só as vogais rimam', g.toantes, 24]]) {
      const f = l.filter(passa); if (!f.length) continue;
      saida.push(el('h3', { textContent: `${t} (${f.length})` }), fichas_(f.slice(0, m)));
      if (t === 'Rimam' && f.length > m) saida.push(el('button', { textContent: 'Mostrar mais', style: 'margin-top:8px', onclick: () => { maximo += 120; mostra(); } }));
    }
  } else {
    // se a palavra está no fim do verso, destaca os sinónimos que mantêm a rima
    let par = null;
    if (alvo && F.limpa(alvo.w) === w) { const v = versos[alvo.linha]; if (v && v.u === alvo.w) { const j = v.par ?? v.com ?? versos.findIndex(x => x.com === alvo.linha); if (j >= 0 && versos[j]) par = versos[j].u; } }
    let algum = false;
    for (const g of motor.sinonimos(w)) {
      let f = g.palavras.filter(passa); if (!f.length) continue;
      if (par) f = [...f.filter(p => motor.rimam(p.w, par) === 'sim'), ...f.filter(p => motor.rimam(p.w, par) !== 'sim')];
      algum ||= par && motor.rimam(f[0].w, par) === 'sim';
      saida.push(el('h3', { textContent: `${g.cab} · ${g.classe}` }), fichas_(f.slice(0, 40), par));
    }
    if (algum) saida.unshift(el('p', { className: 'nota', textContent: `As palavras sublinhadas rimam com «${par}».` }));
  }
  if (!saida.length) saida.push(el('p', { textContent: $('f-comuns').checked || +$('f-sil').value || $('f-tipo').value ? 'Nada com estes filtros. Experimenta tirar «Só palavras comuns».' : 'Não encontrei nada para esta palavra.' }));
  r.replaceChildren(...saida);
}
function escolhe(p, segunda) {
  escolhida = p; mostra();
  const cs = [...p.classes].map(c => motor.NOMES[c]).filter(Boolean).join(', ');
  const t = $('texto');
  const bs = [];
  const troca = (w, a, b, fim) => el('button', { textContent: `Trocar «${w}»`, onclick: () => { const n = /^[A-ZÀ-Ý]/.test(w) ? p.w[0].toUpperCase() + p.w.slice(1) : p.w; fim(n); poeTexto(n, a, b); escolhida = null; mostra(); } });
  if (alvo && t.value.slice(alvo.a, alvo.b) === alvo.w) bs.push(troca(alvo.w, alvo.a, alvo.b, () => { alvo = null; }));
  // nas ideias também dá para trocar a palavra do outro verso
  if (aba === 'ideias' && parIdeia && versos[parIdeia.linha]?.u === parIdeia.w) {
    const a = inicioVerso(parIdeia.linha) + versos[parIdeia.linha].l.lastIndexOf(parIdeia.w);
    bs[segunda ? 'unshift' : 'push'](troca(parIdeia.w, a, a + parIdeia.w.length, n => { if (alvo && a < alvo.a) { const d = n.length - parIdeia.w.length; alvo.a += d; alvo.b += d; } parIdeia = null; }));
  }
  if (bs.length) bs[0].className = 'forte';
  bs.push(el('button', { textContent: 'Inserir no cursor', onclick: () => { const c = t.selectionStart, antes = t.value[c - 1]; poeTexto((antes && /[^\s—(«]/.test(antes) ? ' ' : '') + p.w, c, t.selectionEnd); escolhida = null; mostra(); } }),
    el('button', { textContent: 'Ver rimas', onclick: () => { aba = 'rimas'; procura(p.w); } }), el('button', { textContent: 'Ver sinónimos', onclick: () => { aba = 'sin'; procura(p.w); } }));
  $('acao').replaceChildren(el('p', {}, el('strong', { textContent: p.w }), ` · ${p.silabas} ${p.silabas === 1 ? 'sílaba' : 'sílabas'}${cs ? ' · ' + cs : ''}`), el('div', { className: 'linha' }, ...bs));
  $('acao').hidden = false;
}

// ---------- livros e ficheiros
function listaLivros() {
  const l = [...livros.values()].sort((a, b) => b.atualizado - a.atualizado);
  $('lista').replaceChildren(...(l.length ? l.map(x => el('div', {}, el('button', { textContent: (x.id === livro.id ? '● ' : '') + (x.titulo || 'Sem título'), onclick: () => abre(x) }), el('button', { textContent: 'Apagar', 'aria-label': 'Apagar ' + x.titulo, onclick: () => apagaLivro(x) }))) : [el('p', { textContent: 'Ainda não guardaste nenhum livro. O exemplo é guardado assim que o alterares.' })]));
}
async function abre(l) { await grava(); if (sujo) return diz('O livro atual ainda não está guardado.'); livro = copia(l); pag = 0; tudo(); listaLivros(); $('estado').textContent = ''; }
async function apagaLivro(x) {
  if (x.id === livro.id) { clearTimeout(relogio); sujo = false; }
  try { await fila; await loja.apaga(x.id); } catch { return diz('Não foi possível apagar.'); }
  livros.delete(x.id);
  if (x.id === livro.id) { const r = [...livros.values()][0]; livro = r ? copia(r) : EXEMPLO(); pag = 0; tudo(); }
  listaLivros();
  diz('Livro apagado.', 'Anular', async () => { await grava(); livro = copia(x); pag = 0; mudou(); tudo(); });
}
async function guardaFicheiro(nome, texto, tipo) {
  if (noClaude) {
    const d = await fichas;
    if (!d) return diz('Aqui não é possível descarregar ficheiros.');
    try { await d.save({ filename: nome, data: texto }); } catch (e) { if (e.code !== 'declined') diz('Não foi possível descarregar o ficheiro.'); }
    return;
  }
  const u = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = el('a', { href: u, download: nome }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
const nomeFicheiro = () => (livro.titulo || 'livro').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').toLowerCase();
const paraDados = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function comImagens() { // imagens dentro do próprio ficheiro
  const l = copia(livro);
  for (const p of l.paginas) if (/^blob:/.test(p.imagem)) { const r = await fetch(urlImagem(p.imagem)); if (!r.ok) throw new Error('imagem'); p.imagem = await paraDados(await r.blob()); }
  return l;
}
async function guardaImagem(blob) {
  if (noClaude) { const a = await acervo; if (a) return 'blob:' + (await a.upload(blob)).id; }
  return paraDados(blob);
}
async function reduz(f) {
  const u = URL.createObjectURL(f);
  try {
    const i = new Image(); i.src = u; await i.decode();
    const k = Math.min(1, 2400 / Math.max(i.naturalWidth, i.naturalHeight)), c = el('canvas', { width: Math.round(i.naturalWidth * k), height: Math.round(i.naturalHeight * k) });
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
    return { dim: validaDim({ l: i.naturalWidth * PONTO, a: i.naturalHeight * PONTO }), blob: await new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('imagem'))), 'image/jpeg', .86)) };
  } finally { URL.revokeObjectURL(u); }
}
async function imprimir() {
  try {
    await completa();
    const guardado = livro, l = await comImagens();
    livro = l; let corpo; const folhas = [];
    try { corpo = [l.paginas[0], ...l.paginas].map((p, i) => {
        const e = desenha(p, !i), m = medidas(p), t = `${m.l.toFixed(2)}mm ${m.a.toFixed(2)}mm`; // cada folha com o tamanho da sua página
        if (!folhas.includes(t)) folhas.push(t);
        e.style.cssText += `;page:f${folhas.indexOf(t)};width:${m.l.toFixed(2)}mm;height:${(m.a - .1).toFixed(2)}mm`;
        return e.outerHTML;
      }).join('\n'); } finally { livro = guardado; }
    const css = await (await fetch('estilo.css')).text(), so = css.slice(css.indexOf('.pagina{'), css.indexOf('#palco{'));
    const tit = el('i', { textContent: l.titulo || 'Livro' }).innerHTML;
    await guardaFicheiro(nomeFicheiro() + '.html', `<!DOCTYPE html><html lang="pt-PT"><meta charset="utf-8"><title>${tit}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Grandstander:wght@600;700&family=Lora:wght@500&family=Patrick+Hand&display=block"><style>@page{size:${folhas[0]};margin:0}${folhas.map((t, i) => `@page f${i}{size:${t};margin:0}`).join('')}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0}${so}.pagina{aspect-ratio:auto;border-radius:0;break-after:page}.pagina:last-child{break-after:auto}</style>${corpo}</html>`, 'text/html');
  } catch { diz('Não foi possível preparar o ficheiro.'); }
}

// ---------- importar
const I = window.Importar;
let lidas = [], tarefa = null;
function passoImportar(t) { $('i-passo').textContent = t; if (t) $('i-passo').scrollIntoView({ block: 'nearest' }); }
function mostraOrigem() { $('i-origem').hidden = false; $('i-revisao').hidden = true; }
function mostraRevisao(titulo, ps, nota) {
  lidas = ps; $('i-titulo').value = titulo; $('i-origem').hidden = true; $('i-revisao').hidden = false; passoImportar(nota);
  const conta = () => { const n = lidas.filter(p => p.incluir).length; $('i-cria').disabled = $('i-junta').disabled = !n; $('i-cria').textContent = n === 1 ? 'Criar livro com 1 página' : `Criar livro com ${n} páginas`; };
  $('i-paginas').replaceChildren(...ps.map((p, i) => {
    const f = el('div', { className: 'folha' + (p.incluir ? '' : ' sai') });
    const inc = el('input', { type: 'checkbox', checked: p.incluir, onchange: () => { p.incluir = inc.checked; f.classList.toggle('sai', !p.incluir); conta(); } });
    const l = el('div', { className: 'linha' }, el('label', {}, inc, `Página ${i + 1}`));
    if (p.tela) {
      p.tela.className = p.usarImagem ? '' : 'sai';
      const im = el('input', { type: 'checkbox', checked: p.usarImagem, onchange: () => { p.usarImagem = im.checked; p.tela.className = im.checked ? '' : 'sai'; } });
      l.append(el('label', {}, im, 'Usar imagem'));
    }
    if (p.capa) l.append(el('span', { className: 'nota', textContent: 'É a capa: o texto ficou como título.' }));
    if (p.lido) l.append(el('span', { className: 'nota', textContent: 'Texto lido na imagem: confirma se está certo.' }));
    const t = el('textarea', { value: p.texto, rows: Math.min(12, Math.max(4, p.texto.split('\n').length + 1)), oninput: () => { p.texto = t.value; }, 'aria-label': `Texto da página ${i + 1}` });
    f.append(l, p.tela || el('span', { className: 'nota', textContent: 'Sem imagem' }), t);
    return f;
  }));
  conta(); $('importar').scrollTop = 0;
}
function importaTexto(bruto, nome) {
  const r = I.divideTexto(bruto, $('i-modo').value);
  if (!r.paginas.length) return passoImportar('Não há texto para importar.');
  mostraRevisao(r.titulo || nome, r.paginas.map(texto => ({ texto, incluir: true })), '');
}
async function importaFicheiro(f) {
  if (!f || tarefa) return;
  const nome = f.name.replace(/\.[^.]+$/, '').slice(0, 90), pdf = /\.pdf$/i.test(f.name) || f.type === 'application/pdf';
  if (!pdf && !/\.(txt|md|text)$/i.test(f.name) && !/^text\//.test(f.type)) return passoImportar('Só consigo abrir PDF e ficheiros de texto (.txt). De um documento Word, copia o texto e cola-o aqui.');
  const sinal = tarefa = { parar: false };
  try {
    const buf = await f.arrayBuffer();
    if (!pdf) { $('i-texto').value = I.descodifica(buf); return importaTexto($('i-texto').value, nome); }
    $('i-origem').hidden = true; passoImportar('A abrir o PDF…');
    await importaPdf(buf, nome, sinal);
  } catch (e) {
    if (sinal.parar) return;
    mostraOrigem(); passoImportar(e && e.name === 'PasswordException' ? 'Este PDF tem palavra-passe. Guarda uma versão sem ela e tenta de novo.' : 'Não consegui abrir este ficheiro.');
  } finally { if (tarefa === sinal) tarefa = null; }
}
async function importaPdf(buf, nome, sinal) {
  const r = await I.lePdf(buf, (i, n, ler) => passoImportar(ler ? `Página ${i} de ${n}: a reconhecer o texto da imagem…` : `A ler a página ${i} de ${n}…`), sinal);
  if (!r || sinal.parar) return;
  const notas = [];
  if (r.semOcr) notas.push(`Não foi possível reconhecer o texto em ${r.semOcr} ${r.semOcr === 1 ? 'página' : 'páginas'}: escreve-o tu.`);
  if (r.cortadas) notas.push(`Só li as primeiras 200 páginas; ficaram ${r.cortadas} de fora.`);
  mostraRevisao(r.titulo || nome, r.paginas, notas.join(' '));
}
async function importaDocs(link) {
  if (tarefa) return;
  if (noClaude) return passoImportar('Aqui não dá para abrir links. No Google Docs, usa Ficheiro → Transferir → PDF e escolhe esse ficheiro.');
  const url = I.linkDocs(link);
  if (!url) return passoImportar(/docs\.google\.com\/document\/d\/e\//.test(link) ? 'Este é o link de «Publicar na Web». Usa o link do botão Partilhar.' : 'Isto não é um link de um documento do Google Docs.');
  const corte = new AbortController(), sinal = tarefa = { parar: false, corta: () => corte.abort() };
  $('i-origem').hidden = true; passoImportar('A abrir o documento…');
  try {
    const { nome, buf } = await I.leDocs(url, 'html', corte.signal);
    const { texto, imagens } = I.htmlParaTexto(I.descodifica(buf));
    if (sinal.parar) return;
    // com imagens usa o PDF do documento, que diz o que está em cada página
    if (imagens) { const p = await I.leDocs(url, 'pdf', corte.signal); if (!sinal.parar) await importaPdf(p.buf, nome, sinal); return; }
    $('i-texto').value = texto; importaTexto(texto, nome);
    if (!texto) mostraOrigem();
  } catch {
    if (sinal.parar) return;
    mostraOrigem(); passoImportar(navigator.onLine ? 'Não consegui abrir este documento. No Google Docs, carrega em Partilhar e, em «Acesso geral», escolhe «Qualquer pessoa com o link». Depois tenta de novo.' : 'Sem ligação à internet.');
  } finally { if (tarefa === sinal) tarefa = null; }
}
async function terminaImportar(novo) {
  await grava(); if (novo && sujo) return passoImportar('O livro atual ainda não está guardado. Tenta de novo daqui a pouco.');
  const ps = lidas.filter(p => p.incluir), destino = livro, novas = [];
  if (!novo && destino.paginas.length + ps.length > 300) return passoImportar('Um livro pode ter até 300 páginas.');
  $('i-cria').disabled = $('i-junta').disabled = true;
  let falhas = 0;
  for (const [i, p] of ps.entries()) {
    const n = { ...paginaNova('branco'), texto: p.texto.trim().slice(0, 8000) };
    if (p.tela && p.usarImagem) {
      passoImportar(`A guardar a imagem ${i + 1} de ${ps.length}…`);
      try { n.imagem = await guardaImagem(await new Promise((ok, no) => p.tela.toBlob(b => (b ? ok(b) : no(new Error('imagem'))), 'image/jpeg', .86))); n.pos = validaPos(p.pos); n.estilo = p.estilo || 'claro'; n.dim = validaDim(p.dim); } catch { falhas++; }
    }
    novas.push(n);
  }
  if (novo) { livro = { ...EXEMPLO(), titulo: $('i-titulo').value.trim() || 'Livro importado', autor: '', paginas: novas }; pag = 0; }
  else { livro = destino; pag = livro.paginas.length; livro.paginas.push(...novas); }
  mudou(); tudo(); $('importar').close();
  diz(falhas ? `Importado, mas ${falhas} ${falhas === 1 ? 'imagem não ficou guardada' : 'imagens não ficaram guardadas'}.` : novo ? 'Livro importado.' : 'Páginas juntas ao livro.');
}

// ---------- leitor
let vista = 0;
function abreLeitor() {
  $('rolo').replaceChildren(...[desenha({ ...livro.paginas[0] }, true), ...livro.paginas.map(p => desenha(p))].map(p => el('div', {}, p)));
  $('leitor').hidden = false; $('rolo').style.scrollBehavior = 'auto'; mostraVista(pag ? pag + 1 : 0); $('rolo').style.scrollBehavior = ''; $('rolo').focus();
}
function mostraVista(i) { vista = Math.max(0, Math.min(i, livro.paginas.length)); $('rolo').scrollLeft = vista * $('rolo').clientWidth; rotulo(); }
function rotulo() { $('l-pag').textContent = vista ? `Página ${vista} de ${livro.paginas.length}` : 'Capa'; $('l-ant').disabled = !vista; $('l-seg').disabled = vista === livro.paginas.length; }
function fechaLeitor() { window.speechSynthesis?.cancel(); if (document.fullscreenElement) document.exitFullscreen(); $('leitor').hidden = true; vai(Math.max(0, vista - 1)); $('b-ver').focus(); }
const voz = () => (window.speechSynthesis?.getVoices() || []).sort((a, b) => /PT$/i.test(b.lang) - /PT$/i.test(a.lang)).find(v => /^pt/i.test(v.lang));

// ---------- ligações
$('cores').append(...Object.entries(CORES).map(([k, [c]]) => { const b = el('button', { title: NOMES_COR[k], 'aria-label': NOMES_COR[k], onclick: () => { atual().cor = k; redesenha(); } }); b.dataset.cor = k; b.style.background = c; return b; }));
$('texto').addEventListener('input', () => { atual().texto = $('texto').value; mudou(); desenhaPagina(); const v = $('tiras').children[pag]?.querySelector('.verso'); if (v) { v.textContent = atual().texto; v.hidden = !atual().texto.trim(); } analisaTexto(); });
$('texto').addEventListener('scroll', () => { $('fundo').scrollLeft = $('texto').scrollLeft; });
for (const e of ['click', 'keyup']) $('texto').addEventListener(e, segueCursor);
// No telemóvel, manter o dedo numa palavra seleciona-a sem haver clique.
let ultimaSelecao = '', esperaSelecao = 0;
function olhaSelecao() {
  clearTimeout(esperaSelecao);
  const t = $('texto'), s = t.value.slice(t.selectionStart, t.selectionEnd), k = s && `${pag}|${t.selectionStart}|${s}`;
  if (k === ultimaSelecao) return;
  ultimaSelecao = k;
  if (s.trim() && !s.trim().includes('\n')) segueCursor({ type: 'click' });
}
document.addEventListener('selectionchange', () => { if (document.activeElement === $('texto')) { clearTimeout(esperaSelecao); esperaSelecao = setTimeout(olhaSelecao, 120); } });
$('titulo').oninput = () => { livro.titulo = $('titulo').value; mudou(); };
$('autor').oninput = () => { livro.autor = $('autor').value; mudou(); };
$('esquema').onchange = () => { livro.esquema = $('esquema').value; mudou(); analisaTexto(); };
$('letra').onchange = () => { livro.letra = $('letra').value; redesenha(); };
$('tamanho').oninput = () => { livro.tamanho = +$('tamanho').value; redesenha(); };
// definições: o mesmo controlo para o livro (dl) e para a página (dp)
// As medidas guardam-se em milímetros; mostram-se em cm ou em píxeis (a 300 por polegada).
const emPx = () => livro.unidade === 'px', dono = k => (k === 'dl' ? livro : atual());
const mostraMedida = (v, px = emPx()) => (px ? String(Math.round(v / PONTO)) : (v / 10).toFixed(1).replace('.0', ''));
const leMedida = c => +$(c).value * (emPx() ? PONTO : 10);
const par = (l, a, px) => `${mostraMedida(l, px)} × ${mostraMedida(a, px)} ${px ? 'px' : 'cm'}`.replaceAll('.', ',');
const dentro = v => v >= 10 && v <= 1000;
function mostraDefs() {
  const px = emPx(), poe = (c, v) => { if (document.activeElement !== $(c)) $(c).value = mostraMedida(v); };
  $('d-unidade').value = livro.unidade;
  for (const u of document.querySelectorAll('#defs .uni')) u.textContent = px ? 'px' : 'cm';
  for (const c of ['dl-l', 'dl-a', 'dp-l', 'dp-a', 'di-l']) $(c).step = px ? 1 : .1;
  for (const k of ['dl', 'dp']) {
    const f = dono(k).formato || '', m = MEDIDA.exec(f);
    $(k + '-formato').value = m ? 'medida' : f; $(k + '-medida').hidden = !m;
    if (m) { poe(k + '-l', +m[1]); poe(k + '-a', +m[2]); }
  }
  const m = medidas(atual());
  $('dp-tit').textContent = `Só a página ${pag + 1}`; $('d-ajuste').value = livro.ajuste;
  $('d-final').textContent = `A página ${pag + 1} fica com ${par(m.l, m.a, px)}, ou ${par(m.l, m.a, !px)}.`;
  const n = daImagem(atual()), g = lugarImagem(atual()); $('d-imagem').hidden = !n; $('di-tit').textContent = `Imagem da página ${pag + 1}`;
  if (n) { poe('di-l', g.w * m.l / 100); $('di-a').textContent = `× ${mostraMedida(g.h * m.a / 100).replace('.', ',')} ${px ? 'px' : 'cm'}. Original: ${par(n.l, n.a, px)}.`; }
}
const medida = (l, a) => `${+l.toFixed(2)}x${+a.toFixed(2)}`;
$('d-unidade').onchange = () => { livro.unidade = $('d-unidade').value; mudou(); mostraDefs(); };
for (const k of ['dl', 'dp']) {
  $(k + '-formato').onchange = () => {
    const v = $(k + '-formato').value, m = medidas(atual()), l = x => Math.min(1000, Math.max(10, x));
    dono(k).formato = v === 'medida' ? medida(l(m.l), l(m.a)) : v; redesenha(); mostraDefs();
  };
  for (const c of [k + '-l', k + '-a']) {
    $(c).oninput = () => { const l = leMedida(k + '-l'), a = leMedida(k + '-a'); if (dentro(l) && dentro(a)) { dono(k).formato = medida(l, a); redesenha(); mostraDefs(); } };
    $(c).onblur = mostraDefs;
  }
}
$('d-ajuste').onchange = () => { livro.ajuste = $('d-ajuste').value; redesenha(); mostraDefs(); };
$('di-l').oninput = () => { const l = leMedida('di-l'); if (l >= 5 && l <= 2000) { larguraImagem(atual(), l / medidas(atual()).l * 100); redesenha(); mostraDefs(); } };
$('di-l').onblur = mostraDefs;
$('di-original').onclick = () => { larguraImagem(atual(), daImagem(atual()).l / medidas(atual()).l * 100); redesenha(); mostraDefs(); };
$('b-defs').onclick = () => { mostraDefs(); $('defs').showModal(); }; $('d-fecha').onclick = () => $('defs').close();
$('estilo').onchange = () => { atual().estilo = $('estilo').value; redesenha(); };
$('b-repoe').onclick = () => { const p = atual(), a = p.pos; p.pos = null; redesenha(); diz('O texto voltou ao lugar habitual.', 'Anular', () => { p.pos = a; redesenha(); }); };
$('b-repoe-img').onclick = () => { const p = atual(), a = p.img; p.img = null; redesenha(); diz('A imagem voltou ao lugar habitual.', 'Anular', () => { p.img = a; redesenha(); }); };
$('b-ant').onclick = () => vai(pag - 1); $('b-seg').onclick = () => vai(pag + 1);
const move = d => { const [p] = livro.paginas.splice(pag, 1); insere(p, pag + d); };
$('b-esq').onclick = () => move(-1); $('b-dir').onclick = () => move(1);
$('b-dup').onclick = () => insere({ ...atual(), id: novoId() }, pag + 1);
$('b-apaga').onclick = () => {
  const l = livro.id, i = pag, [p] = livro.paginas.splice(i, 1), unica = !livro.paginas.length;
  if (unica) livro.paginas.push(paginaNova(p.cor));
  mudou(); vai(i);
  diz('Página apagada.', 'Anular', () => { if (livro.id === l) { if (unica && !atual().texto) livro.paginas.pop(); insere(p, i); } });
};
$('f-imagem').onchange = async e => {
  const f = e.target.files[0], p = atual(); e.target.value = ''; if (!f) return;
  diz('A pôr a imagem…');
  try { const r = await reduz(f); p.imagem = await guardaImagem(r.blob); p.dim = r.dim; p.img = null; redesenha(); $('aviso').hidden = true; } catch { diz('Não foi possível usar esta imagem. Experimenta um JPG ou PNG.'); }
};
$('b-tira-img').onclick = () => { const p = atual(), i = p.imagem; p.imagem = ''; redesenha(); diz('Imagem retirada.', 'Anular', () => { p.imagem = i; redesenha(); }); };
$('b-livros').onclick = () => { $('gaveta').hidden = !$('gaveta').hidden; $('b-livros').setAttribute('aria-expanded', !$('gaveta').hidden); };
$('b-novo').onclick = async () => { await grava(); if (sujo) return diz('O livro atual ainda não está guardado.'); livro = { ...EXEMPLO(), titulo: 'Livro novo', autor: '', paginas: [paginaNova()] }; pag = 0; mudou(); tudo(); $('titulo').select(); };
$('b-texto').onclick = async () => { try { await navigator.clipboard.writeText([livro.titulo, ...livro.paginas.map(p => p.texto)].join('\n\n')); diz('Texto copiado.'); } catch { diz('Não foi possível copiar.'); } };
$('b-copia').onclick = async () => { try { await guardaFicheiro(nomeFicheiro() + '.json', JSON.stringify(await comImagens()), 'application/json'); } catch { diz('Não foi possível preparar a cópia.'); } };
$('b-imprimir').onclick = imprimir;
$('f-abrir').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  await grava(); if (sujo) return diz('O livro atual ainda não está guardado.');
  try {
    const l = valida(JSON.parse(await f.text())); l.id = novoId();
    if (noClaude) for (const p of l.paginas) if (/^data:/.test(p.imagem)) { const [c, b] = p.imagem.split(','); p.imagem = await guardaImagem(new Blob([Uint8Array.from(atob(b), x => x.charCodeAt(0))], { type: c.slice(5, -7) })); }
    livro = l; pag = 0; mudou(); tudo(); diz('Livro aberto.');
  } catch { diz('Este ficheiro não é uma cópia de um livro.'); }
};
$('b-importar').onclick = () => { mostraOrigem(); passoImportar(''); $('importar').showModal(); };
$('i-fecha').onclick = () => $('importar').close();
$('importar').addEventListener('close', () => { if (tarefa) { tarefa.parar = true; tarefa.corta?.(); } tarefa = null; lidas = []; $('i-paginas').replaceChildren(); });
$('i-ficheiro').onchange = e => { const f = e.target.files[0]; e.target.value = ''; importaFicheiro(f); };
$('importar').addEventListener('dragover', e => e.preventDefault());
$('importar').addEventListener('drop', e => { e.preventDefault(); if (!$('i-origem').hidden) importaFicheiro(e.dataTransfer.files[0]); });
$('i-continua').onclick = () => (I.linkDocs($('i-texto').value) ? importaDocs($('i-texto').value) : importaTexto($('i-texto').value, ''));
$('i-docs').hidden = noClaude; $('i-docs').onsubmit = e => { e.preventDefault(); importaDocs($('i-link').value); };
$('i-volta').onclick = () => { mostraOrigem(); passoImportar(''); };
$('i-cria').onclick = () => terminaImportar(true); $('i-junta').onclick = () => terminaImportar(false);
$('procura').onsubmit = e => { e.preventDefault(); if (dedo.matches) $('palavra').blur(); procura($('palavra').value); };
$('a-rimas').onclick = () => { aba = 'rimas'; escolhida = null; mostra(); }; $('a-sin').onclick = () => { aba = 'sin'; escolhida = null; mostra(); }; $('a-ideias').onclick = abreIdeias;
$('ideias').onsubmit = e => { e.preventDefault(); if (parIdeia && $('d-2').value.trim() !== parIdeia.w.toLowerCase()) parIdeia = null; if (dedo.matches) document.activeElement.blur(); escolhida = null; quantas = 12; mostra(); };
for (const i of ['f-sil', 'f-tipo', 'f-comuns']) $(i).onchange = mostra;
$('b-ver').onclick = abreLeitor; $('l-fecha').onclick = fechaLeitor; $('l-ant').onclick = () => mostraVista(vista - 1); $('l-seg').onclick = () => mostraVista(vista + 1);
// rodar o telemóvel muda a largura: fica na mesma página
let largo = 0;
function acertaVista() { const r = $('rolo'); if ($('leitor').hidden || r.clientWidth === largo) return; largo = r.clientWidth; r.style.scrollBehavior = 'auto'; r.scrollLeft = vista * largo; r.style.scrollBehavior = ''; }
new ResizeObserver(acertaVista).observe($('rolo'));
$('rolo').addEventListener('scrollend', () => { if ($('rolo').clientWidth !== largo) return acertaVista(); vista = Math.round($('rolo').scrollLeft / $('rolo').clientWidth); rotulo(); });
$('l-cheio').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $('leitor').requestFullscreen?.()?.catch(() => diz('O ecrã inteiro não está disponível aqui.')));
$('l-ler').onclick = () => { const s = speechSynthesis; if (s.speaking) return s.cancel(); const f = new SpeechSynthesisUtterance(vista ? livro.paginas[vista - 1].texto : livro.titulo); f.voice = voz(); f.lang = f.voice.lang; f.rate = .9; s.speak(f); };
const vozes = () => { $('l-ler').hidden = !voz(); }; vozes(); window.speechSynthesis?.addEventListener?.('voiceschanged', vozes);
addEventListener('keydown', e => {
  if ($('leitor').hidden) return;
  if (e.key === 'Escape') fechaLeitor();
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mostraVista(vista + (e.key === 'ArrowRight' ? 1 : -1)); }
});
for (const b of $('separadores').children) b.onclick = () => vaiPara(b.dataset.ir);
$('q-rimas').onclick = () => { aba = 'rimas'; escolhida = null; mostra(); vaiPara('palavras'); };
$('q-sin').onclick = () => { aba = 'sin'; escolhida = null; mostra(); vaiPara('palavras'); };
$('q-ideias').onclick = () => { abreIdeias(); vaiPara('palavras'); };
$('b-menu').onclick = () => $('b-menu').setAttribute('aria-expanded', $('menu').classList.toggle('aberto'));
document.addEventListener('click', e => { if (!e.target.closest('#b-menu') && (!e.target.closest('#menu') || e.target.closest('button'))) fechaMenu(); });
vaiPara('pagina');
$('b-desfaz').onclick = desfaz; $('b-refaz').onclick = refaz;
addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
  const k = e.key.toLowerCase(), f = k === 'z' ? (e.shiftKey ? refaz : desfaz) : k === 'y' && !e.shiftKey ? refaz : null;
  // a procura e a janela de importar ficam com o anular do próprio browser
  if (!f || !$('leitor').hidden || $('importar').open || e.target.closest?.('#procura,#ideias')) return;
  e.preventDefault(); f();
});
addEventListener('visibilitychange', () => { if (document.hidden) grava(); });

// ---------- arranque
async function dicionario() {
  const total = 5.7e6; let lido = 0;
  const le = async u => {
    const r = await fetch(u); if (!r.ok) throw new Error(u);
    const l = r.body.getReader(), d = new TextDecoder(); let s = '';
    for (;;) { const { done, value } = await l.read(); if (done) return s + d.decode(); lido += value.length; s += d.decode(value, { stream: true }); $('progresso').textContent = Math.min(99, Math.round(lido / total * 100)) + '%'; }
  };
  try {
    const [a, b] = await Promise.all([le('dados/lexico.csv'), le('dados/sinonimos.csv')]);
    await new Promise(r => setTimeout(r, 20));
    motor = window.Motor.cria(a, b);
    analisaTexto();
    if ($('palavra').value) mostra(); else procura(versos.find(v => v.u)?.u || 'gato', 'Toca numa palavra do texto para a procurar');
  } catch { $('resultados').replaceChildren(el('p', { textContent: location.protocol === 'file:' ? 'Para abrir o dicionário, inicia o programa como explica o ficheiro README.' : 'O dicionário não abriu. Recarrega a página para tentar de novo.' })); }
}
const comeca = d => {
  if (d && d.livro) try { livro = valida(d.livro); pag = Math.min(d.pag | 0, livro.paginas.length - 1); sujo = !!d.sujo; } catch { /* começa de novo */ }
  tudo(); mostra(); listaLivros(); dicionario();
  escolheLoja().then(async l => { await l.ouve(recebe); loja = l; if (sujo) mudou(); listaLivros(); }).catch(() => { $('estado').textContent = 'Não foi possível abrir os livros guardados. Descarrega uma cópia do que escreveres.'; });
};
const quente = window.claude?.hot;
quente?.snapshot?.(() => ({ livro, pag, sujo }));
if (quente?.ready) quente.ready(comeca); else comeca(quente?.data);
}
