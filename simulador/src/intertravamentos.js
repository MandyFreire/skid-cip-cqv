// Última camada antes das saídas. Não depende do sequenciador: recalcula cada permissão a partir dos sinais.
const ctl = global.get('ctl');
const ent = global.get('entradas');
if (!ctl || !ent || !msg.pedido) return msg;
const s = ctl.sinais, falha = (t) => ctl.falhaSinal.includes(t);
const o = { ...msg.pedido }, atuados = [];
const cortar = (cond, id, tags) => { if (cond) for (const t of tags) if (o[t]) { o[t] = 0; if (!atuados.includes(id)) atuados.push(id); } };

cortar(ent.emergencia, 'IT-01', Object.keys(o));
cortar(s.LT101 < 30 || falha('LT101'), 'IT-02', ['P101']);
cortar(!o.V104 && !o.V105, 'IT-03', ['P101']);
cortar(s.TT101 > 85 || falha('TT101'), 'IT-04', ['XV101', 'TV101']);
cortar(s.FT101 < 100 || falha('FT101') || !o.P101, 'IT-05', ['XV101', 'TV101']);
cortar(o.P102 && o.P103, 'IT-06', ['P102', 'P103']);
cortar(!o.P101 || !o.V104 || s.FT101 < 100, 'IT-07', ['P102', 'P103']);
cortar(s.LT101 > 450 || falha('LT101'), 'IT-08', ['V101']);
ctl.intertravamentos = atuados;
global.set('saidas', o);
return msg;
