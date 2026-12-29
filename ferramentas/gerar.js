// Junta dicionário (formas e classes), frequências, pronúncia e sinónimos em dois ficheiros compactos.
const fs = require('fs'), path = require('path');
const F = require('../fonetica.js');
const [, , src, dst] = process.argv;
const ler = f => fs.readFileSync(path.join(src, f), 'utf8').split(/\r?\n/);

const PALAVRA = /^[a-zà-ÿ]+(-[a-zà-ÿ]+)*$/;
// Fora das sugestões de um livro infantil.
const FORA = /^(put[ao]s?|putinh|putari|merd|caralh|fod[aeiouêãõ]|fodi|cona(s|ça)?$|piça|picha|cabr(ão|ões|ona)|paneleir|broch(e|es|ista)|porn|sexo$|sexu|sex(y|os)|vagin|pénis|peni(s|an)|orgasm|masturb|prostitu|viol(ad|aç|ar|ou|a$|am$|e$|em$)|punhet|tesã|tesud|bordel|bordéi|erótic|erec|ejacul|esperm|vulva|clitóri|sodom|incest|pedófil|estupr|suicíd|suicid|genocíd|nazi|heroína$|cocaín|droga|drogad|escroto|cagalh|cag(ar|ou|ad)|bunda|boceta|buceta|viad|bicha$|bichas$|preservativ|testícul|tortur|decapit|estrangul|assassin|orgi(a|as|ast|ác)|trafic|tráfico|mij|copul|cópula|fornic|erot|lascív|libid|bacana(l|is)$|coit(o|os|al)$|genita|prostíb|vibrador(es)?$|camisinha|haxixe|maconh|marijuan|overdose|esquartej|esfaque|chacin|devass|tarad|mamilo|strip|peid|bosta|mamad|menstru|ovula)/;

const freq = new Map();
for (const l of ler('frequencias.tsv')) { const [w, z] = l.split('\t'); if (w) freq.set(w, +z); }

// --- flexões (hunspell com etiquetas morfológicas)
const sfx = {};
for (const l of ler('pt_PT.aff')) {
  const m = l.split(/\s+/);
  if (m[0] !== 'SFX' || m.length < 5) continue;
  const [, fl, tira, poe, cond, et = ''] = m;
  (sfx[fl] ||= []).push({ tira: tira === '0' ? '' : tira, poe: (poe === '0' ? '' : poe).split('/')[0], re: new RegExp((cond === '.' ? '' : cond) + '$'), et });
}
const tags = s => Object.fromEntries(s.split(',').map(x => x.replace(/^\+/, '').split('=')).filter(x => x.length === 2));
const CLASSE = { nc: 'n', a_nc: 'an', adj: 'a', v: 'v', adv: 'r', card: 'o', in: 'o', prep: 'o', con: 'o', cp: 'v', ppes: 'o', pind: 'o', quant: 'o', nord: 'a', ppos: 'o', pdem: 'o', prel: 'o', pint: 'o', modo: 'r', tempo: 'r', lugar: 'r' };

const velho = new Map(); // grafia anterior ao Acordo → atual
const lex = new Map();   // forma → Map(leitura)
const leitura = (w, c, lema, et) => {
  if (!PALAVRA.test(w)) return;
  const m = lex.get(w) || new Map();
  m.set([c, lema === w ? '' : lema, et].join(':'), 1);
  lex.set(w, m);
};
const etiqueta = t => t.T
  ? (t.T === 'inf' && !t.P ? 'inf' : t.T.startsWith('pp') && t.G ? 'ppa' + (t.G === 'f' ? 'f' : 'm') + (t.N || 's') : t.T + (t.P || '') + (t.N || ''))
  : (t.G === 'f' ? 'f' : t.G === 'm' ? 'm' : 'x') + (t.N === 'p' ? 'p' : 's');

for (const l of ler('pt_PT.dic').slice(1)) {
  const m = l.match(/^([^\/\s]+)(?:\/(\S*))?\s+\[(.*)\]/);
  if (!m) continue;
  let [, w, fl = '', et] = m, lema = w;
  if (et.startsWith('$')) { const p = et.split('$'); lema = p[1]; et = p[2] + ',' + (p[3] || ''); fl = ''; }
  const t = tags(et);
  if (t.PREAO90) t.PREAO90.split('|').forEach(v => velho.set(v, w));
  if (t.CAT === 'np' || !CLASSE[t.CAT]) continue;
  leitura(w, CLASSE[t.CAT], lema, etiqueta(t));
  for (const f of new Set(fl)) for (const r of sfx[f] || []) {
    if (!w.endsWith(r.tira) || !r.re.test(w)) continue;
    const nova = w.slice(0, w.length - r.tira.length) + r.poe;
    if (!freq.has(nova)) continue;
    const a = tags(r.et), j = { ...t, ...a };
    if (a.CAT && a.CAT !== t.CAT) delete j.T;
    if (a.T) j.T = a.T;
    if (!CLASSE[j.CAT]) continue;
    leitura(nova, CLASSE[j.CAT], a.FSEM ? nova : lema, a.GR ? 'dim' : etiqueta(j));
  }
}
const novo = w => {
  if (velho.has(w)) return velho.get(w);
  const s = w.endsWith('s') && velho.get(w.slice(0, -1));
  return s ? s + 's' : w;
};

// --- pronúncia: só para o que a escrita esconde (timbre de e/o tónicos, som do x)
const ipa = new Map();
for (const l of ler('por_latn_po_broad.tsv')) {
  const [w, p] = l.split('\t');
  if (!p) continue;
  const k = novo(w.toLowerCase());
  (ipa.get(k) || ipa.set(k, []).get(k)).push(p.split(' '));
}
const NUC = /^[aɐeɛiɨoɔuəɪʊ]̃?$/;
function timbre(w) {
  const d = F.duvida(w);
  if (!d || !ipa.has(w)) return null;
  const a = F.analisa(w), r = new Set(), quer = d === 'e' ? /^[eɛɐ]$/ : /^[oɔ]$/;
  for (const p of ipa.get(w)) {
    const ns = p.filter(s => NUC.test(s));
    if (ns.length !== a.silabas) continue; // variantes com vogais caídas confundem a contagem
    const v = ns[a.t];
    if (v && quer.test(v)) r.add(v === 'ɐ' ? 'e' : v);
  }
  return r.size ? [...r].sort().join('') : null;
}
function somX(w) {
  if (!w.includes('x') || !ipa.has(w)) return null;
  const s = ipa.get(w)[0].join('');
  const c = F.cauda(w);
  if (!c.includes('x')) return null;
  if (s.includes('ks')) return 'k';
  if (s.includes('ʃ') && !/[sz]$/.test(w)) return null;
  if (c.includes('xa') || c.includes('xe') || c.includes('xi') || c.includes('xo')) return s.includes('z') ? 'z' : s.includes('s') ? 's' : null;
  return null;
}
const t0 = new Map();
for (const w of lex.keys()) { const q = timbre(w); if (q) t0.set(w, q); }
// Sem pronúncia conhecida: o lema primeiro (não nos verbos, que alternam), depois a terminação mais parecida.
const votos = new Map();
for (const [w, q] of t0) {
  if (q.length > 1) continue;
  const c = F.cauda(w), i0 = w.length - c.length;
  for (let k = 0; k <= 3 && i0 - k >= 0; k++) {
    const s = w.slice(i0 - k), v = votos.get(s) || {};
    v[q] = (v[q] || 0) + 1; votos.set(s, v);
  }
}
let porVoto = 0, semNada = 0;
function adivinha(w, m) {
  for (const r of m.keys()) {
    const [c, lema] = r.split(':');
    if (c !== 'v' && lema && t0.has(lema)) return t0.get(lema);
  }
  const c = F.cauda(w), i0 = w.length - c.length;
  for (let k = Math.min(3, i0); k >= 0; k--) {
    const v = votos.get(w.slice(i0 - k));
    if (!v) continue;
    const [a, b = [0, 0]] = Object.entries(v).sort((x, y) => y[1] - x[1]);
    if (a[1] >= 2 && a[1] > b[1] * 1.5) { porVoto++; return a[0]; }
  }
  semNada++;
  return F.duvida(w) === 'e' ? 'eɛ' : 'oɔ';
}

// --- sinónimos
const sin = new Map(); // "lema|classe" → Set
const junta = (h, c, s) => { if (h !== s && !FORA.test(h) && !FORA.test(s)) { const k = h + '|' + c; (sin.get(k) || sin.set(k, new Set()).get(k)).add(s); } };
let cab = '';
for (const l of ler('th_pt_PT.dat').slice(1)) {
  if (!l.trim()) continue;
  if (!/^\s*\(/.test(l)) { cab = novo(l.split('|')[0].trim()); continue; }
  const [cl, ...ss] = l.split('|');
  const c = { 's.': 'n', 'adj.': 'a', 'v.': 'v', 'adv.': 'r' }[cl.trim().slice(1, -1)] || '-';
  if (cab !== cab.toLowerCase()) continue;
  for (let s of ss) {
    s = novo(s.trim());
    if (!s || s !== s.toLowerCase() || /\(/.test(s)) continue;
    junta(cab, c, s); junta(s, c, cab);
  }
}
const z = w => freq.get(w) || 0;
const linhasS = [];
for (const [k, set] of sin) {
  const l = [...set].sort((a, b) => z(b) - z(a)).slice(0, 60);
  linhasS.push(k + '|' + l.join('|'));
}
linhasS.sort((a, b) => (a < b ? -1 : 1));

// --- escrita
const comSin = new Set(); for (const [k, s] of sin) { comSin.add(k.split('|')[0]); s.forEach(x => comSin.add(x)); }
const linhas = [];
for (const [w, m] of lex) {
  if ((!freq.has(w) && !comSin.has(w)) || FORA.test(w)) continue;
  const q = F.duvida(w) ? (t0.get(w) || adivinha(w, m)) : '';
  linhas.push([w, Math.round(z(w) * 10), q + (somX(w) || ''), [...m.keys()].join(' ')].join('|'));
}
linhas.sort((a, b) => b.split('|')[1] - a.split('|')[1]);
fs.writeFileSync(path.join(dst, 'lexico.csv'), 'palavra|frequencia|som|leituras\n' + linhas.join('\n') + '\n');
fs.writeFileSync(path.join(dst, 'sinonimos.csv'), 'palavra|classe|sinonimos\n' + linhasS.join('\n') + '\n');
console.log({ palavras: linhas.length, entradasSinonimos: linhasS.length, timbreConhecido: t0.size, porVoto, semNada });
