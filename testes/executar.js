// Executa um protocolo e grava a evidência bruta em evidencias/<execucao>/.
// Uso: node executar.js oq|iq --exec EXEC-01 [--casos OQ-01,OQ-02]
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { Bancada, SIM } = require('./bancada');
const RAIZ = path.join(SIM, '..');
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
const tipo = process.argv[2];
const exec = arg('exec');
if (!['iq', 'oq'].includes(tipo) || !exec) { console.error('Uso: node executar.js iq|oq --exec NOME [--casos ID,ID]'); process.exit(2); }
const so = arg('casos') ? arg('casos').split(',') : null;
const casos = require('./casos-' + tipo).filter((c) => !so || so.includes(c.id));
const saida = path.join(RAIZ, 'evidencias', exec);
if (fs.existsSync(saida)) { console.error(`${saida} já existe. Evidência não é sobrescrita.`); process.exit(2); }
const sha = (a) => crypto.createHash('sha256').update(fs.readFileSync(a)).digest('hex');
const git = (...a) => { try { return execFileSync('git', a, { cwd: RAIZ }).toString().trim(); } catch { return null; } };

let navegador;
const tela = (caso) => ({
  async abrir(url) {
    if (!navegador) navegador = await require('puppeteer-core').launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--no-proxy-server'] });
    const pg = await navegador.newPage(); await pg.setViewport({ width: 1280, height: 720 }); await pg.goto(url); return pg;
  },
  textos: (pg, ids) => pg.evaluate((l) => Object.fromEntries(l.map((i) => [i, document.getElementById(i).textContent])), ids),
  foto: (pg, nome) => pg.screenshot({ path: path.join(saida, `${caso}_${nome}.png`) })
});

(async () => {
  fs.mkdirSync(saida, { recursive: true });
  const rel = { execucao: exec, protocolo: tipo === 'iq' ? 'IQ-001' : 'OQ-001', versaoSoftware: require(path.join(SIM, 'package.json')).version, shaFluxo: sha(path.join(SIM, 'flows.json')), commit: git('rev-parse', '--short', 'HEAD'), alteracoesPendentes: !!git('status', '--porcelain', '--', 'simulador', 'testes'), node: process.version, inicio: new Date().toISOString(), casos: [] };
  // Grupos independentes, cada um com o próprio Node-RED e a própria pasta de dados
  const GRUPOS = tipo === 'iq' ? 1 : 4;
  const fila = [...casos];
  await Promise.all(Array.from({ length: GRUPOS }, async (_, g) => {
  let comum;
  for (let c = fila.shift(); c; c = fila.shift()) {
    const r = { id: c.id, titulo: c.titulo, urs: c.urs, grupo: g + 1, inicio: new Date().toISOString(), passos: [] };
    if (c.naoAplicavel) { r.resultado = 'N/A'; r.justificativa = c.naoAplicavel; r.fim = r.inicio; rel.casos.push(r); console.log(`${c.id} N/A`); continue; }
    const propria = !!(c.bancada || c.isolado);
    const b = propria ? await new Bancada(c.bancada).ligar() : (comum ||= await new Bancada(tipo === 'iq' ? { ensaio: false, aceleracao: 1 } : {}).ligar());
    const m = {};
    for (const [i, p] of c.passos.entries()) {
      let o; try { o = await p.exec(b, m, tela(c.id)); } catch (e) { o = { ok: false, obtido: 'Erro na execução: ' + e.message }; }
      r.passos.push({ n: i + 1, acao: p.acao, esperado: p.esperado, obtido: o.obtido, resultado: o.ok ? 'PASSA' : 'FALHA', data: new Date().toISOString() });
      console.log(`${c.id}.${i + 1} ${o.ok ? 'PASSA' : 'FALHA'} ${o.obtido}`);
    }
    r.resultado = r.passos.every((p) => p.resultado === 'PASSA') ? 'APROVADO' : 'REPROVADO'; r.fim = new Date().toISOString();
    rel.casos.push(r);
    if (m.id && fs.existsSync(path.join(b.dir, 'ciclos', m.id + '.csv'))) for (const x of ['.csv', '.json']) { const o = path.join(b.dir, 'ciclos', m.id + x); if (fs.existsSync(o)) fs.copyFileSync(o, path.join(saida, `${c.id}_${m.id}${x}`)); }
    if (propria) { fs.copyFileSync(path.join(b.dir, 'auditoria.jsonl'), path.join(saida, `${c.id}_auditoria.jsonl`)); await b.desligar(); }
  }
  if (comum) { fs.copyFileSync(path.join(comum.dir, 'auditoria.jsonl'), path.join(saida, `grupo${g + 1}_auditoria.jsonl`)); fs.writeFileSync(path.join(saida, `grupo${g + 1}_node-red.log.txt`), comum.log.replaceAll(RAIZ, '.')); await comum.desligar(); }
  }));
  rel.casos.sort((a, b) => a.id.localeCompare(b.id));
  if (navegador) await navegador.close();
  rel.fim = new Date().toISOString();
  rel.resumo = { aprovados: rel.casos.filter((c) => c.resultado === 'APROVADO').length, reprovados: rel.casos.filter((c) => c.resultado === 'REPROVADO').map((c) => c.id), naoAplicaveis: rel.casos.filter((c) => c.resultado === 'N/A').length, passos: rel.casos.reduce((a, c) => a + c.passos.length, 0) };
  fs.writeFileSync(path.join(saida, 'resultado.json'), JSON.stringify(rel, null, 2) + '\n');
  const arqs = fs.readdirSync(saida).sort();
  fs.writeFileSync(path.join(saida, 'SHA256SUMS'), arqs.map((a) => `${sha(path.join(saida, a))}  ${a}`).join('\n') + '\n');
  console.log(JSON.stringify(rel.resumo));
  process.exit(0);
})();
