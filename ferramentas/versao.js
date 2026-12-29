// Põe em index.html a versão de cada ficheiro (app.js?v=…), para o browser não misturar ficheiros antigos com novos.
// Correr depois de mudar um .js ou o .css: node ferramentas/versao.js. Com --ver só confirma.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const raiz = path.join(__dirname, '..'), html = path.join(raiz, 'index.html');
const antes = fs.readFileSync(html, 'utf8');
const depois = antes.replace(/(src|href)="([\w-]+\.(?:js|css))(?:\?v=\w+)?"/g, (_, a, f) => `${a}="${f}?v=${crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz, f))).digest('hex').slice(0, 8)}"`);
if (process.argv.includes('--ver')) { if (antes !== depois) { console.error('index.html desatualizado: corre node ferramentas/versao.js'); process.exit(1); } } else fs.writeFileSync(html, depois);
