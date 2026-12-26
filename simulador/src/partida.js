// Inicialização. Um ciclo que estava ativo na queda do controlador nunca volta sozinho.
const reg = global.get('registro');
global.set('saidas', { V101: 0, V104: 0, V105: 0, V106: 0, P101: 0, P102: 0, P103: 0, XV101: 0, TV101: 0 });
global.set('falhas', {});
global.set('planta', { V: 0, na: 0, ac: 0, lna: 0, lac: 0, T: 22, Tenvio: 22, Tret: 22, q: 0, vazaoSP: 180 });
global.set('entradas', { mA: { FT101: 4, TT101: 6.9, TT102: 6.9, CT101: 4, CT102: 4.2, LT101: 4, PT101: 4 }, posicao: { V101: 0, V104: 0, V105: 0, V106: 0 }, emergencia: false, painelConectado: true });
const ctl = {
    estado: 'PRONTO', statusEquipamento: 'SUJO', t: 0, tPasso: 0, tContato: 0, tEstavel: 0, tVazaoBaixa: 0, integral: 0,
    tFalha: {}, tValv: {}, falhaSinal: [], sinalAnunciado: [], sinais: {}, alarmes: [], causasPresentes: [], intertravamentos: [], fase: 0, passo: null, ciclo: null, ultimoCiclo: null
};
reg.auditar('sistema', 'CONTROLADOR_INICIADO', { versao: global.get('versao') });
const c = reg.cicloAtivo();
if (c) {
    c.fim = new Date().toISOString(); c.resultado = 'REPROVADO'; c.motivo = 'Interrupção do controlador durante o ciclo';
    reg.gravarRelatorio(c); reg.gravarCicloAtivo(null);
    ctl.estado = 'INTERROMPIDO'; ctl.ultimoCiclo = c.id;
    ctl.alarmes.push({ id: 'AL-14', texto: 'Ciclo interrompido por parada do controlador', reconhecido: false, normalizado: false, data: c.fim, tProcesso: 0 });
    reg.auditar('sistema', 'ALARME', { id: 'AL-14', texto: 'Ciclo interrompido por parada do controlador', ciclo: c.id });
}
global.set('ctl', ctl);
return null;
