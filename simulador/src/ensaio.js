// Injeção de falhas. Só responde com CIP_ENSAIO=1 e cada uso fica na trilha de auditoria.
const reg = global.get('registro');
if (!global.get('ensaio')) { msg.statusCode = 404; msg.payload = { erro: 'Modo de ensaio desligado' }; return msg; }
const b = msg.payload || {};
if (b.limpar) global.set('falhas', {});
if (b.falhas) global.set('falhas', { ...global.get('falhas'), ...b.falhas });
if (b.aceleracao) global.set('aceleracao', Math.min(240, Math.max(1, Number(b.aceleracao))));
const tProcesso = global.get('ctl').t;
reg.auditar('ensaio', 'CONDICAO_DE_ENSAIO', { tProcesso, falhas: global.get('falhas'), aceleracao: global.get('aceleracao') });
msg.statusCode = 200; msg.payload = { tProcesso, falhas: global.get('falhas'), aceleracao: global.get('aceleracao'), planta: global.get('planta'), saidas: global.get('saidas') };
return msg;
