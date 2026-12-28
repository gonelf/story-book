// Fonética do português europeu a partir da escrita: sílabas, sílaba tónica e chave de rima.
// Usado pela página (window.Fonetica) e pelo gerador de dados (require).
(function (raiz) {
  const V = 'aeiouyáàâãéêíóôõúü';
  const eV = c => !!c && V.includes(c);
  const AGUDOS = 'áàâéêíóôú';

  // Divide a palavra em peças: consoantes e núcleos vocálicos (ditongos incluídos).
  function pecas(p) {
    const r = [];
    let i = 0;
    while (i < p.length) {
      const c = p[i], n = p[i + 1];
      if ((c === 'q' || c === 'g') && (n === 'u' || n === 'ü') && eV(p[i + 2])) {
        const mudo = n === 'u' && 'eéêiíy'.includes(p[i + 2]);
        r.push({ c: c === 'q' ? 'k' : 'g' });
        if (!mudo) r.push({ c: 'w' });
        i += 2; continue;
      }
      if (eV(c)) {
        let nuc = c;
        const d = p[i + 2], e = p[i + 3];
        const nasal = p === 'ao' || p === 'aos' || (c === 'ã' && (n === 'e' || n === 'o')) || (c === 'õ' && n === 'e');
        let oral = (n === 'i' || n === 'u' || n === 'y') && 'aeouiáéóâêôúí'.includes(c) && c !== n && !(c === 'í' || c === 'ú');
        if (oral && c === 'i' && n !== 'u') oral = false;
        // hiatos: rainha, raiz, cair, ruim, ainda
        if (oral && d === 'n' && e === 'h') oral = false;
        if (oral && d && 'lrzmn'.includes(d) && (!e || !eV(e))) oral = false;
        // sa-iu, ca-iu
        if (oral && n === 'i' && d === 'u' && !eV(e)) oral = false;
        if (nasal || oral) { nuc += n; i++; }
        const s = p[i + 1], t = p[i + 2];
        let coda = '';
        if ((s === 'm' || s === 'n') && !eV(t) && !(s === 'n' && t === 'h')) { coda = s; i++; }
        r.push({ v: nuc, coda, fim: i === p.length - 1 || (i === p.length - 2 && p[i + 1] === 's') });
        i++; continue;
      }
      const par = c + (n || '');
      if (par === 'lh') { r.push({ c: 'ʎ' }); i += 2; continue; }
      if (par === 'nh') { r.push({ c: 'ɲ' }); i += 2; continue; }
      if (par === 'ch') { r.push({ c: 'ʃ' }); i += 2; continue; }
      if (par === 'rr') { r.push({ c: 'ʀ' }); i += 2; continue; }
      if (par === 'ss') { r.push({ c: 's' }); i += 2; continue; }
      const brando = !!n && 'eéêiíy'.includes(n);
      if (c === 'h' || c === '-' || c === "'") { i++; continue; }
      let f = c;
      if (c === 'ç') f = 's';
      else if (c === 'c') f = brando ? 's' : 'k';
      else if (c === 'q') f = 'k';
      else if (c === 'g') f = brando ? 'ʒ' : 'g';
      else if (c === 'j') f = 'ʒ';
      else if (c === 'x') f = 'x';
      else if (c === 'r') f = i === 0 ? 'ʀ' : 'r';
      else if (c === 's' || c === 'z') {
        if (!n || !(eV(n) || n === 'h')) f = 'ʃ';
        else f = c === 'z' || (i > 0 && eV(p[i - 1])) ? 'z' : 's';
      }
      r.push({ c: f }); i++;
    }
    return r;
  }

  function limpa(p) { return p.toLowerCase().normalize('NFC').replace(/[^a-zà-ÿ'-]/g, ''); }

  function analisa(palavra) {
    let p = limpa(palavra).replace(/^['-]+|['-]+$/g, '');
    // Com hífen, conta o último elemento para a tónica, salvo pronomes átonos (dar-lhe → DAR-lhe).
    const ps = pecas(p);
    const nuc = ps.map((x, i) => (x.v ? i : -1)).filter(i => i >= 0);
    if (!nuc.length) return { p, ps, nuc, t: -1, silabas: 0 };
    let t = -1;
    const enc = p.match(/^(.+?)((?:-(?:me|te|se|lhe|lhes|nos|vos|o|a|os|as|lo|la|los|las|no|na|nas|mo|ma|to|ta))+)$/);
    if (enc) {
      const base = analisa(enc[1]);
      t = base.t;
    } else {
      const ini = p.lastIndexOf('-') + 1;
      const ult = p.slice(ini);
      const nu = pecas(ult).filter(x => x.v).length || 1;
      const deste = nuc.length - Math.min(nu, nuc.length);
      const acento = nuc.slice(deste).findIndex(i => [...ps[i].v].some(c => AGUDOS.includes(c)));
      const nf = ps[nuc[nuc.length - 1]];
      if (acento >= 0) t = deste + acento;
      else if (/[ãõ]/.test(nf.v)) t = nuc.length - 1;
      else if (nu === 1) t = nuc.length - 1;
      else if (/([rlzxnkdbtgfpc]|[iuy]s?|i[mn]s?|u[mn]s?|om|ons)$/.test(ult)) t = nuc.length - 1;
      else t = nuc.length - 2;
    }
    return { p, ps, nuc, t, silabas: nuc.length };
  }

  const ATONAS = { a: 'ɐ', á: 'a', à: 'a', â: 'ɐ', e: 'ɨ', é: 'ɛ', ê: 'e', i: 'i', y: 'i', í: 'i', o: 'u', ó: 'ɔ', ô: 'o', u: 'u', ü: 'u', ú: 'u' };

  function vogal(x, tonica, seg, q) {
    const v = x.v, b = v[0];
    if (v === 'ão') return 'ɐ̃w';
    if (v === 'ao') return 'aw';
    if (v === 'ãe') return 'ɐ̃j';
    if (v === 'õe') return 'õj';
    if (x.coda) {
      if ('eéê'.includes(b) && x.fim) return 'ɐ̃j';
      if (b === 'a' && x.fim && !tonica) return 'ɐ̃w';
      return { a: 'ɐ̃', á: 'ɐ̃', â: 'ɐ̃', ã: 'ɐ̃', e: 'ẽ', é: 'ẽ', ê: 'ẽ', i: 'ĩ', í: 'ĩ', y: 'ĩ', o: 'õ', ó: 'õ', ô: 'õ', õ: 'õ', u: 'ũ', ú: 'ũ' }[b] || b;
    }
    if (b === 'ã') return 'ɐ̃';
    if (b === 'õ') return 'õ';
    let s = '';
    if (v.length > 1) {
      if (v === 'ou') return 'o';
      s = v[1] === 'u' ? 'w' : 'j';
    }
    let n;
    if (!tonica && !s) n = ATONAS[b];
    else if (b === 'a') n = !s && seg && 'mnɲ'.includes(seg) ? 'ɐ' : 'a';
    else if (b === 'e') n = !s && q && /[ɛe]/.test(q) ? q : 'e';
    else if (b === 'o') n = !s && q && /[ɔo]/.test(q) ? q : 'o';
    else n = ATONAS[b];
    return n + s;
  }

  // q: timbre conhecido da vogal tónica (ɛ e ɔ o); x: som do «x» (s z ks)
  function chave(palavra, q, x) {
    const a = typeof palavra === 'string' ? analisa(palavra) : palavra;
    if (a.t < 0) return null;
    const i0 = a.nuc[a.t];
    let cons = '', vog = '';
    for (let i = i0; i < a.ps.length; i++) {
      const pc = a.ps[i];
      if (pc.v) {
        const f = vogal(pc, i === i0, a.ps[i + 1] && a.ps[i + 1].c, q);
        cons += f; vog += f + '.';
      } else cons += pc.c === 'x' ? (x || 'ʃ') : pc.c;
    }
    return { rima: cons, toante: vog };
  }
  // Ignora o timbre aberto/fechado e o plural.
  const solta = k => k.replace(/ɛ/g, 'e').replace(/ɔ/g, 'o').replace(/ʃ$/, '');

  // A vogal tónica é um «e» ou «o» cujo timbre a escrita não mostra?
  function duvida(palavra) {
    const a = analisa(palavra);
    if (a.t < 0) return null;
    const x = a.ps[a.nuc[a.t]];
    return !x.coda && (x.v === 'e' || x.v === 'o') ? x.v : null;
  }
  // Terminação escrita, da vogal tónica ao fim.
  function cauda(palavra) {
    const a = analisa(palavra);
    if (a.t < 0) return '';
    let k = a.t;
    const seps = pecasTexto(a.p);
    return a.p.slice(seps[k] || 0);
  }
  function pecasTexto(p) { // posição, no texto, de cada núcleo
    const ps = pecas(p), pos = [];
    let i = 0;
    for (const x of ps) if (x.v) {
      i = p.indexOf(x.v, i);
      // o «u» mudo de qu/gu não conta
      if (x.v[0] === 'u' && i > 0 && 'qg'.includes(p[i - 1]) && eV(p[i + 1]) && x.v.length === 1) i = p.indexOf(x.v, i + 1);
      pos.push(i); i += x.v.length;
    }
    return pos;
  }

  const CLITICAS = new Set('a o as os e é de do da dos das que se me te lhe lhes nos vos em no na nas um uma uns umas com sem por para pra ao aos à às ou mas nem num numa pelo pela pelos pelas meu teu seu'.split(' ').filter(p => p !== 'é'));

  // Sílabas métricas: até à última tónica, juntando vogais átonas vizinhas (sinalefa).
  function metrica(verso) {
    const ws = verso.match(/[A-Za-zÀ-ÿ]+(?:['’-][A-Za-zÀ-ÿ]+)*/g) || [];
    let n = 0, ultima = 0, antes = null;
    ws.forEach((w, k) => {
      const a = analisa(w);
      if (!a.nuc.length) return;
      const fimVerso = k === ws.length - 1;
      const atona = CLITICAS.has(a.p) && !fimVerso;
      const comeca = a.nuc[0] === 0 && !!a.ps[0].v;
      const tonIni = !atona && a.t === 0;
      const junta = antes && comeca && !(antes.ton) && antes.cadeia < 2 && !(tonIni && a.silabas === 1 && antes.mono);
      const base = junta ? n - 1 : n;
      n = base + a.silabas;
      if (!atona) ultima = base + a.t + 1;
      const uf = a.ps[a.ps.length - 1];
      const acabaV = !!uf.v && !uf.coda && !/[ãõ]/.test(uf.v);
      antes = acabaV ? { ton: !atona && a.t === a.silabas - 1, mono: a.silabas === 1, cadeia: junta && a.silabas === 1 ? antes.cadeia + 1 : 1 } : null;
    });
    return ultima || n;
  }

  raiz.Fonetica = { analisa, chave, solta, duvida, cauda, metrica, limpa, CLITICAS };
  if (typeof module !== 'undefined') module.exports = raiz.Fonetica;
})(typeof window !== 'undefined' ? window : globalThis);
