// Sequenciador do ciclo CIP. Lê os sinais de 4 a 20 mA e pede saídas; quem libera é o nó de intertravamentos.
const DT = 0.5;
const reg = global.get('registro');
const ctl = global.get('ctl');
const ent = global.get('entradas');
if (!ctl || !ent) return msg;

// 1. Escala dos sinais e diagnóstico de laço (NAMUR NE 43: falha abaixo de 3,6 mA ou acima de 21 mA)
const ESCALA = { FT101: 300, TT101: 120, TT102: 120, CT101: 200, CT102: 100, LT101: 500, PT101: 6 };
const s = {}, falhaSinal = [];
for (const tag in ESCALA) {
    const mA = ent.mA[tag];
    s[tag] = (mA - 4) / 16 * ESCALA[tag];
    ctl.tFalha[tag] = (mA < 3.6 || mA > 21) ? (ctl.tFalha[tag] || 0) + DT : 0;
    if (ctl.tFalha[tag] >= 2) falhaSinal.push(tag);
}
ctl.t += DT;
ctl.sinais = s;
ctl.falhaSinal = falhaSinal;
// Um sinal fora da faixa elétrica não vale como medição, mesmo antes de completar os 2 s do diagnóstico.
const valido = (...tags) => tags.every((t) => ctl.tFalha[t] === 0);

const P = ctl.receita ? ctl.receita.parametros : null;
const VAZAO_MIN = 160, NIVEL_LAVAGEM = 300, NIVEL_BAIXO = 30, NIVEL_ALTO = 450, TEMP_ALTA = 85;
const LIM = {
    ALCALINA: { alvo: 75, min: 60, max: 90, bomba: 'P102' },
    ACIDA: { alvo: 58, min: 45, max: 72, bomba: 'P103' }
};
const FASES = ['PRE_ENXAGUE', 'ALCALINA', 'ENXAGUE_INTERMEDIARIO', 'ACIDA', 'ENXAGUE_FINAL', 'DRENAGEM_FINAL'];
const out = { V101: 0, V104: 0, V105: 0, V106: 0, P101: 0, P102: 0, P103: 0, XV101: 0, TV101: 0 };

function passo(nome) { ctl.passo = nome; ctl.tPasso = 0; ctl.tContato = 0; ctl.tEstavel = 0; }
function fase(i) {
    ctl.fase = i;
    const nome = FASES[i];
    passo(nome === 'ALCALINA' || nome === 'ACIDA' ? 'ENCHER' : nome === 'DRENAGEM_FINAL' ? 'DRENAR' : 'ENXAGUAR');
    reg.auditar('sistema', 'FASE_INICIADA', { ciclo: ctl.ciclo.id, fase: nome, tProcesso: ctl.t });
    reg.gravarCicloAtivo(ctl.ciclo);
}
function alarme(id, texto) {
    if (ctl.alarmes.some((a) => a.id === id && !a.normalizado)) return;
    ctl.alarmes = ctl.alarmes.filter((a) => a.id !== id);
    ctl.alarmes.push({ id, texto, reconhecido: false, normalizado: false, data: new Date().toISOString(), tProcesso: ctl.t });
    reg.auditar('sistema', 'ALARME', { id, texto, ciclo: ctl.ciclo ? ctl.ciclo.id : null, tProcesso: ctl.t });
    if (ctl.ciclo) ctl.ciclo.alarmes.push({ id, texto, tProcesso: ctl.t });
    if (ctl.estado === 'EM_CICLO') ctl.estado = 'RETIDO';
}
function encerrar(estado, resultado, motivo) {
    const c = ctl.ciclo;
    c.fim = new Date().toISOString(); c.duracaoProcessoS = ctl.t - c.t0;
    c.resultado = resultado; c.motivo = motivo;
    ctl.statusEquipamento = resultado === 'CONFORME' ? 'LIMPO' : 'SUJO';
    reg.gravarRelatorio(c); reg.gravarCicloAtivo(null);
    ctl.ultimoCiclo = c.id; ctl.ciclo = null; ctl.estado = estado;
}
ctl.encerrar = encerrar;

// 2. Condições presentes agora. Alimentam alarmes e bloqueiam a retomada.
const causas = {
    'AL-01': ent.emergencia,
    'AL-02': falhaSinal.length > 0,
    'AL-04': !!ctl.ciclo && ['DOSAR', 'AQUECER', 'CONTATO'].includes(ctl.passo) && valido('LT101') && s.LT101 < NIVEL_BAIXO,
    'AL-05': valido('TT101') && s.TT101 > TEMP_ALTA,
    'AL-09': valido('LT101') && s.LT101 > NIVEL_ALTO,
    'AL-10': !ent.painelConectado
};
for (const a of ctl.alarmes) if (!causas[a.id]) a.normalizado = a.reconhecido;
ctl.alarmes = ctl.alarmes.filter((a) => !(a.reconhecido && a.normalizado) || ctl.estado === 'RETIDO');
ctl.causasPresentes = Object.keys(causas).filter((k) => causas[k]);

if (causas['AL-01'] && ctl.estado !== 'EMERGENCIA') {
    alarme('AL-01', 'Parada de emergência acionada');
    if (ctl.ciclo) encerrar('EMERGENCIA', 'REPROVADO', 'Parada de emergência');
    ctl.estado = 'EMERGENCIA';
}
const operando = ctl.estado === 'EM_CICLO';
// Com o ciclo retido, as condições continuam sendo anunciadas. Um novo instrumento em falha gera novo AL-02.
const comCiclo = !!ctl.ciclo;
if (!causas['AL-02']) ctl.sinalAnunciado = [];
else if (comCiclo && falhaSinal.some((t) => !ctl.sinalAnunciado.includes(t))) {
    ctl.alarmes = ctl.alarmes.filter((a) => a.id !== 'AL-02');
    ctl.sinalAnunciado = [...falhaSinal];
    alarme('AL-02', 'Falha de sinal: ' + falhaSinal.join(', '));
}
if (causas['AL-05'] && comCiclo) alarme('AL-05', 'Temperatura de envio alta (TT-101 > 85 °C)');
if (causas['AL-09'] && comCiclo) alarme('AL-09', 'Nível alto no tanque T-101');
if (causas['AL-10'] && comCiclo) alarme('AL-10', 'Painel de manobra desconectado (ZS-101)');

// Discordância entre comando e posição das válvulas por mais de 5 s
for (const v of ['V101', 'V104', 'V105', 'V106']) {
    const cmd = global.get('saidas')[v] ? 1 : 0;
    ctl.tValv[v] = cmd !== ent.posicao[v] ? (ctl.tValv[v] || 0) + DT : 0;
    if (ctl.tValv[v] > 5 && operando) alarme('AL-11', 'Válvula ' + v.replace('V', 'V-') + ' não confirmou a posição');
}

// 3. Sequência
if (ctl.estado === 'EM_CICLO') {
    const nome = FASES[ctl.fase], c = ctl.ciclo;
    ctl.tPasso += DT;
    const vazaoOk = valido('FT101') && s.FT101 >= VAZAO_MIN;
    const minutos = (m) => m * 60;
    const circular = (destino) => {
        out.P101 = 1; out[destino] = 1;
        ctl.tVazaoBaixa = vazaoOk ? 0 : ctl.tVazaoBaixa + DT;
        if (ctl.tVazaoBaixa >= 30) alarme('AL-03', 'Vazão de envio abaixo de 160 L/min por 30 s');
        if (valido('LT101') && s.LT101 < NIVEL_BAIXO) alarme('AL-04', 'Nível baixo no tanque T-101, bomba P-101 desligada');
    };
    const reporNivel = () => {
        if (s.LT101 < 200) ctl.enchendo = true;
        if (s.LT101 > 260) ctl.enchendo = false;
        out.V101 = ctl.enchendo ? 1 : 0;
    };
    const aquecer = (sp) => {
        const erro = sp - s.TT101;
        ctl.integral = Math.max(0, Math.min(100, ctl.integral + 0.02 * erro * DT));
        out.TV101 = Math.max(0, Math.min(100, 12 * erro + ctl.integral));
        out.XV101 = 1;
    };

    if (nome.includes('ENXAGUE')) {
        if (ctl.passo === 'ENXAGUAR') {
            if (s.LT101 < 120 && !ctl.escorvado) { out.V101 = 1; if (ctl.tPasso > 300) alarme('AL-08', 'Tempo máximo de enchimento excedido'); }
            else {
                ctl.escorvado = true;
                reporNivel(); circular('V105');
                if (vazaoOk) ctl.tContato += DT;
                if (nome === 'PRE_ENXAGUE' && ctl.tContato >= minutos(P.tempoPreEnxagueMin)) passo('DRENAR');
                if (nome === 'ENXAGUE_INTERMEDIARIO' && ctl.tContato >= minutos(P.tempoEnxagueIntermMin)) passo('DRENAR');
                if (nome === 'ENXAGUE_FINAL') {
                    ctl.tEstavel = vazaoOk && valido('CT102') && s.CT102 <= P.condFinalMax ? ctl.tEstavel + DT : 0;
                    if (ctl.tEstavel >= 60) {
                        c.criterios.condFinal = { valor: +s.CT102.toFixed(2), limite: P.condFinalMax, unidade: 'uS/cm', ok: true };
                        passo('DRENAR');
                    } else if (ctl.tPasso > minutos(30)) alarme('AL-07', 'Condutividade do enxágue final não atingida em 30 min');
                }
            }
        }
    } else if (LIM[nome]) {
        const L = LIM[nome];
        const sp = nome === 'ALCALINA' ? P.tempAlcalinaSP : P.tempAcidaSP;
        const tMin = nome === 'ALCALINA' ? P.tempAlcalinaMin : P.tempAcidaMin;
        const contato = nome === 'ALCALINA' ? P.contatoAlcalinoMin : P.contatoAcidoMin;
        if (ctl.passo === 'ENCHER') {
            out.V101 = 1;
            if (s.LT101 >= NIVEL_LAVAGEM) passo('DOSAR');
            else if (ctl.tPasso > 300) alarme('AL-08', 'Tempo máximo de enchimento excedido');
        } else if (ctl.passo === 'DOSAR') {
            circular('V104');
            if (s.CT101 >= L.alvo) passo('AQUECER'); else out[L.bomba] = 1;
            if (ctl.tPasso > 900) alarme('AL-12', 'Tempo máximo de dosagem excedido');
        } else if (ctl.passo === 'AQUECER') {
            circular('V104'); aquecer(sp);
            if (valido('TT102', 'CT101') && s.TT102 >= tMin && s.CT101 >= L.min && s.CT101 <= L.max && vazaoOk) {
                passo('CONTATO');
                ctl.extremos = { tMin: 999, vMin: 999, cMin: 999, cMax: 0 };
            } else if (ctl.tPasso > minutos(25)) alarme('AL-06', 'Tempo máximo de aquecimento excedido');
        } else if (ctl.passo === 'CONTATO') {
            circular('V104'); aquecer(sp);
            const ok = valido('TT102', 'CT101') && s.TT102 >= tMin && s.CT101 >= L.min && s.CT101 <= L.max && vazaoOk;
            ctl.contando = ok;
            if (ok) {
                const e = ctl.extremos;
                ctl.tContato += DT;
                e.tMin = Math.min(e.tMin, s.TT102); e.vMin = Math.min(e.vMin, s.FT101);
                e.cMin = Math.min(e.cMin, s.CT101); e.cMax = Math.max(e.cMax, s.CT101);
            } else if (ctl.tPasso > minutos(contato + 20)) alarme('AL-06', 'Contato não concluído no tempo máximo');
            if (ctl.tContato >= minutos(contato)) {
                c.criterios[nome === 'ALCALINA' ? 'lavagemAlcalina' : 'lavagemAcida'] = {
                    contatoMin: ctl.tContato / 60, contatoRequeridoMin: contato,
                    tempMinC: +ctl.extremos.tMin.toFixed(1), limiteTempC: tMin,
                    vazaoMinLmin: +ctl.extremos.vMin.toFixed(1), limiteVazaoLmin: VAZAO_MIN,
                    condMinmScm: +ctl.extremos.cMin.toFixed(1), condMaxmScm: +ctl.extremos.cMax.toFixed(1), ok: true
                };
                passo('DRENAR');
            }
        }
    }
    if (ctl.passo === 'DRENAR' && ctl.estado === 'EM_CICLO') {
        out.V106 = 1; out.V105 = 1;
        ctl.escorvado = false; ctl.integral = 0; ctl.tVazaoBaixa = 0;
        if (s.LT101 <= 5 && ctl.tPasso >= 60) {
            if (ctl.fase + 1 < FASES.length) fase(ctl.fase + 1);
            else {
                const k = c.criterios;
                const ok = ['lavagemAlcalina', 'lavagemAcida', 'condFinal'].every((n) => k[n] && k[n].ok);
                encerrar('CONCLUIDO', ok ? 'CONFORME' : 'REPROVADO', ok ? 'Todos os critérios atendidos' : 'Critério não atendido');
            }
        } else if (ctl.tPasso > 900) alarme('AL-13', 'Tempo máximo de drenagem excedido');
    }
    if (ctl.ciclo && ctl.t % 5 === 0) {
        reg.tendencia(c.id, [ctl.t - c.t0, new Date().toISOString(), FASES[ctl.fase], ctl.passo,
            s.FT101.toFixed(1), s.TT101.toFixed(1), s.TT102.toFixed(1), s.CT101.toFixed(2), s.CT102.toFixed(2), s.LT101.toFixed(1), s.PT101.toFixed(2)]);
    }
} else if (ctl.estado === 'ESGOTANDO') {
    ctl.tPasso += DT;
    out.V106 = 1; out.V105 = 1;
    if (s.LT101 <= 5 && ctl.tPasso >= 60) { ctl.estado = 'PRONTO'; reg.auditar('sistema', 'SKID_PRONTO', { tProcesso: ctl.t }); }
}
ctl.nomeFase = ctl.ciclo ? FASES[ctl.fase] : null;
if (ctl.estado !== 'EM_CICLO' && ctl.estado !== 'ESGOTANDO') for (const k in out) out[k] = 0;
msg.pedido = out;
return msg;
