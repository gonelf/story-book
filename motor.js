// Procura de rimas e sinónimos sobre dados/lexico.csv e dados/sinonimos.csv.
(function (raiz) {
  const F = raiz.Fonetica;
  const NOMES = { n: 'nome', a: 'adjetivo', v: 'verbo', r: 'advérbio', o: 'outra' };

  const VAZIAS = new Set('muito muita muitos muitas mais menos pouco pouca não ser estar ter haver fazer coisa como quando para com sem por'.split(' '));

  const INFANTIL = 'árvore passarinho coelho bosque flor jardim menina brincar céu lua mar barco casa avó cama brinquedo ninho estrela';
  const SOLTAS = new Set('esse essa desse dessa nesse nessa este esta deste desta neste nesta aquele aquela vário vários várias vasto diverso diversos outro outra num numa sim nenhum nenhuma tanto tanta alguma algum muita'.split(' '));
  // sentidos que os textos da internet quase não mostram
  const MAIS = { pena: 'pluma plumas plumagem asa asas ave' };

  function cria(textoLexico, textoSinonimos) {
    const palavras = new Map(), formas = new Map();
    const exata = new Map(), solta = new Map(), toante = new Map();
    const poe = (m, k, v) => { const l = m.get(k); if (!l) m.set(k, [v]); else if (l[l.length - 1] !== v) l.push(v); };

    function chaves(w, som) {
      const q = (som || '').replace(/[ksz]/g, ''), x = { k: 'ks', s: 's', z: 'z' }[(som || '').replace(/[^ksz]/g, '')];
      const a = F.analisa(w);
      return (q ? [...q] : ['']).map(t => F.chave(a, t, x)).filter(Boolean);
    }

    const linhas = textoLexico.split('\n');
    for (let i = 1; i < linhas.length; i++) {
      if (!linhas[i]) continue;
      const [w, z, som, ls] = linhas[i].split('|');
      const leituras = ls.split(' ').map(l => { const [c, lema, et] = l.split(':'); return { c, lema: lema || w, et }; });
      const p = { w, z: +z, leituras, classes: new Set(leituras.flatMap(l => [...l.c])), ks: chaves(w, som), silabas: F.analisa(w).silabas };
      palavras.set(w, p);
      for (const l of leituras) for (const c of l.c) {
        const k = l.lema + '|' + (c === 'v' ? 'v' : 'n') + '|' + l.et;
        if (!formas.has(k)) formas.set(k, w);
      }
      for (const k of p.ks) { poe(exata, k.rima, p); poe(solta, F.solta(k.rima), p); poe(toante, k.toante, p); }
    }

    const sins = new Map();
    for (const l of textoSinonimos.split('\n').slice(1)) {
      if (!l) continue;
      const [w, c, ...ss] = l.split('|');
      const e = sins.get(w) || {}; e[c] = ss; sins.set(w, e);
    }

    function som(w) {
      w = F.limpa(w);
      const p = palavras.get(w);
      if (p) return p.ks;
      const d = F.duvida(w);
      return chaves(w, d === 'e' ? 'eɛ' : d === 'o' ? 'oɔ' : '');
    }
    // 'sim', 'quase' ou null
    function rimam(a, b) {
      const x = som(a), y = som(b);
      if (x.some(k => y.some(j => k.rima === j.rima))) return 'sim';
      if (x.some(k => y.some(j => F.solta(k.rima) === F.solta(j.rima)))) return 'quase';
      return null;
    }
    function rimas(w) {
      w = F.limpa(w);
      const ks = som(w), vistas = new Set([w]);
      const tira = (m, fs) => {
        const r = [];
        for (const k of fs) for (const p of m.get(k) || []) if (!vistas.has(p.w) && !F.CLITICAS.has(p.w)) { vistas.add(p.w); r.push(p); }
        return r.sort((a, b) => b.z - a.z);
      };
      return {
        perfeitas: tira(exata, ks.map(k => k.rima)),
        quase: tira(solta, ks.map(k => F.solta(k.rima))),
        toantes: tira(toante, ks.map(k => k.toante)),
      };
    }

    // Põe o sinónimo s na mesma forma da palavra procurada (gatos → bichanos, cantava → entoava).
    function flexiona(s, c, et) {
      const p = palavras.get(s);
      if (!p) return (c === 'v' && et !== 'inf') || (c === 'a' && et !== 'ms') ? null : s;
      if (c === 'v') return formas.get(s + '|v|' + et) || null;
      const n = et.slice(-1), g = et[0];
      for (const l of p.leituras) {
        if (l.c === 'v') {
          if (c === 'a' && l.et.startsWith('ppa')) { const f = formas.get(l.lema + '|v|ppa' + (g === 'x' ? 'm' : g) + n); if (f) return f; }
          continue;
        }
        if (c === 'n' && l.et.slice(-1) === n) return s;
        for (const t of c === 'a' ? [g, 'x', 'm'] : [l.et[0], 'm', 'f', 'x']) { const f = formas.get(l.lema + '|n|' + t + n); if (f) return f; }
      }
      return c === 'a' && et[0] === 'f' ? null : s;
    }
    function sinonimos(w) {
      w = F.limpa(w);
      const p = palavras.get(w), grupos = [], vistos = new Set();
      const grupo = (cab, c, et) => {
        const e = sins.get(cab);
        if (!e) return;
        for (const cl of c === '*' ? Object.keys(e) : [c]) {
          if (!e[cl] || vistos.has(cab + cl + et)) continue;
          vistos.add(cab + cl + et);
          const l = [], ja = new Set([w]);
          for (const s of e[cl]) {
            const f = et && cl !== 'r' ? flexiona(s, cl === '-' ? 'n' : cl, et) : s;
            if (f && !ja.has(f)) { ja.add(f); l.push(palavras.get(f) || { w: f, z: 0, classes: new Set(), silabas: F.analisa(f.replace(/ /g, '-')).silabas }); }
          }
          if (l.length) grupos.push({ cab, classe: NOMES[cl] || 'outros sentidos', palavras: l });
        }
      };
      if (p) for (const l of p.leituras) {
        if (l.c === 'v') {
          if (l.et.startsWith('ppa')) grupo(formas.get(l.lema + '|v|ppams') || '', 'a', l.et.slice(3));
          grupo(l.lema, 'v', l.et);
        } else for (const c of l.c) if (l.et !== 'dim') grupo(l.lema, c, l.et); else grupo(l.lema, c, '');
      }
      grupo(w, '*', '');
      // O mesmo conjunto não se repete quando a forma procurada é o próprio lema.
      const unicos = new Map();
      for (const g of grupos) { const k = g.cab + g.classe; if (!unicos.has(k) || unicos.get(k).palavras.length < g.palavras.length) unicos.set(k, g); }
      return [...unicos.values()];
    }
    const info = w => palavras.get(F.limpa(w));

    // ---------- ideias: palavras de sentido próximo (dados/sentidos.bin)
    let sent = null;
    function ligaSentidos(buf) {
      const v = new DataView(buf), nt = v.getUint32(0, true), dims = v.getUint32(4, true);
      const ws = new TextDecoder().decode(new Uint8Array(buf, 8, nt)).split('|'), b = new Uint8Array(buf, 8 + nt);
      if (b.length !== ws.length * dims / 2) throw new Error('sentidos');
      const q = new Int8Array(ws.length * dims), norma = new Float32Array(ws.length), onde = new Map();
      for (let i = 0, k = 0; i < ws.length; i++) {
        let s = 0;
        for (let j = 0; j < dims; j += 2) { const x = b[k >> 1], p = (x & 15) - 8, r = (x >> 4) - 8; q[k++] = p; q[k++] = r; s += p * p + r * r; }
        norma[i] = Math.sqrt(s) || 1; onde.set(ws[i], i);
      }
      sent = { ws, q, norma, onde, dims };
    }
    // Palavra conhecida mais comum a uma letra de distância (domir → dormir).
    function parecida(w) {
      const abc = 'abcdefghijlmnopqrstuvxzáâãàçéêíóôõú'; let melhor = null;
      const ve = s => { const p = palavras.get(s); if (p && (!melhor || p.z > melhor.z)) melhor = p; };
      for (let i = 0; i <= w.length; i++) {
        const a = w.slice(0, i), d = w.slice(i);
        if (d) ve(a + d.slice(1));
        if (d.length > 1) ve(a + d[1] + d[0] + d.slice(2));
        for (const c of abc) { ve(a + c + d); if (d) ve(a + c + d.slice(1)); }
      }
      return melhor && melhor.w;
    }
    // Cada palavra como vetor de comprimento 1, ou null.
    function vetor(w) { const i = sent.onde.get(w); if (i === undefined) return null; const v = new Float32Array(sent.dims); for (let j = 0; j < v.length; j++) v[j] = sent.q[i * v.length + j] / sent.norma[i]; return v; }
    const pontos = (a, b) => { let s = 0; for (let j = 0; j < a.length; j++) s += a[j] * b[j]; return s; };
    const unita = v => { const n = Math.sqrt(pontos(v, v)) || 1; return v.map(x => x / n); };
    const vizinhas = (alvo, min) => { const { q, norma, dims } = sent, r = []; for (let i = 0, k = 0; i < sent.ws.length; i++) { let s = 0; for (let j = 0; j < dims; j++) s += alvo[j] * q[k++]; s /= norma[i]; if (s > min) r.push([sent.ws[i], s]); } return r; };
    // Assunto de um texto. O das histórias infantis conta sempre um pouco: num livro destes, um ramo é de árvore.
    function assunto(texto, menos) {
      const soma = new Float32Array(sent.dims), lm = palavras.get(menos), junta = (t, peso) => {
        const a = new Float32Array(sent.dims);
        for (const w of new Set(t.toLowerCase().split(/[^a-zà-ÿ-]+/))) {
          const p = palavras.get(w), v = p && !F.CLITICAS.has(w) && !VAZIAS.has(w) && vetor(w);
          if (!v || (lm && p.leituras[0].lema === lm.leituras[0].lema)) continue;
          const n = Math.max(.1, (62 - p.z) / 20); // palavras muito comuns dizem pouco
          for (let j = 0; j < a.length; j++) a[j] += n * v[j];
        }
        unita(a).forEach((x, j) => { soma[j] += peso * x; });
      };
      junta(texto, 1); junta(INFANTIL, .8);
      return unita(soma);
    }
    // Sentidos de uma palavra: junta as vizinhas em grupos parecidos entre si (ramo: galho, caule… / setor, mercado…).
    const jaSentidos = new Map();
    function sentidosDe(w) {
      w = F.limpa(w);
      if (jaSentidos.has(w)) return jaSentidos.get(w);
      const eu = palavras.has(w) && vetor(w); let r = { varios: false, lista: [] };
      if (eu) {
        const lema = p => p.leituras[0].lema, meu = lema(palavras.get(w)), perto = new Map(vizinhas(eu, .33).sort((a, b) => b[1] - a[1]).slice(0, 140));
        for (const g of sinonimos(w)) if (g.classe !== 'verbo' || palavras.get(w).leituras[0].c === 'v') for (const p of g.palavras) { const v = vetor(p.w); if (v && p.z >= 20) perto.set(p.w, Math.max(.45, pontos(eu, v))); }
        for (const x of (MAIS[w] || '').split(' ')) if (x && vetor(x)) perto.set(x, .5);
        const ps = [...perto.keys()].filter(x => { const p = palavras.get(x); return p && x !== w && lema(p) !== meu && p.z >= 22 && !SOLTAS.has(x) && !F.CLITICAS.has(x) && !VAZIAS.has(x); });
        const vs = ps.map(vetor), n = ps.length, som = vs.map(a => Float32Array.from(vs, b => pontos(a, b))), gs = ps.map((_, i) => [i]), vivos = new Set(gs.keys());
        for (;;) {
          let mi = -1, mj = -1, ms = .3;
          for (const i of vivos) for (const j of vivos) if (j > i) { const s = som[i][j] / (gs[i].length * gs[j].length); if (s > ms) { ms = s; mi = i; mj = j; } }
          if (mi < 0) break;
          gs[mi].push(...gs[mj]); vivos.delete(mj);
          for (let k = 0; k < n; k++) { som[mi][k] += som[mj][k]; som[k][mi] = som[mi][k]; }
        }
        const lista = [...vivos].map(i => gs[i]).filter(g => g.length > 2).sort((a, b) => b.length - a.length).slice(0, 7).map(g => {
          const c = new Float32Array(sent.dims); for (const i of g) for (let j = 0; j < c.length; j++) c[j] += vs[i][j];
          const centro = unita(c), nota = i => perto.get(ps[i]) + pontos(centro, vs[i]), ja = new Set();
          const nomes = g.sort((a, b) => nota(b) - nota(a)).map(i => ps[i]).filter(x => { const l = lema(palavras.get(x)); return !ja.has(l) && ja.add(l); });
          return { centro, nomes };
        });
        let s = 0, k = 0; for (let i = 0; i < lista.length; i++) for (let j = 0; j < i; j++) { s += pontos(lista[i].centro, lista[j].centro); k++; }
        r = { varios: k > 0 && s / k < .47, lista };
      }
      jaSentidos.set(w, r); return r;
    }
    // Os sentidos pela ordem em que combinam com o texto; o primeiro só vem escolhido se ganhar com folga.
    function sentidosNoTexto(w, texto) {
      const { varios, lista } = sentidosDe(w); if (!varios) return { lista: [], certo: null };
      const a = assunto(texto, F.limpa(w)), l = lista.map(s => ({ ...s, outros: lista.filter(o => o !== s && pontos(o.centro, s.centro) < .5).map(o => o.centro), n: pontos(a, s.centro) })).sort((x, y) => y.n - x.n);
      // só escolhe se ganhar com folga e for mesmo outro assunto (galho e setor, não lua e estrela)
      const [s, seg] = l, maior = l.slice(1).sort((x, y) => y.nomes.length - x.nomes.length)[0];
      const claro = maior && s.nomes.length > 4 && s.n > .15 && s.n - seg.n > .03 && s.n - maior.n > .2 && pontos(s.centro, maior.centro) < .47;
      return { lista: l, certo: claro ? s : null };
    }
    // Palavras ligadas a uma ideia, da mais próxima à mais distante: { lista: [{ p, n }], falta: [palavras desconhecidas] }.
    function ideia(texto, sentido) {
      const todas = String(texto).toLowerCase().split(/[^a-zà-ÿ-]+/).map(F.limpa).filter(Boolean);
      const ws = todas.filter(w => !F.CLITICAS.has(w) && !VAZIAS.has(w)), usa = ws.length ? ws : todas;
      const notas = new Map(), nota = (w, n) => { if (n > (notas.get(w) || 0)) notas.set(w, n); };
      const alvo = new Float32Array(sent.dims), vs = usa.map(vetor).filter(Boolean), centro = sentido && sentido.centro;
      for (const v of vs) v.forEach((x, j) => { alvo[j] += x; });
      const eixo = unita(alvo).map((x, j) => x + (centro ? .8 * centro[j] : 0));
      if (vs.length) for (const [w, s] of vizinhas(unita(eixo), centro ? .37 : .34)) nota(w, s);
      for (const w of usa) {
        if (palavras.has(w)) nota(w, 1);
        for (const g of sinonimos(w)) for (const p of g.palavras) if (palavras.has(p.w)) {
          if (centro) { const v = vetor(p.w); if (!v || pontos(v, centro) < .3) continue; } // sinónimo de outro sentido
          nota(p.w, Math.min(.95, .6 + (notas.get(p.w) || 0) / 2));
        }
      }
      // fora as palavras que são mais de outro sentido do que deste
      if (centro) for (const w of [...notas.keys()]) if (!usa.includes(w)) { const v = vetor(w), c = v && pontos(v, centro); if (!v || sentido.outros.some(o => pontos(v, o) > c + .02)) notas.delete(w); }
      const lista = [...notas].map(([w, n]) => ({ p: palavras.get(w), n })).filter(x => x.p && !F.CLITICAS.has(x.p.w) && !VAZIAS.has(x.p.w)).sort((a, b) => b.n - a.n || b.p.z - a.p.z).slice(0, 700);
      return { lista, falta: usa.filter(w => !palavras.has(w)) };
    }
    const lemas = p => p.leituras.map(l => l.lema);
    // Grupos de palavras das duas ideias que rimam entre si. Com uma só ideia, b é null.
    function cruza(a, b, passa) {
      const na = new Map(a.map(x => [x.p.w, x.n])), nb = new Map((b || []).map(x => [x.p.w, x.n])), grupos = new Map();
      const junta = (l, lado, outro) => {
        for (const x of l) {
          if (!passa(x.p) || (outro.get(x.p.w) || 0) > x.n || (lado && outro.get(x.p.w) === x.n)) continue;
          for (const r of new Set(x.p.ks.map(k => k.rima))) { const g = grupos.get(r) || [[], []]; g[lado].push(x); grupos.set(r, g); }
        }
      };
      junta(a, 0, nb); if (b) junta(b, 1, na);
      // uma forma de cada palavra (cansada e cansadas não são duas ideias)
      const uma = l => { const ja = new Set(); return l.filter(x => { const ls = lemas(x.p); if (ls.some(k => ja.has(k))) return false; ls.forEach(k => ja.add(k)); return true; }); };
      const saida = [], vistos = new Set();
      for (const g of grupos.values()) {
        const [x, y] = g.map(uma); let nota;
        if (b) {
          if (!x.length || !y.length || (x.length === 1 && y.length === 1 && lemas(x[0].p).some(k => lemas(y[0].p).includes(k)))) continue;
          nota = x[0].n + y[0].n + .03 * Math.min(6, x.length + y.length);
        } else { if (x.length < 2) continue; nota = x[0].n + x[1].n + .03 * Math.min(6, x.length); }
        const id = [...x.slice(0, 2), ...y.slice(0, 2)].map(z => z.p.w).join(); if (vistos.has(id)) continue; vistos.add(id);
        saida.push({ a: x.map(z => z.p), b: y.map(z => z.p), nota });
      }
      return saida.sort((p, q) => q.nota - p.nota);
    }
    return { ligaSentidos, get temSentidos() { return !!sent; }, parecida, sentidosNoTexto, ideia, cruza, rimas, sinonimos, rimam, info, total: palavras.size, NOMES };
  }
  raiz.Motor = { cria };
  if (typeof module !== 'undefined') module.exports = raiz.Motor;
})(typeof window !== 'undefined' ? window : globalThis);
