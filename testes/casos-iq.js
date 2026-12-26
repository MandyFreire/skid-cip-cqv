// Casos do protocolo IQ-001. Verificam a instalação antes de qualquer ensaio de operação.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { SIM } = require('./bancada');
const RAIZ = path.join(SIM, '..');
const P = (acao, esperado, exec) => ({ acao, esperado, exec });
const R = (ok, obtido) => ({ ok: !!ok, obtido });
const ler = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
const pkg = () => JSON.parse(ler(SIM, 'package.json'));
const fluxo = () => JSON.parse(ler(SIM, 'flows.json'));
const codigo = (id) => fluxo().find((n) => n.id === id).func;
const dados = () => JSON.parse(ler(RAIZ, 'docs/dados/requisitos.json'));

module.exports = [
{ id: 'IQ-01', titulo: 'Documentos de projeto disponíveis', urs: ['URS-28'], passos: [
  P('Conferir a presença de URS, especificação funcional, análise de risco e protocolos.', 'Todos os arquivos presentes.', async () => { const f = ['PV-001_Plano_de_Validacao', 'URS-001_Requisitos_do_Usuario', 'FS-001_Especificacao_Funcional', 'RA-001_Analise_de_Risco', 'IQ-001_Protocolo_IQ', 'OQ-001_Protocolo_OQ'].map((x) => `docs/${x}.md`); const falta = f.filter((x) => !fs.existsSync(path.join(RAIZ, x))); return R(!falta.length, falta.length ? 'Faltam: ' + falta : `${f.length} documentos presentes`); }) ] },
{ id: 'IQ-02', titulo: 'Plataforma', urs: ['URS-28'], passos: [
  P('Ler a versão do Node.js.', 'Versão 22, igual ou superior a 22.9.', async () => { const [a, b] = process.versions.node.split('.').map(Number); return R(a === 22 && b >= 9, process.version); }),
  P('Ler a versão instalada do Node-RED.', '5.0.12.', async () => { const v = JSON.parse(ler(SIM, 'node_modules/node-red/package.json')).version; return R(v === '5.0.12', v); }) ] },
{ id: 'IQ-03', titulo: 'Dependências', urs: ['URS-28'], passos: [
  P('Comparar as dependências instaladas com o arquivo de travamento.', 'Sem pacote ausente ou inválido.', async () => { try { execFileSync('npm', ['ls', '--all', '--omit=optional'], { cwd: SIM, stdio: 'pipe' }); return R(true, 'npm ls sem erro'); } catch (e) { return R(false, String(e.stderr || e.message).slice(0, 300)); } }) ] },
{ id: 'IQ-04', titulo: 'Itens de configuração', urs: ['URS-26', 'URS-28'], passos: [
  P('Calcular o SHA-256 dos itens e comparar com configuracao/manifesto.json.', 'Todos iguais ao manifesto da versão.', async () => { const m = JSON.parse(ler(RAIZ, 'configuracao/manifesto.json')); const dif = Object.entries(m.itens).filter(([f, h]) => sha(ler(RAIZ, f)) !== h).map(([f]) => f); return R(!dif.length && m.versao === pkg().version, dif.length ? 'Diferentes: ' + dif : `${Object.keys(m.itens).length} itens iguais, versão ${m.versao}`); }),
  P('Conferir se o código dentro de flows.json é igual ao de src/.', 'Sete funções e a tela idênticas.', async () => { const mapa = { partida: 'partida', relogio: 'relogio', controle: 'controle', intertrav: 'intertravamentos', planta: 'planta', ensaio: 'ensaio', api: 'api' }; const dif = Object.entries(mapa).filter(([id, a]) => codigo(id) !== ler(SIM, 'src', a + '.js')).map(([id]) => id); const tela = fluxo().find((n) => n.id === 'ihm').template === ler(SIM, 'ihm.html'); return R(!dif.length && tela, dif.length ? 'Diferentes: ' + dif : '7 funções e a tela idênticas'); }) ] },
{ id: 'IQ-05', titulo: 'Partida do sistema', urs: ['URS-28'], passos: [
  P('Ligar o Node-RED e ler o registro de partida.', 'Fluxos iniciados, sem erro e sem nó desconhecido.', async (b) => { const ruim = b.log.split('\n').filter((l) => /\[error\]|unknown|missing/i.test(l)); return R(/Started flows/.test(b.log) && !ruim.length, ruim.length ? ruim.join(' | ') : 'Started flows, sem erro'); }) ] },
{ id: 'IQ-06', titulo: 'Configuração de segurança', urs: ['URS-20', 'URS-26'], passos: [
  P('Carregar settings.js sem variáveis de ambiente.', 'Servidor em 127.0.0.1, editor desligado, ensaio desligado, aceleração 1x, sessão de 10 min, 3 tentativas.', async (b) => {
    const s = JSON.parse(execFileSync(process.execPath, ['-e', `const s=require(${JSON.stringify(path.join(SIM, 'settings.js'))}),g=s.functionGlobalContext;console.log(JSON.stringify({h:s.uiHost,e:s.httpAdminRoot,t:g.ensaio,a:g.aceleracao,s:g.registro.cfg}))`], { env: { PATH: process.env.PATH, CIP_DADOS: b.dir + '-cfg' } }).toString());
    return R(s.h === '127.0.0.1' && s.e === false && s.t === false && s.a === 1 && s.s.sessaoMin === 10 && s.s.tentativasMax === 3, `${s.h}, editor ${s.e ? 'ligado' : 'desligado'}, ensaio ${s.t ? 'ligado' : 'desligado'}, ${s.a}x, ${s.s.sessaoMin} min, ${s.s.tentativasMax} tentativas`); }) ] },
{ id: 'IQ-07', titulo: 'Entradas e saídas', urs: ['URS-28'], passos: [
  P('Comparar a lista de entradas e saídas da FS-001 com o programa e com o modelo.', 'Todos os pontos presentes, com a mesma escala.', async () => {
    const io = dados().io, c = codigo('controle'), p = codigo('planta'), falta = [];
    for (const [tag, , tipo, esc] of io) { const t = tag.replace('-', ''); if (tipo.includes('4-20')) { const k = new RegExp(`${t}: ${esc.match(/a (\d+)/)[1]}\\b`); if (!k.test(c) || !k.test(p)) falta.push(tag); } else if (tipo.startsWith('Saída') && !new RegExp(`\\b${t}: 0`).test(c)) falta.push(tag); }
    if (!/painelConectado/.test(c) || !/emergencia/.test(c)) falta.push('ZS-101/HS-101');
    return R(!falta.length, falta.length ? 'Divergentes: ' + falta : `${io.length} pontos conferidos`); }) ] },
{ id: 'IQ-08', titulo: 'Alarmes e intertravamentos', urs: ['URS-28'], passos: [
  P('Comparar as listas da FS-001 com o programa.', '14 alarmes e 8 intertravamentos presentes.', async () => { const c = codigo('controle') + codigo('partida'), it = codigo('intertrav'); const fa = dados().alarmes.map((a) => a[0]).filter((a) => !c.includes(`'${a}'`)); const fi = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'IT-0' + i).filter((i) => !it.includes(i)); return R(!fa.length && !fi.length && dados().alarmes.length === 14, fa.concat(fi).length ? 'Faltam: ' + fa.concat(fi) : '14 alarmes e 8 intertravamentos'); }) ] },
{ id: 'IQ-09', titulo: 'Usuários e senhas', urs: ['URS-19', 'URS-28'], passos: [
  P('Ler o arquivo de usuários.', 'Um usuário por perfil, senha só como hash com sal individual.', async (b) => { const t = ler(b.dir, 'usuarios.json'), u = Object.values(JSON.parse(t)); const aberta = Object.values(b.senhas).some((s) => t.includes(s)); return R(new Set(u.map((x) => x.papel)).size === 4 && new Set(u.map((x) => x.sal)).size === 4 && u.every((x) => /^[0-9a-f]{64}$/.test(x.hash)) && !aberta, `${u.length} usuários, 4 perfis, 4 sais distintos, nenhuma senha em texto aberto`); }) ] },
{ id: 'IQ-10', titulo: 'Relógio', urs: ['URS-24', 'URS-28'], passos: [
  P('Comparar o relógio da máquina com o cabeçalho Date de um servidor externo.', 'Diferença de até 5 s.', async () => { const t = execFileSync('curl', ['-sI', 'https://registry.npmjs.org/node-red']).toString().match(/^date: (.+)$/im); const d = Math.abs(Date.now() - Date.parse(t[1])) / 1000; return R(d <= 5, `${d.toFixed(1).replace('.', ',')} s`); }) ] },
{ id: 'IQ-11', titulo: 'Instrumentos e calibração', urs: ['URS-28'], naoAplicavel: 'Instrumentos virtuais. Em um skid físico, este item exige certificado de calibração vigente de FT-101, TT-101, TT-102, CT-101, CT-102, LT-101 e PT-101.', passos: [] }
];
