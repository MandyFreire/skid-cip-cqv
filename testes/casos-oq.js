// Casos do protocolo OQ-001. O mesmo texto gera o protocolo e dirige a execução.
// Cada passo devolve { ok, obtido }. O contexto b é a bancada, m é a memória do caso.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { Bancada, espera, SIM } = require('./bancada');
const P = (acao, esperado, exec) => ({ acao, esperado, exec });
const R = (ok, obtido) => ({ ok: !!ok, obtido });
const n1 = (v) => Number(v).toFixed(1).replace('.', ',');
const SAIDAS = ['V101', 'V104', 'V105', 'V106', 'P101', 'P102', 'P103', 'XV101', 'TV101'];
const tudoOff = (o) => SAIDAS.every((k) => !o[k]);
const alarmou = (e, id) => e.alarmes.some((a) => a.id === id);
const FASES = ['PRE_ENXAGUE', 'ALCALINA', 'ENXAGUE_INTERMEDIARIO', 'ACIDA', 'ENXAGUE_FINAL', 'DRENAGEM_FINAL'];
// Injeta a falha em velocidade real e mede o tempo de processo até a condição
async function reacao(b, falhas, cond, descricao, aceleracao = 1, limiteS = 60) {
  await b.acelerar(aceleracao);
  await espera(250); // termina o lote de passos ainda na aceleração anterior
  const t0 = (await b.falha(falhas)).tProcesso;
  const e = await b.ate(cond, descricao, limiteS);
  return { e, dt: e.t - t0 };
}

module.exports = [
{ id: 'OQ-01', titulo: 'Ciclo completo em condição nominal', urs: ['URS-01', 'URS-02', 'URS-03', 'URS-04', 'URS-05', 'URS-07', 'URS-24'], passos: [
  P('Iniciar o ciclo com a receita padrão e aguardar o fim.', 'Estado CONCLUIDO e status LIMPO.', async (b, m) => {
    m.id = await b.iniciar(); const e = await b.ate((x) => !x.ciclo, 'fim do ciclo', 120); m.rel = await b.relatorio(m.id); m.tr = b.tendencia(m.id);
    return R(e.estado === 'CONCLUIDO' && e.statusEquipamento === 'LIMPO', `Ciclo ${m.id}: ${e.estado}, ${e.statusEquipamento}, ${n1(m.rel.relatorio.duracaoProcessoS / 60)} min de processo`); }),
  P('Conferir na trilha a ordem das fases.', 'Seis fases na ordem da URS-01.', async (b, m) => {
    const f = (await b.auditoria({ acao: 'FASE_INICIADA' })).filter((a) => a.detalhe.ciclo === m.id).map((a) => a.detalhe.fase);
    return R(JSON.stringify(f) === JSON.stringify(FASES), f.join(' > ')); }),
  P('Recalcular o contato alcalino pela tendência, sem usar o relatório.', '≥ 10 min com retorno ≥ 70 °C, 60 a 90 mS/cm e ≥ 160 L/min.', async (b, m) => {
    const v = m.tr.filter((l) => l.fase === 'ALCALINA' && l.passo === 'CONTATO' && l.TT102_C >= 70 && l.CT101_mScm >= 60 && l.CT101_mScm <= 90 && l.FT101_Lmin >= 160);
    return R(v.length * 5 >= 600, `${v.length} registros válidos de 5 s = ${n1(v.length * 5 / 60)} min, mínima de ${n1(Math.min(...v.map((l) => l.TT102_C)))} °C`); }),
  P('Recalcular o contato ácido pela tendência.', '≥ 5 min com retorno ≥ 55 °C, 45 a 72 mS/cm e ≥ 160 L/min.', async (b, m) => {
    const v = m.tr.filter((l) => l.fase === 'ACIDA' && l.passo === 'CONTATO' && l.TT102_C >= 55 && l.CT101_mScm >= 45 && l.CT101_mScm <= 72 && l.FT101_Lmin >= 160);
    return R(v.length * 5 >= 300, `${v.length} registros válidos de 5 s = ${n1(v.length * 5 / 60)} min, mínima de ${n1(Math.min(...v.map((l) => l.TT102_C)))} °C`); }),
  P('Conferir na tendência o fim do enxágue final.', 'Últimos 60 s de circulação com CT-102 ≤ 5,0 µS/cm.', async (b, m) => {
    const v = m.tr.filter((l) => l.fase === 'ENXAGUE_FINAL' && l.passo === 'ENXAGUAR').slice(-12);
    return R(v.length === 12 && v.every((l) => l.CT102_uScm <= 5), `Máxima dos últimos 60 s: ${Math.max(...v.map((l) => l.CT102_uScm)).toFixed(2).replace('.', ',')} µS/cm`); }),
  P('Conferir o intervalo e a hora UTC da tendência.', 'Uma linha a cada 5 s de processo, hora UTC em todas.', async (b, m) => {
    const d = new Set(m.tr.slice(1).map((l, i) => l.t_processo_s - m.tr[i].t_processo_s));
    return R(d.size === 1 && d.has(5) && m.tr.every((l) => /T.*Z$/.test(l.data_utc)), `${m.tr.length} linhas, intervalo(s) de ${[...d].join(', ')} s`); }),
]},
{ id: 'OQ-02', titulo: 'Condições de início do ciclo', urs: ['URS-08'], passos: [
  P('Pedir início sem lote anterior.', 'Recusado (409) com a causa.', async (b) => { await b.preparar(); const r = await b.cmd('iniciar', { equipamento: 'TQ-201', lote: ' ' }); return R(r.cod === 409, `${r.cod}: ${r.json.erro}`); }),
  P('Pedir início sem equipamento.', 'Recusado (409) com a causa.', async (b) => { const r = await b.cmd('iniciar', { lote: 'SIM-0001' }); return R(r.cod === 409, `${r.cod}: ${r.json.erro}`); }),
  P('Desconectar o painel de manobra e pedir início.', 'Recusado (409), causa AL-10.', async (b) => { await b.falha({ painel_solto: true }); await espera(400); const r = await b.cmd('iniciar', { equipamento: 'TQ-201', lote: 'SIM-0001' }); await b.limpar(); return R(r.cod === 409 && /AL-10/.test(r.json.erro), `${r.cod}: ${r.json.erro}`); }),
  P('Com um ciclo em andamento, pedir novo início.', 'Recusado (409), ciclo atual preservado.', async (b) => { const id = await b.iniciar(); const r = await b.cmd('iniciar', { equipamento: 'TQ-202', lote: 'SIM-0002' }); const e = await b.estado(); return R(r.cod === 409 && e.ciclo.id === id, `${r.cod}: ${r.json.erro}. Ciclo ativo ${e.ciclo.id}`); }),
]},
{ id: 'OQ-03', titulo: 'Contagem do tempo de contato', urs: ['URS-02', 'URS-03', 'URS-06'], passos: [
  ...[['ALCALINA', { fixo_TT102: 69 }, 'TT-102 em 69 °C'], ['ALCALINA', { fixo_CT101: 95 }, 'CT-101 em 95 mS/cm'], ['ACIDA', { fixo_CT101: 40 }, 'CT-101 em 40 mS/cm'], ['ACIDA', { fixo_TT102: 54 }, 'TT-102 em 54 °C']].map(([fase, falha, txt]) =>
    P(`No contato da fase ${fase}, simular ${txt}.`, 'A contagem para e volta quando o valor normaliza.', async (b) => {
      const e0 = await b.estado();
      if (!(e0.estado === 'EM_CICLO' && e0.fase === fase)) await b.iniciarAte(fase, 'CONTATO');
      await b.acelerar(20); await b.falha(falha); await espera(300);
      const a = await b.estado(); await espera(1000); const c = await b.estado(); await b.limpar(); await espera(1000); const d = await b.estado();
      return R(a.tContato > 0 && a.tContato === c.tContato && c.t > a.t && d.tContato > c.tContato, `Parada em ${n1(c.tContato)} s durante ${n1(c.t - a.t)} s de processo, depois seguiu até ${n1(d.tContato)} s`); })),
  P('Reter o ciclo no contato (painel desconectado), reconhecer e retomar.', 'A contagem recomeça do zero e completa o tempo integral.', async (b) => {
    const id = await b.iniciarAte('ALCALINA', 'CONTATO'); await b.ate((e) => e.tContato > 200, 'contato > 200 s'); await b.falha({ painel_solto: true });
    const r = await b.ate((e) => e.estado === 'RETIDO', 'retenção'); await b.limpar(); await b.acelerar(20); await espera(300); await b.retomar(); const z = await b.estado();
    await b.acelerar(240); await b.ate((e) => e.fase !== 'ALCALINA' || e.passo === 'DRENAR', 'fim do contato', 60);
    const v = b.tendencia(id).filter((l) => l.fase === 'ALCALINA' && l.passo === 'CONTATO'); let ult = []; for (const l of v) { if (ult.length && l.t_processo_s - ult[ult.length - 1].t_processo_s > 5) ult = []; ult.push(l); }
    return R(z.tContato < r.tContato && z.tContato < 30 && ult.length * 5 >= 595, `Retido com ${n1(r.tContato)} s, retomado com ${n1(z.tContato)} s. Último trecho contínuo: ${n1(ult.length * 5 / 60)} min`); }),
]},
{ id: 'OQ-04', titulo: 'Enxágue final com condutividade acima do limite', urs: ['URS-04', 'URS-07', 'URS-16'], passos: [
  P('Alimentar água com 6 µS/cm e chegar ao enxágue final.', 'O enxágue não termina. AL-07 após 30 min e ciclo RETIDO.', async (b, m) => {
    m.id = await b.iniciarAte('ENXAGUE_FINAL', 'ENXAGUAR'); await b.falha({ cond_agua: 6 }); const e = await b.ate((x) => x.estado !== 'EM_CICLO' || x.passo !== 'ENXAGUAR', 'fim ou retenção', 60);
    return R(e.estado === 'RETIDO' && alarmou(e, 'AL-07'), `${e.estado} com ${n1(e.tPasso / 60)} min no passo, CT-102 em ${n1(e.sinais.CT102)} µS/cm, ${e.alarmes.map((a) => a.id)}`); }),
  P('Fazer a condutividade oscilar: 40 s no limite, um pico, 40 s no limite.', 'O enxágue não termina antes de 60 s contínuos.', async (b) => {
    await b.falha({ cond_agua: 6 }); await b.acelerar(20); await b.retomar(); await b.falha({ fixo_CT102: 4 }); const t0 = (await b.estado()).t; await b.ate((x) => x.t >= t0 + 40, '40 s');
    await b.falha({ fixo_CT102: 8 }); await espera(300); await b.falha({ fixo_CT102: 4 }); const t1 = (await b.estado()).t; await b.ate((x) => x.t >= t1 + 40, '40 s'); const meio = await b.estado();
    const fim = await b.ate((x) => x.passo === 'DRENAR', 'fim do enxágue');
    return R(meio.passo === 'ENXAGUAR' && fim.t - t1 >= 60, `Após o pico: ainda enxaguando aos 40 s, encerrado aos ${n1(fim.t - t1)} s`); }),
  P('Abortar o ciclo com motivo e ler o relatório.', 'REPROVADO e status SUJO.', async (b, m) => { await b.cmd('abortar', { motivo: 'Ensaio OQ-04' }); const e = await b.estado(); const r = await b.relatorio(m.id); return R(r.relatorio.resultado === 'REPROVADO' && e.statusEquipamento === 'SUJO', `${r.relatorio.resultado}, ${e.statusEquipamento}: ${r.relatorio.motivo}`); }),
]},
{ id: 'OQ-05', titulo: 'Parada de emergência', urs: ['URS-07', 'URS-09'], passos: [
  P('Acionar a emergência durante o contato alcalino.', 'Todas as saídas desligadas em até 1 s de processo.', async (b, m) => { m.id = await b.iniciarAte('ALCALINA', 'CONTATO'); const { e, dt } = await reacao(b, { emergencia: true }, (x) => tudoOff(x.saidas), 'saídas desligadas'); return R(dt <= 1 && e.estado === 'EMERGENCIA', `${e.estado} em ${n1(dt)} s`); }),
  P('Tentar rearmar com o botão ainda acionado.', 'Recusado (409).', async (b) => { const r = await b.cmd('rearmar'); return R(r.cod === 409, `${r.cod}: ${r.json.erro}`); }),
  P('Soltar o botão e aguardar 60 s de processo sem comando.', 'Continua em EMERGENCIA com as saídas desligadas.', async (b) => { await b.limpar(); await b.acelerar(60); await espera(1200); const e = await b.estado(); return R(e.estado === 'EMERGENCIA' && tudoOff(e.saidas), `${e.estado}, saídas ${tudoOff(e.saidas) ? 'desligadas' : 'ligadas'}`); }),
  P('Pedir rearme como operador.', 'Recusado (403).', async (b) => { const r = await b.cmd('rearmar', {}, 'operador1'); return R(r.cod === 403, `${r.cod}: ${r.json.erro}`); }),
  P('Rearmar como supervisor e ler o relatório.', 'Skid PRONTO, ciclo REPROVADO, status SUJO.', async (b, m) => { await b.cmd('rearmar'); await b.acelerar(240); const e = await b.ate((x) => x.estado === 'PRONTO', 'pronto'); const r = await b.relatorio(m.id); return R(r.relatorio.resultado === 'REPROVADO' && e.statusEquipamento === 'SUJO', `${e.estado}, ${r.relatorio.resultado}, ${e.statusEquipamento}`); }),
]},
{ id: 'OQ-06', titulo: 'Proteção da bomba', urs: ['URS-10'], passos: [
  P('Em circulação, simular nível de 29 L.', 'P-101 desliga em até 1 s, AL-04, ciclo RETIDO.', async (b) => { await b.iniciarAte('ALCALINA', 'AQUECER'); const { e, dt } = await reacao(b, { fixo_LT101: 29 }, (x) => !x.saidas.P101, 'bomba desligada'); const f = await b.ate((x) => x.estado === 'RETIDO', 'retido'); return R(dt <= 1 && alarmou(f, 'AL-04'), `P-101 desligada em ${n1(dt)} s, ${f.estado}, ${f.alarmes.map((a) => a.id)}`); }),
  P('Repetir com nível de 31 L.', 'A bomba continua ligada.', async (b) => { await b.iniciarAte('ALCALINA', 'AQUECER'); await b.acelerar(10); await b.falha({ fixo_LT101: 31 }); await espera(800); const e = await b.estado(); return R(e.saidas.P101 && e.estado === 'EM_CICLO', `P-101 ${e.saidas.P101 ? 'ligada' : 'desligada'}, ${e.estado}`); }),
  P('Em recirculação, travar V-104 fechada, sem caminho de retorno.', 'P-101 desliga em até 6 s.', async (b) => { await b.iniciarAte('ALCALINA', 'AQUECER'); const { e, dt } = await reacao(b, { travar_V104: 0 }, (x) => !x.saidas.P101, 'bomba desligada'); return R(dt <= 6, `P-101 desligada em ${n1(dt)} s, ${e.alarmes.map((a) => a.id)}`); }),
]},
{ id: 'OQ-07', titulo: 'Vazão baixa e corte do aquecimento', urs: ['URS-05', 'URS-11'], passos: [
  P('No aquecimento, reduzir a capacidade da bomba para 50 %.', 'Vapor cortado quando FT-101 < 100 L/min.', async (b) => { await b.iniciarAte('ALCALINA', 'AQUECER'); const { e, dt } = await reacao(b, { fator_bomba: 0.5 }, (x) => !x.saidas.XV101, 'vapor cortado', 2); return R(e.sinais.FT101 < 101 && e.intertravamentos.includes('IT-05'), `XV-101 fechada em ${n1(dt)} s com ${n1(e.sinais.FT101)} L/min, ${e.intertravamentos}`); }),
  P('Manter a condição.', 'AL-03 após 30 s abaixo de 160 L/min e ciclo RETIDO.', async (b) => { await b.acelerar(20); const e = await b.ate((x) => x.estado === 'RETIDO', 'retido'); return R(alarmou(e, 'AL-03'), `${e.estado}, ${e.alarmes.map((a) => a.id)}`); }),
  P('Simular TT-101 em 84,5 °C.', 'Aquecimento permanece liberado.', async (b) => { await b.iniciarAte('ALCALINA', 'AQUECER'); await b.acelerar(5); await b.falha({ fixo_TT101: 84.5 }); await espera(600); const e = await b.estado(); return R(e.saidas.XV101 && e.estado === 'EM_CICLO', `XV-101 ${e.saidas.XV101 ? 'aberta' : 'fechada'}, ${e.estado}`); }),
  P('Simular TT-101 em 85,5 °C.', 'XV-101 fecha em até 1 s, AL-05, ciclo RETIDO.', async (b) => { const { dt } = await reacao(b, { fixo_TT101: 85.5 }, (x) => !x.saidas.XV101, 'vapor cortado'); const e = await b.ate((x) => x.estado === 'RETIDO', 'retido'); return R(dt <= 1 && alarmou(e, 'AL-05'), `XV-101 fechada em ${n1(dt)} s, ${e.alarmes.map((a) => a.id)}`); }),
  P('Travar a válvula de controle TV-101 aberta durante o contato.', 'XV-101 corta o vapor e a temperatura real não passa de 87 °C.', async (b) => { await b.iniciarAte('ALCALINA', 'CONTATO'); await b.acelerar(20); await b.falha({ tv_aberta: true }); let max = 0; const e = await b.ate((x) => { max = Math.max(max, x.sinais.TT101); return x.estado === 'RETIDO'; }, 'retido', 60); await espera(500); max = Math.max(max, (await b.estado()).sinais.TT101); return R(max <= 87 && alarmou(e, 'AL-05'), `Máxima de ${n1(max)} °C, ${e.alarmes.map((a) => a.id)}`); }),
]},
{ id: 'OQ-08', titulo: 'Intertravamento da dosagem', urs: ['URS-12'], passos: [
  P('Executar o nó de intertravamentos extraído de flows.json com todas as combinações de pedidos, em cinco condições de processo.', 'Nenhuma combinação libera P-102 e P-103 juntas, nem dosagem sem P-101, V-104 e vazão.', async () => {
    const no = JSON.parse(fs.readFileSync(path.join(SIM, 'flows.json'), 'utf8')).find((x) => x.id === 'intertrav'); let casos = 0, ruins = 0, liberou = 0;
    const f = vm.runInNewContext(`(function(msg,global){${no.func}\n})`);
    for (const s of [{ FT101: 180, LT101: 300, TT101: 70 }, { FT101: 99, LT101: 300, TT101: 70 }, { FT101: 180, LT101: 20, TT101: 70 }, { FT101: 180, LT101: 460, TT101: 90 }, { FT101: 0, LT101: 0, TT101: 20 }]) for (let k = 0; k < 512; k++) {
      const pedido = Object.fromEntries(SAIDAS.map((t, i) => [t, (k >> i) & 1])); let o; const g = { ctl: { sinais: s, falhaSinal: [] }, entradas: { emergencia: false } };
      f({ pedido }, { get: (n) => g[n], set: (n, v) => { o = v; } }); casos++;
      if ((o.P102 && o.P103) || ((o.P102 || o.P103) && (!o.P101 || !o.V104 || s.FT101 < 100))) ruins++; if (o.P102 || o.P103) liberou++; }
    return R(casos === 2560 && ruins === 0 && liberou > 0, `${casos} combinações, ${ruins} violações, ${liberou} liberações corretas de uma única bomba`); }),
  P('Durante um ciclo completo, amostrar as saídas.', 'P-102 e P-103 atuam em fases diferentes e nunca juntas.', async (b) => { await b.iniciar(); let juntas = 0; const f = { P102: new Set(), P103: new Set() }; await b.ate((e) => { if (e.saidas.P102 && e.saidas.P103) juntas++; for (const k in f) if (e.saidas[k] && e.fase) f[k].add(e.fase); return !e.ciclo; }, 'fim', 120); return R(juntas === 0 && [...f.P102].join() === 'ALCALINA' && [...f.P103].join() === 'ACIDA', `P-102 em ${[...f.P102]}, P-103 em ${[...f.P103]}, ${juntas} amostras juntas`); }),
]},
{ id: 'OQ-09', titulo: 'Nível alto', urs: ['URS-13'], passos: [
  P('No enchimento, simular LT-101 em 451 L.', 'V-101 fecha em até 1 s, AL-09, ciclo RETIDO.', async (b) => { await b.iniciar(); await b.acelerar(1); await b.ate((e) => e.saidas.V101, 'enchendo'); const { dt } = await reacao(b, { fixo_LT101: 451 }, (x) => !x.saidas.V101, 'V-101 fechada'); const e = await b.ate((x) => x.estado === 'RETIDO', 'retido'); return R(dt <= 1 && alarmou(e, 'AL-09'), `V-101 fechada em ${n1(dt)} s, ${e.alarmes.map((a) => a.id)}`); }),
]},
{ id: 'OQ-10', titulo: 'Falha de sinal dos instrumentos', urs: ['URS-14'], passos: [
  ...['FT101', 'TT101', 'TT102', 'CT101', 'CT102', 'LT101', 'PT101'].map((tag) => P(`No contato, levar ${tag.replace('T1', 'T-1')} a 3,5 mA e depois a 21,5 mA.`, 'Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas.', async (b) => {
    const obt = []; let ok = true;
    for (const mA of [3.5, 21.5]) { const e0 = await b.estado(); if (!(e0.estado === 'EM_CICLO' && e0.passo === 'CONTATO')) await b.iniciarAte('ALCALINA', 'CONTATO');
      const { dt } = await reacao(b, { ['mA_' + tag]: mA }, (x) => x.estado === 'RETIDO', 'retido'); await espera(120); const e = await b.estado(); const nome = e.alarmes.find((a) => a.id === 'AL-02');
      ok = ok && dt <= 3 && !!nome && nome.texto.includes(tag) && tudoOff(e.saidas); obt.push(`${String(mA).replace('.', ',')} mA: ${n1(dt)} s, ${e.alarmes.map((a) => a.id)}`); await b.limpar(); await b.acelerar(240); await b.ate((x) => !x.causasPresentes.length, 'normal'); await b.retomar(); await b.ate((x) => x.passo === 'CONTATO' && x.estado === 'EM_CICLO', 'contato', 60); }
    return R(ok, obt.join('. ')); })),
  P('Manter FT-101 em 3,7 mA por 10 s, dentro da faixa NE 43.', 'Não gera AL-02.', async (b) => { await b.acelerar(10); await b.falha({ mA_FT101: 3.7 }); await espera(1000); const e = await b.estado(); return R(!alarmou(e, 'AL-02'), `${e.estado}, alarmes: ${e.alarmes.map((a) => a.id).join() || 'nenhum'}`); }),
]},
{ id: 'OQ-11', titulo: 'Confirmação de posição das válvulas', urs: ['URS-15'], passos: [
  ...[['V101', 0, 'ALCALINA', 'ENCHER'], ['V104', 0, 'ALCALINA', 'AQUECER'], ['V105', 1, 'ALCALINA', 'AQUECER'], ['V106', 0, 'ALCALINA', 'DRENAR'], ['V106', 1, 'ALCALINA', 'AQUECER']].map(([v, pos, fase, passo]) =>
    P(`Em ${fase} / ${passo}, travar ${v.replace('V', 'V-')} ${pos ? 'aberta' : 'fechada'}.`, 'AL-11 com a válvula identificada em até 6 s, ciclo RETIDO.', async (b) => { await b.iniciarAte(fase, passo); await b.acelerar(1); await b.ate((e) => e.saidas[v] === (pos ? 0 : 1), 'comando oposto'); const { e, dt } = await reacao(b, { ['travar_' + v]: pos }, (x) => x.estado === 'RETIDO', 'retido'); const a = e.alarmes.find((x) => x.id === 'AL-11'); return R(dt <= 6 && a && a.texto.includes(v.replace('V', 'V-')), `${n1(dt)} s: ${a ? a.texto : e.alarmes.map((x) => x.id)}`); })),
]},
{ id: 'OQ-12', titulo: 'Tempos máximos dos passos', urs: ['URS-16'], passos: [
  ...[['Enchimento sem água', { sem_agua: true }, 'ALCALINA', 'ENCHER', 'AL-08', 5], ['Dosagem sem subida da condutividade', { fixo_CT101: 10 }, 'ALCALINA', 'DOSAR', 'AL-12', 15], ['Aquecimento sem vapor', { sem_vapor: true }, 'ALCALINA', 'AQUECER', 'AL-06', 25], ['Drenagem com nível parado em 50 L', { fixo_LT101: 50 }, 'ALCALINA', 'DRENAR', 'AL-13', 15]].map(([txt, falha, fase, passo, al, min]) =>
    P(`${txt}.`, `${al} em ${min} min (tolerância de 0,5 min), ciclo RETIDO.`, async (b) => { await b.iniciarAte(fase, passo); await b.falha(falha); const e = await b.ate((x) => x.estado === 'RETIDO' || x.passo !== passo, 'retido', 60); return R(e.estado === 'RETIDO' && alarmou(e, al) && Math.abs(e.tPasso / 60 - min) <= 0.5, `${e.estado}, ${e.alarmes.map((a) => a.id)} aos ${n1(e.tPasso / 60)} min`); })),
]},
{ id: 'OQ-13', titulo: 'Queda do controlador durante o ciclo', urs: ['URS-07', 'URS-17'], passos: [
  P('Durante o contato, matar o processo do Node-RED e religar.', 'Estado INTERROMPIDO, AL-14 e saídas desligadas.', async (b, m) => { m.id = await b.iniciarAte('ALCALINA', 'CONTATO'); await b.desligar('SIGKILL'); await b.ligar(); const e = await b.estado(); return R(e.estado === 'INTERROMPIDO' && alarmou(e, 'AL-14') && tudoOff(e.saidas), `${e.estado}, ${e.alarmes.map((a) => a.id)}, saídas ${tudoOff(e.saidas) ? 'desligadas' : 'ligadas'}`); }),
  P('Aguardar 2 min de processo e pedir retomada.', 'Não retoma sozinho e o pedido é recusado.', async (b) => { await espera(800); const r = await b.cmd('retomar'); const e = await b.estado(); return R(r.cod === 409 && e.estado === 'INTERROMPIDO', `${r.cod}: ${r.json.erro}. ${e.estado}`); }),
  P('Ler o relatório do ciclo interrompido.', 'REPROVADO, íntegro, com o motivo. Trilha íntegra.', async (b, m) => { const r = await b.relatorio(m.id); const a = (await b.como('qualidade1', 'GET', '/api/auditoria')).json.verificacao; const e = await b.estado(); return R(r.integro && r.relatorio.resultado === 'REPROVADO' && a.integra && e.statusEquipamento === 'SUJO', `${r.relatorio.resultado}: ${r.relatorio.motivo}. Trilha ${a.integra ? 'íntegra' : 'violada'}`); }),
]},
{ id: 'OQ-14', titulo: 'Reconhecimento de alarme e retomada', urs: ['URS-18'], passos: [
  P('Provocar AL-10 e pedir retomada sem reconhecer.', 'Recusado (409).', async (b) => { await b.iniciarAte('ALCALINA', 'AQUECER'); await b.falha({ painel_solto: true }); await b.ate((e) => e.estado === 'RETIDO', 'retido'); const r = await b.cmd('retomar'); return R(r.cod === 409, `${r.cod}: ${r.json.erro}`); }),
  P('Reconhecer e pedir retomada com a causa presente.', 'Recusado (409), alarme continua visível.', async (b) => { await b.cmd('reconhecer'); const r = await b.cmd('retomar'); await espera(300); const e = await b.estado(); return R(r.cod === 409 && alarmou(e, 'AL-10'), `${r.cod}: ${r.json.erro}. Alarmes: ${e.alarmes.map((a) => a.id)}`); }),
  P('Corrigir a causa e retomar.', 'Aceito, ciclo EM_CICLO.', async (b) => { await b.limpar(); await espera(300); const r = await b.cmd('retomar'); const e = await b.estado(); return R(r.cod === 200 && e.estado === 'EM_CICLO', `${r.cod}, ${e.estado}`); }),
  P('Com o ciclo retido por AL-10 já reconhecido, provocar falha de sinal em TT-102.', 'AL-02 anunciado mesmo com o ciclo retido.', async (b) => { await b.falha({ painel_solto: true }); await b.ate((e) => e.estado === 'RETIDO', 'retido'); await b.cmd('reconhecer'); await b.falha({ mA_TT102: 3.5 }); await espera(800); const e = await b.estado(); return R(alarmou(e, 'AL-02'), `Alarmes: ${e.alarmes.map((a) => a.id)}. Causas presentes: ${e.causasPresentes}`); }),
  P('Em circulação, provocar AL-04 com nível de 20 L, reconhecer e pedir retomada com o nível ainda baixo.', 'Recusado (409).', async (b) => { await b.iniciarAte('ALCALINA', 'AQUECER'); await b.falha({ fixo_LT101: 20 }); await b.ate((e) => e.estado === 'RETIDO', 'retido'); await b.cmd('reconhecer'); const r = await b.cmd('retomar'); return R(r.cod === 409, `${r.cod}: ${r.json.erro || 'retomada aceita'}`); }),
  P('Com AL-02 de TT-102 já reconhecido, levar também CT-101 a falha.', 'Novo AL-02, sem reconhecimento, com os dois instrumentos.', async (b) => { await b.iniciarAte('ALCALINA', 'AQUECER'); await b.falha({ mA_TT102: 3.5 }); await b.ate((e) => e.estado === 'RETIDO', 'retido'); await b.cmd('reconhecer'); await b.falha({ mA_CT101: 3.5 }); await espera(800); const a = (await b.estado()).alarmes.find((x) => x.id === 'AL-02'); return R(a && !a.reconhecido && /TT102/.test(a.texto) && /CT101/.test(a.texto), a ? `${a.texto}, ${a.reconhecido ? 'reconhecido' : 'sem reconhecimento'}` : 'AL-02 ausente'); }),
]},
{ id: 'OQ-15', titulo: 'Matriz de permissões', urs: ['URS-19'], passos: [
  P('Chamar cada comando sem login.', 'Todos recusados (401).', async (b) => { await b.preparar(); const c = []; for (const a of ['iniciar', 'retomar', 'abortar', 'reconhecer', 'rearmar']) c.push((await b.http('POST', '/api/comando', { acao: a })).cod); for (const [me, r] of [['GET', '/api/auditoria'], ['GET', '/api/ciclos'], ['POST', '/api/receita'], ['POST', '/api/usuarios/desbloquear']]) c.push((await b.http(me, r, me === 'POST' ? {} : undefined)).cod); return R(c.every((x) => x === 401), `Códigos: ${c.join(', ')}`); }),
  ...[['operador1', ['iniciar', 'retomar', 'abortar', 'reconhecer', 'ciclos']], ['supervisor1', ['iniciar', 'retomar', 'abortar', 'reconhecer', 'rearmar', 'receita', 'auditoria', 'ciclos']], ['qualidade1', ['auditoria', 'ciclos']], ['admin1', ['auditoria', 'ciclos', 'desbloquear']]].map(([u, pode]) =>
    P(`Com ${u}, chamar as nove funções.`, `Permitidas apenas: ${pode.join(', ')}. As demais recusadas (403) e registradas na trilha.`, async (b) => {
      const antes = (await b.auditoria({ acao: 'ACESSO_NEGADO', usuario: u })).length; const liberadas = [];
      for (const a of ['iniciar', 'retomar', 'abortar', 'reconhecer', 'rearmar', 'receita', 'auditoria', 'ciclos', 'desbloquear']) {
        const r = a === 'receita' ? await b.como(u, 'POST', '/api/receita', {}) : a === 'auditoria' || a === 'ciclos' ? await b.como(u, 'GET', '/api/' + a) : a === 'desbloquear' ? await b.como(u, 'POST', '/api/usuarios/desbloquear', { usuario: 'operador1' }) : await b.cmd(a, {}, u);
        if (r.cod !== 403) liberadas.push(a); }
      const neg = (await b.auditoria({ acao: 'ACESSO_NEGADO', usuario: u })).length - antes;
      return R(liberadas.join() === pode.join() && neg === 9 - pode.length, `Liberadas: ${liberadas.join(', ')}. Negativas registradas: ${neg}`); })),
]},
{ id: 'OQ-16', titulo: 'Bloqueio de usuário e expiração de sessão', urs: ['URS-20'], bancada: { sessaoMin: 0.05 }, nota: 'Instância configurada com expiração de 3 s para caber no ensaio. O valor de operação, 10 min, é conferido na IQ-06.', passos: [
  P('Errar a senha de operador1 três vezes e tentar com a correta.', 'Quarta tentativa recusada (401), bloqueio na trilha.', async (b) => { const c = []; for (let i = 0; i < 3; i++) c.push((await b.http('POST', '/api/login', { usuario: 'operador1', senha: 'errada' })).cod); const r = await b.http('POST', '/api/login', { usuario: 'operador1', senha: b.senhas.operador1 }); const a = await b.auditoria({ acao: 'USUARIO_BLOQUEADO' }); return R(c.every((x) => x === 401) && r.cod === 401 && a.length === 1, `${c.join(', ')}; correta: ${r.cod} ${r.json.erro}`); }),
  P('Desbloquear como administrador e entrar.', 'Acesso aceito (200).', async (b) => { await b.como('admin1', 'POST', '/api/usuarios/desbloquear', { usuario: 'operador1' }); const r = await b.http('POST', '/api/login', { usuario: 'operador1', senha: b.senhas.operador1 }); return R(r.cod === 200, `${r.cod}`); }),
  P('Deixar a sessão parada além do limite e enviar um comando.', 'Recusado (401) e expiração na trilha.', async (b) => { await b.entrar('supervisor1'); await espera(3500); const r = await b.cmd('reconhecer'); b.tokens = {}; const a = await b.auditoria({ acao: 'SESSAO_EXPIRADA', usuario: 'supervisor1' }); return R(r.cod === 401 && a.length >= 1, `${r.cod}: ${r.json.erro}`); }),
  P('Usar a sessão a cada 1,5 s por 6 s.', 'A sessão em uso não expira.', async (b) => { const c = []; for (let i = 0; i < 4; i++) { c.push((await b.cmd('reconhecer')).cod); await espera(1500); } return R(c.every((x) => x === 200), c.join(', ')); }),
]},
{ id: 'OQ-17', titulo: 'Alteração de receita', urs: ['URS-21', 'URS-22'], passos: (() => {
  const alt = (b, o, u = 'supervisor1') => b.como(u, 'POST', '/api/receita', { parametro: 'contatoAlcalinoMin', valor: 12, motivo: 'Ensaio OQ-17', senha: b.senhas[u], ...o });
  return [
  P('Enviar valores nos limites e fora deles: 9,9; 10; 30; 30,1 min.', '9,9 e 30,1 recusados (422), 10 e 30 aceitos (200).', async (b) => { await b.preparar(); const c = []; for (const v of [9.9, 10, 30, 30.1]) c.push((await alt(b, { valor: v })).cod); return R(c.join() === '422,200,200,422', c.join(', ')); }),
  P('Enviar sem motivo, com senha errada, com texto no lugar do número e com parâmetro inexistente.', 'Recusados: 422, 401, 422, 422.', async (b) => { const c = [(await alt(b, { motivo: '' })).cod, (await alt(b, { senha: 'errada' })).cod, (await alt(b, { valor: '12' })).cod, (await alt(b, { parametro: 'toString' })).cod]; return R(c.join() === '422,401,422,422', c.join(', ')); }),
  P('Pedir temperatura mínima de 78 °C com setpoint de 75 °C.', 'Recusado (422) por incoerência.', async (b) => { const r = await alt(b, { parametro: 'tempAlcalinaMin', valor: 78 }); return R(r.cod === 422, `${r.cod}: ${r.json.erro}`); }),
  P('Alterar o contato alcalino para 12 min e conferir a trilha.', 'Nova versão. Trilha com usuário, data, de, para e motivo.', async (b, m) => { const r = await alt(b, {}); const a = (await b.auditoria({ acao: 'RECEITA_ALTERADA' })).pop(); m.v = r.json.versao; return R(r.cod === 200 && a.usuario === 'supervisor1' && a.detalhe.de === 30 && a.detalhe.para === 12 && a.detalhe.motivo && a.data, `Versão ${r.json.versao}, ${a.usuario}, de ${a.detalhe.de} para ${a.detalhe.para}, motivo "${a.detalhe.motivo}"`); }),
  P('Executar o ciclo com a nova receita e tentar alterá-la durante o ciclo.', 'Alteração recusada (409). O contato executado é de 12 min com a versão correta no relatório.', async (b, m) => { const id = await b.iniciar(); const r = await alt(b, { valor: 15 }); await b.ate((e) => !e.ciclo, 'fim', 120); const rel = (await b.relatorio(id)).relatorio; return R(r.cod === 409 && rel.criterios.lavagemAlcalina.contatoMin >= 12 && rel.receita.versao === m.v, `${r.cod}: ${r.json.erro}. Contato de ${n1(rel.criterios.lavagemAlcalina.contatoMin)} min, receita versão ${rel.receita.versao}`); }),
]; })() },
{ id: 'OQ-18', titulo: 'Trilha de auditoria', urs: ['URS-22'], passos: (() => {
  const arq = (b) => path.join(b.dir, 'auditoria.jsonl');
  const violar = async (b, f) => { const orig = fs.readFileSync(arq(b), 'utf8'); fs.writeFileSync(arq(b), f(orig.split('\n').filter(Boolean)).join('\n') + '\n'); const v = (await b.como('qualidade1', 'GET', '/api/auditoria')).json.verificacao; fs.writeFileSync(arq(b), orig); return v; };
  return [
  P('Conferir campos e encadeamento de todos os registros.', 'Usuário, ação, data UTC e sequência em todos. Trilha íntegra.', async (b) => { await b.preparar(); await b.entrar('qualidade1'); const r = (await b.como('qualidade1', 'GET', '/api/auditoria')).json; return R(r.verificacao.integra && r.registros.every((a, i) => a.seq === i + 1 && a.usuario && a.acao && /Z$/.test(a.data)), `${r.registros.length} registros, trilha ${r.verificacao.integra ? 'íntegra' : 'violada'}`); }),
  P('Tentar POST, PUT e DELETE na rota da trilha com o administrador.', 'Rotas inexistentes (404), trilha igual.', async (b) => { const c = []; for (const m of ['POST', 'PUT', 'DELETE']) c.push((await b.como('admin1', m, '/api/auditoria', {})).cod); return R(c.every((x) => x === 404), c.join(', ')); }),
  P('Trocar o usuário de um registro no arquivo.', 'Violação detectada na posição alterada.', async (b) => { const v = await violar(b, (l) => { l[4] = l[4].replace(/"usuario":"[^"]+"/, '"usuario":"outro"'); return l; }); return R(!v.integra && v.falhaEm === 5, JSON.stringify(v)); }),
  P('Apagar um registro do meio.', 'Violação detectada.', async (b) => { const v = await violar(b, (l) => { l.splice(6, 1); return l; }); return R(!v.integra, JSON.stringify(v)); }),
  P('Apagar os dois últimos registros, com o sistema desligado, e religar.', 'Violação detectada depois da partida.', async (b) => { await b.desligar(); const orig = fs.readFileSync(arq(b), 'utf8').split('\n').filter(Boolean); fs.writeFileSync(arq(b), orig.slice(0, -2).join('\n') + '\n'); await b.ligar(); const v = (await b.como('qualidade1', 'GET', '/api/auditoria')).json.verificacao; return R(!v.integra, JSON.stringify(v)); }),
]; })(), isolado: true },
{ id: 'OQ-19', titulo: 'Relatório eletrônico do ciclo', urs: ['URS-23'], passos: [
  P('Executar um ciclo com uma retenção por AL-10 e ler o relatório.', 'Contém identificação, operador, receita, versão, critérios, alarme e resultado.', async (b, m) => { m.id = await b.iniciarAte('ALCALINA', 'AQUECER'); await b.falha({ painel_solto: true }); await b.ate((e) => e.estado === 'RETIDO', 'retido'); await b.limpar(); await b.ate((e) => !e.causasPresentes.length, 'normal'); await b.retomar(); await b.ate((e) => !e.ciclo, 'fim', 120); const r = await b.relatorio(m.id), x = r.relatorio; return R(r.integro && x.equipamento && x.lote && x.operador === 'operador1' && x.receita.versao && x.versaoSoftware && x.alarmes.some((a) => a.id === 'AL-10') && x.resultado === 'CONFORME' && x.inicio && x.fim, `${x.id}, ${x.equipamento}, lote ${x.lote}, ${x.operador}, alarmes ${x.alarmes.map((a) => a.id)}, ${x.resultado}`); }),
  ...[['relatório', '.json', (t) => t.replace('TQ-201', 'TQ-999')], ['arquivo de tendência', '.csv', (t) => t.replace(';ALCALINA;CONTATO;', ';ALCALINA;AQUECER;')]].map(([txt, ext, f]) => P(`Alterar o ${txt} no disco e reler pela API.`, 'Marcado como não íntegro.', async (b, m) => { const a = path.join(b.dir, 'ciclos', m.id + ext), o = fs.readFileSync(a, 'utf8'); const novo = f(o); fs.writeFileSync(a, novo); const r = await b.relatorio(m.id); fs.writeFileSync(a, o); const v = await b.relatorio(m.id); return R(novo !== o && !r.integro && v.integro, `Alterado: íntegro = ${r.integro}. Original: íntegro = ${v.integro}`); })),
]},
{ id: 'OQ-20', titulo: 'Cópia e restauração dos registros', urs: ['URS-25'], passos: [
  P('Copiar a pasta de dados, subir outra instância com a cópia e comparar.', 'Mesma quantidade de ciclos, todos íntegros, trilha íntegra.', async (b) => { await b.iniciar(); await b.ate((e) => !e.ciclo, 'fim', 120); const orig = (await b.como('qualidade1', 'GET', '/api/ciclos')).json; const dir = fs.mkdtempSync(b.dir + '-copia-'); fs.cpSync(b.dir, dir, { recursive: true }); const c = new Bancada({ dir, senhas: b.senhas }); await c.ligar(); try { const cop = (await c.como('qualidade1', 'GET', '/api/ciclos')).json; let ok = 0; for (const id of cop) if ((await c.relatorio(id)).integro) ok++; const v = (await c.como('qualidade1', 'GET', '/api/auditoria')).json.verificacao; return R(cop.join() === orig.join() && ok === cop.length && v.integra, `${cop.length} de ${orig.length} ciclos restaurados, ${ok} íntegros, trilha ${v.integra ? 'íntegra' : 'violada'}`); } finally { await c.desligar(); } }),
]},
{ id: 'OQ-21', titulo: 'Proteção do programa em operação', urs: ['URS-26'], bancada: { ensaio: false, aceleracao: 1 }, passos: [
  P('Com a configuração de operação, acessar o editor e a API administrativa do Node-RED.', 'Tudo indisponível (404).', async (b) => { const c = []; for (const [m, r] of [['GET', '/editor'], ['GET', '/flows'], ['POST', '/flows'], ['GET', '/settings'], ['GET', '/red/red.min.js'], ['POST', '/nodes']]) c.push((await b.http(m, r, m === 'POST' ? [] : undefined)).cod); return R(c.every((x) => x === 404), c.join(', ')); }),
  P('Chamar a rota de injeção de falhas.', 'Indisponível (404), sem efeito no processo.', async (b) => { const r = await b.http('POST', '/sim/ensaio', { falhas: { emergencia: true }, aceleracao: 100 }); await espera(300); const e = await b.estado(); return R(r.cod === 404 && e.estado === 'PRONTO' && e.aceleracao === 1, `${r.cod}: ${r.json.erro}. Estado ${e.estado}, aceleração ${e.aceleracao}x`); }),
]},
{ id: 'OQ-22', titulo: 'Tela da IHM', urs: ['URS-27'], passos: [
  P('Durante o contato alcalino, comparar tela e controlador.', 'Estado, fase e variáveis coincidem. Textos em português.', async (b, m, ev) => { m.id = await b.iniciarAte('ALCALINA', 'CONTATO'); await b.acelerar(1); await espera(1500); const pg = await ev.abrir(b.url); await espera(900); const t = await ev.textos(pg, ['estado', 'status', 'ciclo', 'TT102', 'CT101', 'LT101', 'FT101', 'faixa']); const e = await b.estado(); await ev.foto(pg, 'contato'); const at = await pg.$eval('#fases .atual', (x) => x.textContent); const perto = (x, v, tol) => Math.abs(Number(x.split(' ')[0].replace('.', '').replace(',', '.')) - v) <= tol;
    return R(t.estado === 'Em ciclo' && t.ciclo === m.id && at === 'Lavagem alcalina' && perto(t.TT102, e.sinais.TT102, 0.5) && perto(t.CT101, e.sinais.CT101, 0.5) && perto(t.FT101, e.sinais.FT101, 1) && perto(t.LT101, e.sinais.LT101, 1), `Tela: ${t.estado}, ${at}, ${t.TT102}, ${t.CT101}, ${t.FT101}, ${t.LT101}. Controlador: ${n1(e.sinais.TT102)} °C, ${n1(e.sinais.CT101)} mS/cm, ${n1(e.sinais.FT101)} L/min, ${n1(e.sinais.LT101)} L`); }),
  P('Provocar falha de TT-102 e comparar a faixa de alarmes.', 'AL-02 visível e TT-102 indicado como FALHA.', async (b, m, ev) => { await b.falha({ mA_TT102: 3.5 }); await b.ate((e) => e.estado === 'RETIDO', 'retido'); const pg = await ev.abrir(b.url); await espera(900); const t = await ev.textos(pg, ['estado', 'faixa', 'TT102']); await ev.foto(pg, 'alarme'); return R(t.estado === 'Retido' && /AL-02/.test(t.faixa) && /^FALHA/.test(t.TT102), `${t.estado}. ${t.faixa}. TT-102: ${t.TT102}`); }),
  P('Entrar pela tela como operador e reconhecer o alarme.', 'Alarme marcado como reconhecido na tela e na trilha.', async (b, m, ev) => { const pg = await ev.abrir(b.url); await pg.type('#u', 'operador1'); await pg.type('#s', b.senhas.operador1); await pg.click('#entrar'); await pg.waitForSelector('#operar:not([hidden])'); await pg.click('[data-a=reconhecer]'); await espera(900); const t = await ev.textos(pg, ['faixa', 'msg']); const a = (await b.auditoria({ acao: 'ALARME_RECONHECIDO', usuario: 'operador1' })).length; await ev.foto(pg, 'reconhecido'); return R(/reconhecido/.test(t.faixa) && a >= 1, `${t.faixa}. ${t.msg}. Registros na trilha: ${a}`); }),
]},
{ id: 'OQ-23', titulo: 'Repetibilidade em três ciclos seguidos', urs: ['URS-01', 'URS-07'], passos: [
  P('Executar três ciclos seguidos com a mesma receita.', 'Três CONFORMES, com diferença de duração de até 2 %.', async (b) => { const d = [], res = []; for (let i = 0; i < 3; i++) { const id = await b.iniciar(); await b.ate((e) => !e.ciclo, 'fim', 120); const r = (await b.relatorio(id)).relatorio; d.push(r.duracaoProcessoS); res.push(r.resultado); } const v = (Math.max(...d) - Math.min(...d)) / Math.min(...d) * 100; return R(res.every((x) => x === 'CONFORME') && v <= 2, `${res.join(', ')}. Durações: ${d.map((x) => n1(x / 60)).join(', ')} min, variação de ${n1(v)} %`); }),
]},
];
