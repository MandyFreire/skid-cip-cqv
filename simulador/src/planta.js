// Modelo do processo e da instrumentação. É ferramenta de ensaio, não faz parte do sistema em qualificação.
const DT = 0.5;
const p = global.get('planta');
const o = global.get('saidas');
const f = global.get('falhas');
if (!p || !o) return msg;
const AMB = 22, VL = 80, CP = 4.186;

// Atuadores, com falhas de travamento
const pos = {};
for (const v of ['V101', 'V104', 'V105', 'V106']) pos[v] = f['travar_' + v] !== undefined ? f['travar_' + v] : (o[v] ? 1 : 0);
const vapor = f.tv_aberta ? 100 : (o.TV101 || 0);

// Hidráulica
const qMax = 180 * (p.vazaoSP / 180) * (f.fator_bomba !== undefined ? f.fator_bomba : 1);
const alvo = o.P101 && p.V > 2 ? qMax : 0;
p.q += (alvo - p.q) * DT / 3;
if (p.q < 0.1) p.q = 0;
const q = p.q / 60;
const qAgua = pos.V101 && !f.sem_agua ? 250 / 60 : 0;
const qDreno = pos.V106 && p.V > 0 ? 240 / 60 : 0;

// Balanço de massa e energia no tanque e na linha
const cT = p.V > 0.5 ? { na: p.na / p.V, ac: p.ac / p.V } : { na: 0, ac: 0 };
const volta = pos.V104 && !pos.V105 ? 1 : 0;
const Vant = p.V;
p.na += ((o.P102 ? 0.015 : 0) + q * (volta * p.lna - cT.na) - qDreno * cT.na) * DT;
p.ac += ((o.P103 ? 0.015 : 0) + q * (volta * p.lac - cT.ac) - qDreno * cT.ac) * DT;
p.lna += q / VL * (cT.na - p.lna) * DT;
p.lac += q / VL * (cT.ac - p.lac) * DT;
if (qDreno && !o.P101) { const k = Math.exp(-DT / 20); p.lna *= k; p.lac *= k; }
p.V = Math.max(0, Math.min(520, p.V + (qAgua + q * (volta - 1) - qDreno) * DT));
p.na = Math.max(0, p.na); p.ac = Math.max(0, p.ac);
const kW = o.XV101 && !f.sem_vapor ? 150 * vapor / 100 : 0;
const Tenvio = q > 0.3 ? p.T + kW / (q * CP) : p.T;
p.Tenvio += (Tenvio - p.Tenvio) * DT / 5;
p.Tret += q / VL * (p.Tenvio - 0.6 - p.Tret) * DT + (AMB - p.Tret) * DT / 3000;
if (p.V > 1) p.T += (qAgua * (AMB - p.T) + q * volta * (p.Tret - p.T)) / Math.max(p.V, 1) * DT;
if (Vant <= 1) p.T = AMB;

// Instrumentos. Condutividade compensada a 25 °C, coeficientes aproximados.
const condPW = f.cond_agua !== undefined ? f.cond_agua : 1.0;
const cond = 5000 * p.lna + 5800 * p.lac;
const real = { FT101: p.q, TT101: p.Tenvio, TT102: p.Tret, CT101: cond, CT102: condPW + cond * 1000, LT101: p.V, PT101: 2.5 * (p.q / 180) ** 2 };
const ESCALA = { FT101: 300, TT101: 120, TT102: 120, CT101: 200, CT102: 100, LT101: 500, PT101: 6 };
const mA = {};
for (const t in ESCALA) {
    let v = real[t];
    if (f['fixo_' + t] !== undefined) v = f['fixo_' + t];
    mA[t] = Math.max(3.8, Math.min(20.5, 4 + 16 * v / ESCALA[t]));
    if (f['mA_' + t] !== undefined) mA[t] = f['mA_' + t];
}
global.set('entradas', { mA, posicao: pos, emergencia: !!f.emergencia, painelConectado: !f.painel_solto });
msg.retorno = true;
return msg;
