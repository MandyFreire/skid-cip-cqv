// Bancada de ensaio: sobe o Node-RED real em outro processo e conversa com ele só por HTTP e arquivos.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const SIM = path.join(__dirname, '..', 'simulador');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let porta = 20000 + (process.pid % 2000) * 20; // faixa própria de cada execução

class Bancada {
  constructor(opc = {}) {
    this.opc = { ensaio: true, aceleracao: 240, ...opc };
    this.dir = opc.dir || fs.mkdtempSync(path.join(os.tmpdir(), 'cip-'));
    this.usr = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-'));
    this.senhas = opc.senhas || {};
    this.tokens = {};
    this.log = '';
  }
  criarUsuarios() {
    const reg = require(path.join(SIM, 'lib/registro.js'))(this.dir, { sessaoMin: 10, tentativasMax: 3 });
    for (const [n, papel] of [['operador1', 'OPERADOR'], ['supervisor1', 'SUPERVISOR'], ['qualidade1', 'QUALIDADE'], ['admin1', 'ADMIN']]) {
      this.senhas[n] = crypto.randomBytes(9).toString('base64url');
      reg.gravarUsuario(n, { papel, ...reg.hashSenha(this.senhas[n]) });
      reg.auditar('instalacao', 'USUARIO_CRIADO', { alvo: n, papel });
    }
  }
  async ligar() {
    if (!Object.keys(this.senhas).length) this.criarUsuarios();
    this.porta = ++porta;
    this.url = `http://127.0.0.1:${this.porta}`;
    const env = { ...process.env, PORT: String(this.porta), CIP_DADOS: this.dir, CIP_ENSAIO: this.opc.ensaio ? '1' : '0', CIP_ACELERACAO: String(this.opc.aceleracao), CIP_EDITOR: '0', NODE_ENV: 'production' };
    if (this.opc.sessaoMin) env.CIP_SESSAO_MIN = String(this.opc.sessaoMin);
    this.proc = spawn(process.execPath, [path.join(SIM, 'node_modules/node-red/red.js'), '--settings', path.join(SIM, 'settings.js'), '--userDir', this.usr, path.join(SIM, 'flows.json')], { cwd: SIM, env });
    this.proc.stdout.on('data', (d) => { this.log += d; });
    this.proc.stderr.on('data', (d) => { this.log += d; });
    for (let i = 0; i < 200; i++) {
      await espera(100);
      try { const e = await this.estado(); if (e.estado && e.t > 0) break; } catch { /* ainda subindo */ }
      if (i === 199) throw new Error('Node-RED não iniciou: ' + this.log);
    }
    this.tokens = {};
    return this;
  }
  async desligar(sinal = 'SIGTERM') {
    const fim = new Promise((r) => this.proc.once('exit', r));
    this.proc.kill(sinal); await fim;
  }
  async http(metodo, rota, corpo, token) {
    const r = await fetch(this.url + rota, { method: metodo, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
    const texto = await r.text();
    let json = null; try { json = JSON.parse(texto); } catch { /* resposta sem JSON */ }
    return { cod: r.status, json, texto };
  }
  async estado() { return (await this.http('GET', '/api/estado')).json; }
  async entrar(usuario) {
    if (!this.tokens[usuario]) {
      const r = await this.http('POST', '/api/login', { usuario, senha: this.senhas[usuario] });
      if (r.cod !== 200) throw new Error('login de ' + usuario + ': ' + r.texto);
      this.tokens[usuario] = r.json.token;
    }
    return this.tokens[usuario];
  }
  async como(usuario, metodo, rota, corpo) { return this.http(metodo, rota, corpo, await this.entrar(usuario)); }
  async cmd(acao, extra = {}, usuario = 'supervisor1') { return this.como(usuario, 'POST', '/api/comando', { acao, ...extra }); }
  async ensaio(corpo) { return (await this.http('POST', '/sim/ensaio', corpo)).json; }
  falha(falhas) { return this.ensaio({ falhas }); }
  // Só volta depois que o controlador leu os sinais normalizados
  async limpar() {
    const r = await this.ensaio({ limpar: true });
    const { t } = await this.estado();
    await this.ate((e) => e.t >= t + 1, 'nova leitura dos sinais');
    return r;
  }
  acelerar(aceleracao) { return this.ensaio({ aceleracao }); }
  async ate(cond, descricao, limiteS = 90) {
    const fim = Date.now() + limiteS * 1000;
    let e;
    while (Date.now() < fim) { e = await this.estado(); if (cond(e)) return e; await espera(15); }
    throw new Error(`Condição não atingida em ${limiteS} s: ${descricao}. Estado ${e.estado}, fase ${e.fase}, passo ${e.passo}`);
  }
  async auditoria(filtro = {}) {
    const r = (await this.como('qualidade1', 'GET', '/api/auditoria')).json;
    return r.registros.filter((a) => Object.entries(filtro).every(([k, v]) => a[k] === v));
  }
  async relatorio(id) { return (await this.como('qualidade1', 'GET', '/api/ciclos/' + id)).json; }
  tendencia(id) {
    const [cab, ...ls] = fs.readFileSync(path.join(this.dir, 'ciclos', id + '.csv'), 'utf8').trim().split('\n').map((l) => l.split(';'));
    return ls.map((l) => Object.fromEntries(cab.map((c, i) => [c, /^-?[\d.]+$/.test(l[i]) ? Number(l[i]) : l[i]])));
  }
  // Leva o skid a PRONTO, qualquer que seja o estado deixado pelo ensaio anterior
  async preparar() {
    await this.limpar(); await this.acelerar(240);
    let e = await this.estado();
    if (e.ciclo) await this.cmd('abortar', { motivo: 'Preparação do ensaio' });
    await this.cmd('reconhecer');
    e = await this.estado();
    if (!['PRONTO', 'CONCLUIDO'].includes(e.estado)) {
      await this.ate((x) => x.causasPresentes.length === 0, 'sem causa presente');
      await this.cmd('rearmar');
    }
    await this.ate((x) => ['PRONTO', 'CONCLUIDO'].includes(x.estado), 'skid pronto');
  }
  async iniciar() {
    await this.preparar();
    const r = await this.cmd('iniciar', { equipamento: 'TQ-201', lote: 'SIM-0001' }, 'operador1');
    if (r.cod !== 200) throw new Error('início recusado: ' + r.texto);
    return r.json.ciclo;
  }
  async iniciarAte(fase, passo) {
    const id = await this.iniciar();
    await this.ate((e) => e.fase === fase && e.passo === passo, `${fase} / ${passo}`);
    return id;
  }
  async retomar() { await this.cmd('reconhecer'); return this.cmd('retomar'); }
}
module.exports = { Bancada, espera, SIM };
