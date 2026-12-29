#!/usr/bin/env python3
"""Volta a gerar dados/sentidos.bin (que palavras andam perto de que ideias) a partir de dados/lexico.csv.

Precisa de: python3 com numpy e cerca de 1,2 GB para o ficheiro da fastText.
Uso: ferramentas/gerar-sentidos.py [cc.pt.300.vec.gz ou .vec]

Formato: uint32 com o tamanho do texto, uint32 com o número de dimensões, as palavras separadas por |
em UTF-8 e, por palavra, um valor de 4 bits por dimensão (-7 a 7, guardado com +8, o primeiro na metade baixa).
"""
import gzip, struct, sys, urllib.request
from pathlib import Path
import numpy as np

FONTE = 'https://dl.fbaipublicfiles.com/fasttext/vectors-crawl/cc.pt.300.vec.gz'
DIMS, LINHAS = 128, 500_000
dados = Path(__file__).resolve().parent.parent / 'dados'


def entra(z, leituras):
    # formas conjugadas pouco usadas só ocupavam espaço
    rs = [l.split(':') for l in leituras.split()]
    conjugada = all(c == 'v' and not et.startswith(('inf', 'ppa')) for c, _, et in rs)
    return z >= (25 if conjugada else 10)


lexico = [l.split('|') for l in (dados / 'lexico.csv').read_text('utf8').split('\n')[1:] if l]
quero = [w for w, z, _, ls in lexico if entra(int(z), ls)]
falta, vet = set(quero), {}
if len(sys.argv) > 1:
    f = open(sys.argv[1], 'rb') if sys.argv[1].endswith(('.vec', '.txt')) else gzip.open(sys.argv[1])
else:
    f = gzip.open(urllib.request.urlopen(FONTE))
for i, l in enumerate(f):
    if i > LINHAS:
        break
    w, _, r = l.decode('utf8', 'replace').partition(' ')
    if i and w in falta:
        falta.discard(w)
        vet[w] = np.array(r.split(), dtype=np.float32)
ws = [w for w in quero if w in vet]
X = np.stack([vet[w] for w in ws])
X -= X.mean(0)
X /= np.linalg.norm(X, axis=1, keepdims=True)
_, eixos = np.linalg.eigh(X.T @ X)
Y = X @ eixos[:, ::-1][:, :DIMS]
Y /= Y.std(axis=1, keepdims=True)
Q = (np.clip(np.round(Y * 2.6), -7, 7) + 8).astype(np.uint8)
texto = '|'.join(ws).encode()
(dados / 'sentidos.bin').write_bytes(struct.pack('<II', len(texto), DIMS) + texto + (Q[:, ::2] | Q[:, 1::2] << 4).tobytes())
print(len(ws), 'palavras')
if '--testa' in sys.argv:
    q = np.random.default_rng(1).choice(min(20000, len(ws)), 400, replace=False)
    topo = lambda M: np.argsort(-(M[q] @ M.T), axis=1)[:, 1:51]
    D = Q.astype(np.float32) - 8
    D /= np.linalg.norm(D, axis=1, keepdims=True)
    print('vizinhas em comum com os vetores completos:', np.mean([len(set(a) & set(b)) / 50 for a, b in zip(topo(X), topo(D))]).round(3))
