// node ferramentas/testar.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const F = require('../fonetica.js');
const ler = f => fs.readFileSync(path.join(__dirname, '../dados', f), 'utf8');
console.time('carregar');
const M = require('../motor.js').cria(ler('lexico.csv'), ler('sinonimos.csv'));
console.timeEnd('carregar');
const ws = l => l.map(p => p.w);

for (const [a, b, r] of [
  ['gato', 'sapato', 'sim'], ['muro', 'maduro', 'sim'], ['cheia', 'ceia', 'sim'], ['correu', 'desceu', 'sim'],
  ['bela', 'janela', 'sim'], ['mãe', 'também', 'sim'], ['louco', 'pouco', 'sim'], ['feliz', 'raiz', 'sim'],
  ['céu', 'chapéu', 'sim'], ['pás', 'paz', 'sim'], ['avó', 'avô', 'quase'], ['gatos', 'pato', 'quase'], ['céu', 'meu', 'quase'],
  ['gato', 'casa', null], ['rio', 'viu', null], ['medo', 'segredo', 'sim'], ['flor', 'maior', 'quase'],
]) assert.strictEqual(M.rimam(a, b), r, `${a}/${b}: ${M.rimam(a, b)}`);

for (const [v, n] of [
  ['As armas e os barões assinalados', 10], ['Amor é fogo que arde sem se ver', 10], ['Atirei o pau ao gato', 7],
  ['O gato subiu ao muro', 7], ['para ver a lua cheia.', 7], ['Vou comê-lo todo à ceia!', 7], ['e deu-lhe um grande beijinho.', 7],
]) assert.strictEqual(F.metrica(v), n, `${v}: ${F.metrica(v)}`);

const tem = (w, s) => assert(M.sinonimos(w).some(g => ws(g.palavras).includes(s)), `${w} → ${s}: ${M.sinonimos(w).map(g => ws(g.palavras).slice(0, 9))}`);
tem('bonito', 'lindo'); tem('bonitas', 'lindas'); tem('gatos', 'bichanos'); tem('contente', 'alegre'); tem('contentes', 'alegres');
assert(ws(M.rimas('coração').perfeitas).includes('balão'));
assert(!ws(M.rimas('gato').perfeitas).includes('gato'));
const bin = fs.readFileSync(path.join(__dirname, '../dados/sentidos.bin'));
console.time('sentidos'); M.ligaSentidos(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length)); console.timeEnd('sentidos');
const ideia = t => M.ideia(t).lista.map(x => x.p.w), rimaIdeias = (a, b) => M.cruza(M.ideia(a).lista, b && M.ideia(b).lista, p => p.z >= 20);
assert(ideia('cansado').includes('exausto')); assert(ideia('dormir').includes('soneca')); assert(ideia('mar').includes('ondas'));
// sentidos: num livro infantil, o ramo é da árvore; a manga depende dos versos
const sentido = (w, t) => M.sentidosNoTexto(w, t).certo, noSentido = (w, t) => M.ideia(w, sentido(w, t)).lista.map(x => x.p.w);
const ramo = noSentido('ramo', 'A coruja estava cansada, pousou no ramo e fechou os olhos'); assert(ramo.includes('galho') && !ramo.includes('setor') && !ramo.includes('mercado'));
assert(sentido('manga', 'comeu uma manga doce e madura').nomes.includes('fruta')); assert(!noSentido('manga', 'a camisola tem uma manga rota').includes('papaia'));
assert.deepStrictEqual(M.sentidosNoTexto('cansado', 'a coruja').lista, []);
assert.strictEqual(M.parecida('domir'), 'dormir'); assert.deepStrictEqual(M.ideia('domir').falta, ['domir']);
for (const [a, b] of [['cansado', 'dormir'], ['medo', 'noite'], ['mar', 'amigo'], ['mar', null]]) {
  const g = rimaIdeias(a, b); assert(g.length > 4, `${a}/${b}`);
  for (const { a: x, b: y } of g) for (const p of x) for (const q of b ? y : x) assert(p === q || M.rimam(p.w, q.w) === 'sim', `${p.w}/${q.w}`);
}
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'versao.js'), '--ver'], { stdio: 'inherit' });
console.log('Tudo certo.', M.total, 'palavras');
if (process.argv[2]) for (const w of process.argv.slice(2)) {
  const r = M.rimas(w);
  console.log('\n' + w, '\n rimas:', ws(r.perfeitas).slice(0, 25).join(' '), '\n quase:', ws(r.quase).slice(0, 12).join(' '), '\n toantes:', ws(r.toantes).slice(0, 12).join(' '));
  for (const g of M.sinonimos(w)) console.log(' =', g.cab, g.classe + ':', ws(g.palavras).slice(0, 12).join(' '));
}
