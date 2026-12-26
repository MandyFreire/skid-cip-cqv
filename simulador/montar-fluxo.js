// Monta flows.json a partir de src/*.js e ihm.html. O arquivo gerado é o item de configuração qualificado.
const fs = require('fs');
const path = require('path');
const ler = (n) => fs.readFileSync(path.join(__dirname, n), 'utf8');
const versao = require('./package.json').version;
const nos = [];
const aba = (id, label, info) => nos.push({ id, type: 'tab', label, disabled: false, info });
const no = (z, id, type, name, x, y, wires, extra = {}) => nos.push({ id, type, z, name, x, y, wires, ...extra });
const fn = (z, id, name, arq, x, y, wires) => no(z, id, 'function', name, x, y, wires, { func: ler('src/' + arq), outputs: wires.length, timeout: 0, noerr: 0, initialize: '', finalize: '', libs: [] });
const nota = (z, id, name, x, y) => no(z, id, 'comment', name, x, y, undefined, { info: '' });

aba('tab_ctl', '1. Controle', `Sistema em qualificação, versão ${versao}.`);
aba('tab_api', '2. Acesso, registros e IHM', `Sistema em qualificação, versão ${versao}.`);
aba('tab_sim', '3. Planta simulada', 'Ferramenta de ensaio. Não faz parte do sistema em qualificação.');

nota('tab_ctl', 'nc1', 'Pulso de 100 ms, processado em passos de 0,5 s de processo', 260, 40);
no('tab_ctl', 'pulso', 'inject', 'Pulso 100 ms', 130, 180, [['relogio']], { props: [], repeat: '0.1', crontab: '', once: true, onceDelay: 0.5, topic: '' });
no('tab_ctl', 'inicio', 'inject', 'Partida', 120, 100, [['partida']], { props: [], repeat: '', crontab: '', once: true, onceDelay: 0.1, topic: '' });
fn('tab_ctl', 'partida', 'Inicialização segura', 'partida.js', 320, 100, []);
fn('tab_ctl', 'relogio', 'Relógio de processo', 'relogio.js', 320, 180, [['controle']]);
fn('tab_ctl', 'controle', 'Sequenciador CIP', 'controle.js', 530, 180, [['intertrav']]);
fn('tab_ctl', 'intertrav', 'Intertravamentos', 'intertravamentos.js', 730, 180, [['para_planta']]);
no('tab_ctl', 'para_planta', 'link out', 'saídas para a planta', 875, 180, undefined, { mode: 'link', links: ['da_ctl'], wires: [] });
no('tab_ctl', 'da_planta', 'link in', 'entradas da planta', 195, 240, [['relogio']], { links: ['para_ctl'] });
no('tab_ctl', 'erros', 'catch', 'Erro de execução', 140, 320, [['log']], { scope: null, uncaught: false });
no('tab_ctl', 'log', 'debug', 'Registro de erro', 340, 320, [], { active: true, tosidebar: false, console: true, tostatus: false, complete: 'error', targetType: 'msg' });

no('tab_sim', 'da_ctl', 'link in', 'saídas do controle', 95, 100, [['planta']], { links: ['para_planta'] });
fn('tab_sim', 'planta', 'Modelo do skid e instrumentos', 'planta.js', 300, 100, [['para_ctl']]);
no('tab_sim', 'para_ctl', 'link out', 'entradas para o controle', 495, 100, undefined, { mode: 'link', links: ['da_planta'], wires: [] });
no('tab_sim', 'h_ens', 'http in', '', 140, 200, [['ensaio']], { url: '/sim/ensaio', method: 'post', upload: false, swaggerDoc: '' });
fn('tab_sim', 'ensaio', 'Injeção de falhas', 'ensaio.js', 350, 200, [['r_ens']]);
no('tab_sim', 'r_ens', 'http response', '', 530, 200, [], { statusCode: '', headers: {} });

const rotas = [
  ['post', '/api/login', 'login'], ['post', '/api/logout', 'logout'], ['get', '/api/estado', 'estado'], ['post', '/api/comando', 'comando'],
  ['post', '/api/receita', 'receita'], ['get', '/api/auditoria', 'auditoria'], ['get', '/api/ciclos', 'ciclos'], ['get', '/api/ciclos/:id', 'ciclos'], ['post', '/api/usuarios/desbloquear', 'usuarios']
];
rotas.forEach(([method, url, rota], i) => {
  const y = 80 + i * 50;
  no('tab_api', 'h' + i, 'http in', '', 160, y, [['m' + i]], { url, method, upload: false, swaggerDoc: '' });
  no('tab_api', 'm' + i, 'change', 'rota ' + rota, 400, y, [['api']], { rules: [{ t: 'set', p: 'rota', pt: 'msg', to: rota, tot: 'str' }], action: '', property: '', from: '', to: '', reg: false });
});
fn('tab_api', 'api', 'Acesso e comandos', 'api.js', 630, 280, [['resp']]);
no('tab_api', 'resp', 'http response', '', 810, 280, [], { statusCode: '', headers: {} });
no('tab_api', 'h_ihm', 'http in', '', 160, 560, [['ihm']], { url: '/', method: 'get', upload: false, swaggerDoc: '' });
no('tab_api', 'ihm', 'template', 'Tela da IHM', 400, 560, [['r_ihm']], { field: 'payload', fieldType: 'msg', format: 'html', syntax: 'plain', template: ler('ihm.html'), output: 'str' });
no('tab_api', 'r_ihm', 'http response', '', 630, 560, [], { statusCode: '200', headers: { 'content-type': 'text/html; charset=utf-8' } });

for (const n of nos) if (n.wires === undefined) { if (n.type === 'tab') delete n.wires; else n.wires = []; }
fs.writeFileSync(path.join(__dirname, 'flows.json'), JSON.stringify(nos, null, 2) + '\n');
console.log(`flows.json gerado: ${nos.length} nós, versão ${versao}`);
