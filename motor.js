// Procura de rimas e sinónimos sobre dados/lexico.csv e dados/sinonimos.csv.
(function (raiz) {
  const F = raiz.Fonetica;
  const NOMES = { n: 'nome', a: 'adjetivo', v: 'verbo', r: 'advérbio', o: 'outra' };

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
    return { rimas, sinonimos, rimam, info, total: palavras.size, NOMES };
  }
  raiz.Motor = { cria };
  if (typeof module !== 'undefined') module.exports = raiz.Motor;
})(typeof window !== 'undefined' ? window : globalThis);
