// Procura de rimas e sinónimos sobre dados/lexico.csv e dados/sinonimos.csv.
(function (raiz) {
  const F = raiz.Fonetica;
  const NOMES = { n: 'nome', a: 'adjetivo', v: 'verbo', r: 'advérbio', o: 'outra' };

  const VAZIAS = new Set('muito muita muitos muitas mais menos pouco pouca não ser estar ter haver fazer coisa como quando para com sem por'.split(' '));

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
    // Palavras ligadas a uma ideia, da mais próxima à mais distante: { lista: [{ p, n }], falta: [palavras desconhecidas] }.
    function ideia(texto) {
      const todas = String(texto).toLowerCase().split(/[^a-zà-ÿ-]+/).map(F.limpa).filter(Boolean);
      const ws = todas.filter(w => !F.CLITICAS.has(w) && !VAZIAS.has(w)), usa = ws.length ? ws : todas;
      const notas = new Map(), nota = (w, n) => { if (n > (notas.get(w) || 0)) notas.set(w, n); };
      const { q, norma, onde, dims } = sent, alvo = new Float32Array(dims); let ha = 0;
      for (const w of usa) { const i = onde.get(w); if (i === undefined) continue; ha++; for (let j = 0; j < dims; j++) alvo[j] += q[i * dims + j] / norma[i]; }
      if (ha) {
        const na = Math.hypot(...alvo);
        for (let i = 0, k = 0; i < sent.ws.length; i++) { let s = 0; for (let j = 0; j < dims; j++) s += alvo[j] * q[k++]; s /= na * norma[i]; if (s > .34) nota(sent.ws[i], s); }
      }
      for (const w of usa) {
        if (palavras.has(w)) nota(w, 1);
        for (const g of sinonimos(w)) for (const p of g.palavras) if (palavras.has(p.w)) nota(p.w, Math.min(.95, .6 + (notas.get(p.w) || 0) / 2));
      }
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
    return { ligaSentidos, get temSentidos() { return !!sent; }, parecida, ideia, cruza, rimas, sinonimos, rimam, info, total: palavras.size, NOMES };
  }
  raiz.Motor = { cria };
  if (typeof module !== 'undefined') module.exports = raiz.Motor;
})(typeof window !== 'undefined' ? window : globalThis);
