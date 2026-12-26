// Regras de acesso e comandos. Cada resposta sai com código HTTP e, quando muda algo, com registro na trilha.
const reg = global.get('registro');
const ctl = global.get('ctl');
const rota = msg.rota, b = msg.payload && typeof msg.payload === 'object' ? msg.payload : {};
const responder = (cod, corpo) => { msg.statusCode = cod; msg.payload = corpo; msg.headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }; return msg; };

if (!ctl) return responder(503, { erro: 'Iniciando' });
if (rota === 'login') { const r = reg.login(b.usuario, b.senha); return responder(r.erro ? 401 : 200, r); }
if (rota === 'estado') {
    const { estado, statusEquipamento, nomeFase, passo, t, tPasso, tContato, sinais, alarmes, causasPresentes, intertravamentos, falhaSinal, ultimoCiclo } = ctl;
    return responder(200, {
        versao: global.get('versao'), data: new Date().toISOString(), aceleracao: global.get('aceleracao'), estado, statusEquipamento, fase: nomeFase,
        passo: ctl.ciclo ? passo : null, t, tPasso, tContato, sinais, alarmes, causasPresentes, intertravamentos, falhaSinal, ultimoCiclo,
        ciclo: ctl.ciclo ? { id: ctl.ciclo.id, equipamento: ctl.ciclo.equipamento, lote: ctl.ciclo.lote, operador: ctl.ciclo.operador } : null,
        saidas: global.get('saidas'), receita: ctl.ciclo ? ctl.receita : reg.receita()
    });
}

const token = String(msg.req.headers.authorization || '').replace(/^Bearer /, '');
const ses = reg.sessao(token);
if (!ses) return responder(401, { erro: 'Sessão inválida ou expirada' });
const PERMISSOES = {
    iniciar: ['OPERADOR', 'SUPERVISOR'], retomar: ['OPERADOR', 'SUPERVISOR'], abortar: ['OPERADOR', 'SUPERVISOR'],
    reconhecer: ['OPERADOR', 'SUPERVISOR'], rearmar: ['SUPERVISOR'], receita: ['SUPERVISOR'],
    auditoria: ['SUPERVISOR', 'QUALIDADE', 'ADMIN'], ciclos: ['OPERADOR', 'SUPERVISOR', 'QUALIDADE', 'ADMIN'], desbloquear: ['ADMIN']
};
const exigir = (acao) => {
    if (PERMISSOES[acao] && PERMISSOES[acao].includes(ses.papel)) return true;
    reg.auditar(ses.nome, 'ACESSO_NEGADO', { acao: String(acao), papel: ses.papel });
    return false;
};
const negado = () => responder(403, { erro: 'Perfil sem permissão' });

if (rota === 'logout') { reg.logout(token); return responder(200, { ok: true }); }
if (rota === 'auditoria') return exigir('auditoria') ? responder(200, { verificacao: reg.verificarAuditoria(), registros: reg.lerAuditoria() }) : negado();
if (rota === 'ciclos') {
    if (!exigir('ciclos')) return negado();
    const id = msg.req.params.id;
    if (!id) return responder(200, reg.listarCiclos());
    const r = reg.lerRelatorio(id);
    return r ? responder(200, r) : responder(404, { erro: 'Ciclo não encontrado' });
}
if (rota === 'receita') {
    if (!exigir('receita')) return negado();
    if (ctl.ciclo) return responder(409, { erro: 'Receita bloqueada durante o ciclo' });
    if (!reg.senhaConfere(reg.usuarios()[ses.nome], b.senha)) {
        reg.auditar(ses.nome, 'ASSINATURA_RECUSADA', { parametro: String(b.parametro) });
        return responder(401, { erro: 'Assinatura inválida: senha incorreta' });
    }
    const r = reg.alterarReceita(ses.nome, b.parametro, b.valor, b.motivo);
    return responder(r.erro ? 422 : 200, r);
}
if (rota === 'usuarios') {
    if (!exigir('desbloquear')) return negado();
    const u = reg.usuarios()[b.usuario];
    if (!u) return responder(404, { erro: 'Usuário não encontrado' });
    u.bloqueado = false; u.falhas = 0; reg.gravarUsuario(b.usuario, u);
    reg.auditar(ses.nome, 'USUARIO_DESBLOQUEADO', { alvo: b.usuario });
    return responder(200, { ok: true });
}

// Comandos de operação
const acao = b.acao;
if (!exigir(acao)) return negado();
const recusar = (erro) => { reg.auditar(ses.nome, 'COMANDO_RECUSADO', { acao, erro }); return responder(409, { erro }); };
if (acao === 'iniciar') {
    if (!['PRONTO', 'CONCLUIDO'].includes(ctl.estado)) return recusar('Skid não está pronto');
    if (ctl.causasPresentes.length) return recusar('Condição impeditiva presente: ' + ctl.causasPresentes.join(', '));
    if (!String(b.equipamento || '').trim() || !String(b.lote || '').trim()) return recusar('Equipamento e lote anterior são obrigatórios');
    ctl.receita = reg.receita();
    ctl.ciclo = {
        id: reg.novoCiclo(), equipamento: String(b.equipamento).trim(), lote: String(b.lote).trim(), operador: ses.nome, versaoSoftware: global.get('versao'),
        receita: ctl.receita, inicio: new Date().toISOString(), t0: ctl.t, aceleracao: global.get('aceleracao'), alarmes: [], criterios: {}
    };
    global.get('planta').vazaoSP = ctl.receita.parametros.vazaoSP;
    Object.assign(ctl, { estado: 'EM_CICLO', statusEquipamento: 'EM_LIMPEZA', fase: 0, passo: 'ENXAGUAR', tPasso: 0, tContato: 0, tEstavel: 0, tVazaoBaixa: 0, integral: 0, escorvado: false, enchendo: false, alarmes: [] });
    reg.auditar(ses.nome, 'CICLO_INICIADO', { ciclo: ctl.ciclo.id, equipamento: ctl.ciclo.equipamento, lote: ctl.ciclo.lote, receita: ctl.receita.versao });
    reg.auditar('sistema', 'FASE_INICIADA', { ciclo: ctl.ciclo.id, fase: 'PRE_ENXAGUE', tProcesso: ctl.t });
    reg.gravarCicloAtivo(ctl.ciclo);
    return responder(200, { ok: true, ciclo: ctl.ciclo.id });
}
if (acao === 'reconhecer') {
    const pend = ctl.alarmes.filter((a) => !a.reconhecido);
    for (const a of pend) { a.reconhecido = true; reg.auditar(ses.nome, 'ALARME_RECONHECIDO', { id: a.id }); }
    return responder(200, { ok: true, reconhecidos: pend.map((a) => a.id) });
}
if (acao === 'retomar') {
    if (ctl.estado !== 'RETIDO') return recusar('Não há ciclo retido');
    if (ctl.alarmes.some((a) => !a.reconhecido)) return recusar('Há alarme não reconhecido');
    if (ctl.causasPresentes.length) return recusar('Causa ainda presente: ' + ctl.causasPresentes.join(', '));
    // O tempo de contato e o de enxágue recomeçam do zero: a exposição precisa ser contínua.
    Object.assign(ctl, { estado: 'EM_CICLO', tPasso: 0, tContato: 0, tEstavel: 0, tVazaoBaixa: 0, integral: 0, alarmes: [] });
    if (ctl.passo === 'CONTATO') ctl.passo = 'AQUECER';
    // No enxágue, a retomada enche o tanque antes de religar a bomba.
    if (ctl.passo === 'ENXAGUAR') ctl.escorvado = false;
    ctl.sinalAnunciado = [];
    ctl.tValv = {};
    reg.auditar(ses.nome, 'CICLO_RETOMADO', { ciclo: ctl.ciclo.id, fase: ctl.nomeFase, passo: ctl.passo });
    return responder(200, { ok: true });
}
if (acao === 'abortar') {
    if (!ctl.ciclo) return recusar('Não há ciclo ativo');
    if (String(b.motivo || '').trim().length < 5) return recusar('Motivo obrigatório');
    reg.auditar(ses.nome, 'CICLO_ABORTADO', { ciclo: ctl.ciclo.id, motivo: b.motivo });
    ctl.encerrar('ABORTADO', 'REPROVADO', 'Abortado: ' + b.motivo);
    return responder(200, { ok: true });
}
if (acao === 'rearmar') {
    if (!['ABORTADO', 'EMERGENCIA', 'INTERROMPIDO'].includes(ctl.estado)) return recusar('Estado não exige rearme');
    if (ctl.causasPresentes.length) return recusar('Causa ainda presente: ' + ctl.causasPresentes.join(', '));
    Object.assign(ctl, { estado: 'ESGOTANDO', tPasso: 0, alarmes: [] });
    reg.auditar(ses.nome, 'SKID_REARMADO', {});
    return responder(200, { ok: true });
}
return responder(400, { erro: 'Comando desconhecido' });
