// Configuração do Node-RED para o skid CIP simulado.
// Em operação normal o editor fica desligado: o fluxo qualificado não pode ser alterado pela rede.
const path = require('path');
const dirDados = process.env.CIP_DADOS || path.join(__dirname, 'dados');
const registro = require('./lib/registro')(dirDados, {
  sessaoMin: Number(process.env.CIP_SESSAO_MIN || 10),
  tentativasMax: 3
});

module.exports = {
  uiHost: '127.0.0.1',
  uiPort: Number(process.env.PORT || 1880),
  httpAdminRoot: process.env.CIP_EDITOR === '1' ? '/editor' : false,
  httpNodeRoot: '/',
  credentialSecret: false,
  telemetry: { enabled: false },
  logging: { console: { level: 'info', metrics: false, audit: false } },
  functionExternalModules: false,
  functionGlobalContext: {
    registro,
    versao: require('./package.json').version,
    ensaio: process.env.CIP_ENSAIO === '1',
    aceleracao: Number(process.env.CIP_ACELERACAO || 1)
  }
};
