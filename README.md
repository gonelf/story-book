# Livro de rimas

Oficina para escrever livros infantis em verso, em português de Portugal.

- **Página a página**: pré-visualização sempre visível, setas e miniaturas para mudar de página, texto editável com atualização imediata, texto por cima da imagem, que se arrasta e alarga; cor e letra. A imagem entra inteira e também se arrasta e redimensiona. Tamanho das páginas e das imagens em Definições. Anular e refazer com Ctrl/⌘+Z e Ctrl/⌘+Shift+Z (ou Ctrl+Y).
- **Rimas**: marca os versos que rimam, avisa quando falham o esquema (AABB, ABAB…) e conta sílabas métricas.
- **Palavras**: rimas perfeitas, quase rimas e toantes, com filtros; sinónimos na mesma forma (gatos → bichanos), com destaque para os que mantêm a rima.
- **Ideias**: palavras ligadas a uma ideia que rimam com as de outra (cansado × dormir), entre si ou com uma palavra dada. Se a palavra tiver vários sentidos (ramo), usa o que combina com os versos e deixa trocar.
- **Importar**: PDF, texto ou link do Google Docs (partilhado com «Qualquer pessoa com o link»), com revisão página a página. Do PDF saem o texto e a ilustração; se a página for uma imagem, o texto é reconhecido (OCR em português). Tudo corre no browser: os ficheiros não são enviados para nenhum serviço de conversão. O documento do Google é pedido diretamente ao Google.
- **Telemóvel**: separadores Página, Texto e Palavras; texto e imagem movem-se com o dedo.
- **Livro**: modo de leitura, ficheiro para imprimir ou guardar em PDF, cópia de segurança.

## Usar

```bash
git clone https://github.com/gonelf/story-book && cd story-book
python3 -m http.server 8080   # abrir http://localhost:8080
```

Não tem dependências nem compilação. Aqui os livros ficam guardados no browser (IndexedDB); publicado como artefacto no Claude, ficam na conta de quem o usa.

## Ficheiros

- `fonetica.js`: sílabas, tónica, chave de rima e métrica.
- `motor.js`: procura de rimas e sinónimos.
- `app.js`, `index.html`, `estilo.css`: a página.
- `importar.js`: leitura de PDF e texto.
- `lib/`: PDF.js 4.10.38, Tesseract.js 5.1.1 e modelo português (`por.txt`, em base64), licença Apache 2.0. Única alteração, em `tesseract.worker.js`: o nome da língua vem de `code` e não de `data` (erro da versão 5.1.1 com modelos passados em memória).
- `dados/`: gerados por `ferramentas/gerar.sh`; não editar à mão.
- `dados/sentidos.bin`: gerado por `ferramentas/gerar-sentidos.py`; volta a gerá-lo se o léxico mudar.
- `ferramentas/versao.js`: correr depois de mudar um `.js` ou o `.css`, para o browser ir buscar a versão nova.
- `ferramentas/testar.js`: testes (`node ferramentas/testar.js`; com palavras a seguir, mostra os resultados).

## Fontes e licenças dos dados

- Dicionário e sinónimos: Projeto Natura (Universidade do Minho) / LibreOffice pt_PT, GPL/LGPL/MPL.
- Pronúncia: Wikcionário via [WikiPron](https://github.com/CUNY-CL/wikipron), CC BY-SA.
- Frequências: [wordfreq](https://github.com/rspeer/wordfreq), CC BY-SA 4.0.
- Ideias: vetores [fastText](https://fasttext.cc/docs/en/crawl-vectors.html) do português, reduzidos a 128 dimensões, CC BY-SA 3.0.

A métrica é aproximada. Onde não há pronúncia conhecida, o timbre de «e» e «o» é estimado pela terminação. Palavras impróprias para crianças são retiradas das sugestões.
