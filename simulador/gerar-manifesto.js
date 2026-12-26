// Registra o SHA-256 de cada item de configuração da versão atual.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const raiz = path.join(__dirname, '..');
const itens = ['simulador/flows.json', 'simulador/settings.js', 'simulador/lib/registro.js', 'simulador/ihm.html', 'simulador/package.json', 'simulador/package-lock.json',
  ...fs.readdirSync(path.join(__dirname, 'src')).sort().map((f) => 'simulador/src/' + f)];
const m = { versao: require('./package.json').version, itens: Object.fromEntries(itens.map((f) => [f, crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz, f))).digest('hex')])) };
fs.mkdirSync(path.join(raiz, 'configuracao'), { recursive: true });
fs.writeFileSync(path.join(raiz, 'configuracao/manifesto.json'), JSON.stringify(m, null, 2) + '\n');
console.log(`Manifesto da versão ${m.versao}: ${itens.length} itens`);
