// Importação de livros: PDF (texto selecionável ou reconhecido na imagem) e texto simples.
(function (raiz) {
  const base = new URL('.', document.currentScript.src).href;

  // ---------- texto
  function descodifica(buf) {
    const b = new Uint8Array(buf);
    if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); }
  }
  // modo: 'estrofe', 'duas' ou 'tudo'. Linhas com --- (ou quebras de página) mandam sempre.
  function divideTexto(bruto, modo) {
    const t = bruto.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/[\u00a0\t]/g, ' ').replace(/[ ]+$/gm, '').trim();
    if (!t) return { titulo: '', paginas: [] };
    const estrofes = s => s.split(/\n\s*\n/).map(x => x.replace(/^\n+|\s+$/g, '')).filter(x => x.trim());
    const marca = /\n[ ]*(?:-{3,}|\*{3,}|={3,})[ ]*\n|\f/;
    const marcado = marca.test(t);
    let blocos = marcado ? t.split(marca).map(b => estrofes(b)).filter(b => b.length) : [estrofes(t)];
    // título: uma linha isolada no princípio
    let titulo = '';
    const p = blocos[0][0];
    if (!p.includes('\n') && p.length <= 90 && (blocos[0].length > 1 || blocos.length > 1)) {
      titulo = p.replace(/^#+\s*/, ''); blocos[0].shift(); if (!blocos[0].length) blocos.shift();
    }
    let ps;
    if (marcado || modo === 'tudo') ps = blocos.map(b => b.join('\n\n'));
    else {
      const n = modo === 'duas' ? 2 : 1, e = blocos.flat(); ps = [];
      for (let i = 0; i < e.length; i += n) ps.push(e.slice(i, i + n).join('\n\n'));
    }
    return { titulo, paginas: ps };
  }

  // ---------- linhas a partir de pedaços de texto posicionados {s, x, y, w, h}
  function montaLinhas(itens, largura) {
    const ls = [];
    for (const it of itens.filter(i => i.s.trim()).sort((a, b) => a.y - b.y || a.x - b.x)) {
      const l = ls.find(l => Math.abs(l.y - it.y) < Math.min(l.h, it.h) * .5);
      if (l) { l.its.push(it); l.h = Math.max(l.h, it.h); } else ls.push({ y: it.y, h: it.h, its: [it] });
    }
    // cada linha parte-se onde há um vazio grande (duas páginas lado a lado)
    const segs = [];
    for (const l of ls) {
      l.its.sort((a, b) => a.x - b.x);
      let s = null;
      for (const it of l.its) {
        const vao = s ? it.x - s.fim : 0;
        if (!s || vao > l.h * 3) segs.push(s = { y: l.y, h: l.h, x: it.x, fim: it.x + it.w, t: it.s });
        else { s.t += (vao > l.h * .18 && !/\s$/.test(s.t) && !/^\s/.test(it.s) ? ' ' : '') + it.s; s.fim = it.x + it.w; }
      }
    }
    const meio = largura / 2, atravessa = segs.some(s => s.x < meio - s.h && s.fim > meio + s.h);
    const esq = segs.filter(s => s.fim <= meio + s.h), dir = segs.filter(s => s.x >= meio - s.h);
    return !atravessa && esq.length && dir.length ? [esq, dir] : [segs];
  }
  function linhasParaTexto(colunas, altura) {
    return colunas.map(ls => {
      ls = ls.sort((a, b) => a.y - b.y || a.x - b.x);
      // número de página sozinho no topo ou no fundo
      ls = ls.filter(l => !(/^[-–\s]*\d{1,3}[-–\s]*$/.test(l.t) && (l.y < altura * .12 || l.y > altura * .85)));
      const vaos = ls.slice(1).map((l, i) => l.y - ls[i].y).filter(v => v > 0).sort((a, b) => a - b);
      const normal = vaos[Math.floor((vaos.length - 1) / 2)] || 0, menor = vaos[0] || 0;
      const passo = menor && normal > menor * 1.45 ? menor : normal;
      return ls.map((l, i) => (i && l.y - ls[i - 1].y > passo * 1.45 ? '\n' : '') + l.t.replace(/\s+/g, ' ').trim()).join('\n');
    }).filter(t => t.trim()).join('\n\n');
  }

  // ---------- imagem: corta margens lisas
  function corta(c) {
    const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data;
    const lisa = (n, em) => {
      const a = em(n >> 1); let fora = 0;
      for (let i = 0; i < n; i += 2) { const p = em(i); if (Math.abs(d[p] - d[a]) + Math.abs(d[p + 1] - d[a + 1]) + Math.abs(d[p + 2] - d[a + 2]) > 36) fora++; }
      return fora <= n * .002;
    };
    let x0 = 0, x1 = W - 1, y0 = 0, y1 = H - 1;
    const col = x => lisa(y1 - y0 + 1, i => ((y0 + i) * W + x) * 4), lin = y => lisa(x1 - x0 + 1, i => (y * W + x0 + i) * 4);
    while (y0 < y1 && lin(y0)) y0++;
    while (y1 > y0 && lin(y1)) y1--;
    while (x0 < x1 && col(x0)) x0++;
    while (x1 > x0 && col(x1)) x1--;
    while (y0 < y1 && lin(y0)) y0++;
    while (y1 > y0 && lin(y1)) y1--;
    // uma faixa estreita e colorida (céu, chão) é ilustração, não margem
    const branca = (x, y) => { const p = (y * W + x) * 4; return Math.min(d[p], d[p + 1], d[p + 2]) > 244; };
    if (y0 && y0 < H * .3 && !branca(x0, 0)) y0 = 0;
    if (y1 < H - 1 && H - 1 - y1 < H * .3 && !branca(x0, H - 1)) y1 = H - 1;
    if (x0 && x0 < W * .2 && !branca(0, y0)) x0 = 0;
    if (x1 < W - 1 && W - 1 - x1 < W * .2 && !branca(W - 1, y0)) x1 = W - 1;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    if (w * h < W * H * .03 || w < 40 || h < 40) return null;
    const r = document.createElement('canvas'); r.width = w; r.height = h; r.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h);
    return r;
  }
  // Tapa as linhas reconhecidas quando o fundo à volta é liso. Devolve false se alguma ficou por tapar.
  function apagaTexto(c, caixas) {
    const x = c.getContext('2d'); let tudo = true;
    for (const b of caixas) {
      const m = Math.round((b.y1 - b.y0) * .25), mx = m * 3, x0 = Math.max(0, b.x0 - mx), y0 = Math.max(0, b.y0 - m), w = Math.min(c.width - x0, b.x1 - b.x0 + 2 * mx), h = Math.min(c.height - y0, b.y1 - b.y0 + 2 * m);
      if (w < 2 || h < 2) continue;
      const d = x.getImageData(x0, y0, w, h).data, ref = [d[0], d[1], d[2]]; let fora = 0, n = 0;
      for (let i = 0; i < w; i++) for (const j of [0, h - 1]) { const p = (j * w + i) * 4; n++; if (Math.abs(d[p] - ref[0]) + Math.abs(d[p + 1] - ref[1]) + Math.abs(d[p + 2] - ref[2]) > 60) fora++; }
      if (fora > n * .12) { tudo = false; continue; }
      x.fillStyle = `rgb(${ref})`; x.fillRect(x0, y0, w, h);
    }
    return tudo;
  }

  // ---------- reconhecimento de texto (só é carregado quando faz falta)
  let leitor = null;
  function ocr() {
    return (leitor ||= (async () => {
      if (!raiz.Tesseract) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + 'lib/tesseract.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
      const r = await fetch(base + 'lib/por.txt'); if (!r.ok) throw new Error('ocr');
      const data = Uint8Array.from(atob((await r.text()).trim()), c => c.charCodeAt(0));
      let falha; const parte = new Promise((_, no) => { falha = no; });
      const w = await Promise.race([parte, raiz.Tesseract.createWorker([{ code: 'por', data }], 1, { workerPath: base + 'lib/tesseract.worker.js', corePath: base + 'lib/tesseract-core.js', workerBlobURL: false, cacheMethod: 'none', errorHandler: falha })]);
      await w.setParameters({ tessedit_pageseg_mode: '11', user_defined_dpi: '200' });
      return w;
    })().catch(e => { leitor = null; throw e; }));
  }
  async function fechaOcr() { const l = leitor; leitor = null; if (l) try { await (await l).terminate(); } catch { /* já fechado */ } }

  const novaTela = v => { const c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); return c; };

  // passo(i, n, reconhecer) informa o andamento; sinal.parar interrompe.
  async function lePdf(buf, passo, sinal) {
    const lib = await import(base + 'lib/pdf.js');
    lib.GlobalWorkerOptions.workerSrc = base + 'lib/pdf.worker.js';
    const doc = await lib.getDocument({ data: buf, isEvalSupported: false }).promise;
    const r = { titulo: '', paginas: [], semOcr: 0, cortadas: Math.max(0, doc.numPages - 200) };
    try {
      const total = Math.min(200, doc.numPages);
      for (let n = 1; n <= total; n++) {
        if (sinal.parar) return null;
        passo(n, total, false);
        const pg = await doc.getPage(n), v1 = pg.getViewport({ scale: 1 });
        const tc = await pg.getTextContent();
        const itens = tc.items.filter(i => i.str).map(i => { const t = lib.Util.transform(v1.transform, i.transform), h = Math.hypot(t[2], t[3]) || i.height || 10; return { s: i.str, x: t[4], y: t[5], w: i.width, h }; })
          // sombras e contornos repetem o mesmo texto quase no mesmo sítio
          .filter((i, k, l) => !l.slice(0, k).some(o => o.s === i.s && Math.abs(o.x - i.x) < i.h * .3 && Math.abs(o.y - i.y) < i.h * .3));
        let caixa = itens.filter(i => i.s.trim()).map(i => ({ x: i.x, y: i.y - i.h, w: i.w, h: i.h })), esc = 1;
        let texto = linhasParaTexto(montaLinhas(itens, v1.width), v1.height), limpa = true, maior = Math.max(0, ...itens.map(i => i.h));
        const letras = (texto.match(/[A-Za-zÀ-ÿ]/g) || []).length;
        const v = pg.getViewport({ scale: Math.min(4, 1700 / Math.max(v1.width, v1.height)) });
        const c = novaTela(v), x = c.getContext('2d', { willReadFrequently: true });
        // com texto selecionável, desenha a página sem as letras: fica só a ilustração
        if (letras) x.fillText = x.strokeText = () => {};
        await pg.render({ canvasContext: x, viewport: v }).promise;
        let lido = false;
        if (!letras && corta(c)) {
          if (sinal.parar) return null;
          passo(n, total, true);
          try {
            const t = await ocr(), W2 = c.width >> 1, util = w => w.confidence > 60 && /[A-Za-zÀ-ÿ]{2}/.test(w.text);
            let achadas = (await t.recognize(c)).data.words;
            // molduras e contrastes fortes escondem o texto: tenta cada metade à parte
            if (!achadas.some(util)) {
              achadas = [];
              for (const left of [0, W2]) achadas.push(...(await t.recognize(c, { rectangle: { left, top: 0, width: W2, height: c.height } })).data.words);
            }
            // palavra a palavra: as manchas da ilustração dão palavras soltas de pouca confiança
            const traco = s => /^[—–-]+$/.test(s);
            let ws = achadas.filter(w => (w.confidence > 60 && /[A-Za-zÀ-ÿ\d]/.test(w.text)) || (traco(w.text) && w.confidence > 25)).map(w => ({ s: w.text, x: w.bbox.x0, w: w.bbox.x1 - w.bbox.x0, y: w.baseline.y0, b: w.bbox, a: w.bbox.y1 - w.bbox.y0 }));
            const med = ws.map(w => w.a).sort((p, q) => p - q)[ws.length >> 1];
            ws = ws.filter(w => w.a < med * 3 && (traco(w.s) || w.a > med * .3));
            // uma letra isolada, longe de outra palavra da mesma linha, não é texto
            ws = ws.filter(w => w.s.length > 2 || ws.some(o => o !== w && Math.abs(o.y - w.y) < med * .6 && (Math.abs(o.x - w.x - w.w) < med * 1.5 || Math.abs(w.x - o.x - o.w) < med * 1.5)));
            if (ws.some(w => /[A-Za-zÀ-ÿ]{2}/.test(w.s))) {
              lido = true;
              texto = linhasParaTexto(montaLinhas(ws.map(w => ({ ...w, h: med })), c.width), c.height);
              caixa = ws.map(w => ({ x: w.x, y: w.y - med, w: w.w, h: med })); esc = 0; maior = med / v.scale; limpa = apagaTexto(c, ws.map(w => (traco(w.s) ? { ...w.b, y0: w.y - med, y1: w.y } : w.b)));
            }
          } catch { r.semOcr++; }
        }
        // a página fica inteira, com as margens: só confirma que há ilustração
        const img = corta(c) && c;
        // onde o texto estava, e se por baixo é claro ou escuro
        let pos = null, estilo = 'claro';
        if (img && caixa.length) {
          const k = esc ? v.scale : 1, W = c.width, H = c.height, menor = Math.min(W, H) / 100, lim = (q, n) => Math.round(Math.min(n - 1, Math.max(0, q * k)));
          const x0 = lim(Math.min(...caixa.map(b => b.x)), W), y0 = lim(Math.min(...caixa.map(b => b.y)), H), x1 = lim(Math.max(...caixa.map(b => b.x + b.w)), W), y1 = lim(Math.max(...caixa.map(b => b.y + b.h)), H);
          if (x0 < W * .7 && y0 < H * .9) pos = { x: Math.max(0, x0 - 2.6 * menor) / W * 100, y: Math.max(0, y0 - 2.7 * menor) / H * 100, w: 0 }; // menos a margem da caixa do texto
          const d = x.getImageData(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)).data; let claros = 0, escuros = 0, n = 0;
          for (let p = 0; p < d.length; p += 28) { const l = d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11; n++; if (l > 190) claros++; else if (l < 110) escuros++; }
          if (claros > n * .95) estilo = 'letraescura'; else if (escuros > n * .95) estilo = 'letraclara';
        }
        const mm = q => q / v.scale * 25.4 / 72; // tamanho real no PDF
        r.paginas.push({ pos, estilo, dim: img && { l: mm(img.width), a: mm(img.height) }, texto, tela: img, usarImagem: !!img && limpa, incluir: !!(texto || img), lido, maior });
        pg.cleanup();
      }
      // Capa: primeira página com poucas palavras e letra maior do que no resto.
      const [a, ...resto] = r.paginas, meta = await doc.getMetadata().catch(() => null);
      const ps = a ? a.texto.split(/\s+/).filter(Boolean).length : 0;
      if (a && resto.length && ps && ps <= 16 && a.maior > 1.25 * Math.max(...resto.map(p => p.maior))) {
        r.titulo = a.texto.split(/\n\s*\n/)[0].replace(/\n/g, ' ').slice(0, 90); a.capa = true; a.incluir = false;
      } else r.titulo = (meta && meta.info && typeof meta.info.Title === 'string' && !/\.(docx?|indd|pdf|pptx?)$|^untitled|^microsoft/i.test(meta.info.Title) ? meta.info.Title : '').slice(0, 90);
      return r;
    } finally { doc.destroy(); await fechaOcr(); }
  }

  // ---------- Google Docs: só documentos partilhados por link, lidos diretamente pelo browser
  function linkDocs(s) {
    const m = String(s).trim().match(/^(?:https?:\/\/)?docs\.google\.com\/document\/(?:u\/\d+\/)?d\/(?!e\/)([\w-]{20,})(\S*)$/i);
    if (!m) return null;
    const q = new URLSearchParams((m[2].split('?')[1] || '').split('#')[0]), r = new URLSearchParams();
    for (const k of ['tab', 'resourcekey']) if (q.get(k)) r.set(k, q.get(k));
    return formato => { r.set('format', formato); return `https://docs.google.com/document/d/${m[1]}/export?${r}`; };
  }
  // Passa o documento a texto: um parágrafo por linha, --- nas quebras de página e nas linhas horizontais.
  function htmlParaTexto(html) {
    const d = new DOMParser().parseFromString(html, 'text/html');
    // comentários à margem: a chamada no texto e a caixa no fim
    for (const a of d.querySelectorAll('a[id^="cmnt"]')) if (/^cmnt\d/.test(a.id)) (a.closest('div') || a).remove(); else (a.closest('sup') || a).remove();
    for (const b of d.querySelectorAll('br')) b.replaceWith('\n');
    let t = '';
    for (const e of d.body.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,hr')) {
      if (e.tagName === 'HR') t += '\n\n---\n\n';
      else if (!e.querySelector('p,li')) t += e.textContent + (/^H\d$/.test(e.tagName) || /\b(sub)?title\b/.test(e.className) ? '\n\n' : '\n');
    }
    return { texto: t.replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').replace(/^(\s*---\n)+|(\n---\s*)+$/g, '').trim(), imagens: d.images.length };
  }
  async function leDocs(url, formato, sinal) {
    const r = await fetch(url(formato), { credentials: 'omit', referrerPolicy: 'no-referrer', signal: sinal });
    if (!r.ok) throw new Error('docs ' + r.status);
    const m = (r.headers.get('content-disposition') || '').match(/filename\*=UTF-8''([^;]+)/i);
    let nome = ''; try { nome = m ? decodeURIComponent(m[1]).replace(/\.\w+$/, '') : ''; } catch { /* sem nome */ }
    return { nome: nome.slice(0, 90), buf: await r.arrayBuffer() };
  }

  raiz.Importar = { linkDocs, htmlParaTexto, leDocs, descodifica, divideTexto, montaLinhas, linhasParaTexto, lePdf };
})(window);
