#!/usr/bin/env bash
# Volta a gerar dados/lexico.csv e dados/sinonimos.csv a partir das fontes abertas.
# Precisa de: node, curl, python3 com o pacote wordfreq.
# Uso: ferramentas/gerar.sh [pasta-temporaria]
set -euo pipefail
aqui="$(cd "$(dirname "$0")" && pwd)"
tmp="${1:-$(mktemp -d)}"
lo=https://raw.githubusercontent.com/LibreOffice/dictionaries/master/pt_PT
wp=https://raw.githubusercontent.com/CUNY-CL/wikipron/master/data/scrape/tsv
for u in $lo/pt_PT.dic $lo/pt_PT.aff $lo/th_pt_PT.dat $wp/por_latn_po_broad.tsv; do
  [ -f "$tmp/$(basename "$u")" ] || curl -sSf -o "$tmp/$(basename "$u")" "$u"
done
python3 - "$tmp/frequencias.tsv" <<'P'
import sys
from wordfreq import top_n_list, zipf_frequency
with open(sys.argv[1], 'w') as f:
    for w in top_n_list('pt', 400000):
        f.write(f"{w}\t{zipf_frequency(w, 'pt')}\n")
P
node "$aqui/gerar.js" "$tmp" "$aqui/../dados"
