// Registros do skid CIP: trilha de auditoria encadeada, usuários, sessões, receita e relatórios.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
const RAIZ = '0'.repeat(64);

const RECEITA_PADRAO = {
  versao: 1,
  parametros: {
    vazaoSP: 180, tempoPreEnxagueMin: 3,
    tempAlcalinaSP: 75, tempAlcalinaMin: 70, contatoAlcalinoMin: 10,
    tempoEnxagueIntermMin: 5,
    tempAcidaSP: 60, tempAcidaMin: 55, contatoAcidoMin: 5,
    condFinalMax: 5.0
  }
};
const FAIXAS = {
  vazaoSP: [165, 220], tempoPreEnxagueMin: [2, 15],
  tempAlcalinaSP: [72, 80], tempAlcalinaMin: [70, 78], contatoAlcalinoMin: [10, 30],
  tempoEnxagueIntermMin: [3, 15],
  tempAcidaSP: [57, 65], tempAcidaMin: [55, 63], contatoAcidoMin: [5, 20],
  condFinalMax: [1.5, 5.0]
};

module.exports = function criar(dir, cfg) {
  fs.mkdirSync(path.join(dir, 'ciclos'), { recursive: true });
  const arq = (n) => path.join(dir, n);
  const ler = (n, padrao) => fs.existsSync(arq(n)) ? JSON.parse(fs.readFileSync(arq(n), 'utf8')) : padrao;
  const gravar = (n, o) => {
    fs.writeFileSync(arq(n + '.tmp'), JSON.stringify(o, null, 2));
    fs.renameSync(arq(n + '.tmp'), arq(n));
  };
  const linhas = () => fs.existsSync(arq('auditoria.jsonl'))
    ? fs.readFileSync(arq('auditoria.jsonl'), 'utf8').split('\n').filter(Boolean) : [];

  let ultimo = ler('auditoria.ancora.json', { seq: 0, hash: RAIZ });
  const sessoes = new Map();

  const r = {
    dir, cfg, FAIXAS, sha,

    auditar(usuario, acao, detalhe = {}) {
      const reg = { seq: ultimo.seq + 1, data: new Date().toISOString(), usuario, acao, detalhe, anterior: ultimo.hash };
      reg.hash = sha(JSON.stringify(reg));
      fs.appendFileSync(arq('auditoria.jsonl'), JSON.stringify(reg) + '\n');
      ultimo = reg;
      gravar('auditoria.ancora.json', { seq: reg.seq, hash: reg.hash });
      return reg;
    },
    lerAuditoria: () => linhas().map((l) => JSON.parse(l)),
    verificarAuditoria() {
      let anterior = RAIZ, seq = 0;
      for (const l of linhas()) {
        let reg;
        try { reg = JSON.parse(l); } catch { return { integra: false, falhaEm: seq + 1 }; }
        const { hash, ...corpo } = reg;
        if (reg.seq !== seq + 1 || reg.anterior !== anterior || sha(JSON.stringify(corpo)) !== hash) {
          return { integra: false, falhaEm: seq + 1 };
        }
        anterior = hash; seq = reg.seq;
      }
      // A âncora guarda o último registro e denuncia o corte do fim do arquivo, mesmo depois de reiniciar.
      const ancora = ler('auditoria.ancora.json', { seq: 0, hash: RAIZ });
      if (seq !== ancora.seq || anterior !== ancora.hash) return { integra: false, falhaEm: seq + 1 };
      return { integra: true, registros: seq };
    },

    usuarios: () => ler('usuarios.json', {}),
    gravarUsuario(nome, dados) { const u = r.usuarios(); u[nome] = dados; gravar('usuarios.json', u); },
    hashSenha(senha, sal = crypto.randomBytes(16).toString('hex')) {
      return { sal, hash: crypto.scryptSync(senha, sal, 32).toString('hex') };
    },
    senhaConfere(u, senha) {
      if (!u || typeof senha !== 'string') return false;
      return crypto.timingSafeEqual(Buffer.from(r.hashSenha(senha, u.sal).hash), Buffer.from(u.hash));
    },
    login(nome, senha) {
      const u = r.usuarios()[nome];
      if (!u) { r.auditar(String(nome), 'LOGIN_RECUSADO', { causa: 'usuario inexistente' }); return { erro: 'Credenciais inválidas' }; }
      if (u.bloqueado) { r.auditar(nome, 'LOGIN_RECUSADO', { causa: 'usuario bloqueado' }); return { erro: 'Usuário bloqueado' }; }
      if (!r.senhaConfere(u, senha)) {
        u.falhas = (u.falhas || 0) + 1;
        u.bloqueado = u.falhas >= cfg.tentativasMax;
        r.gravarUsuario(nome, u);
        r.auditar(nome, 'LOGIN_RECUSADO', { causa: 'senha incorreta', tentativa: u.falhas });
        if (u.bloqueado) r.auditar('sistema', 'USUARIO_BLOQUEADO', { alvo: nome });
        return { erro: 'Credenciais inválidas' };
      }
      u.falhas = 0; r.gravarUsuario(nome, u);
      const token = crypto.randomBytes(24).toString('hex');
      sessoes.set(token, { nome, papel: u.papel, visto: Date.now() });
      r.auditar(nome, 'LOGIN', { papel: u.papel });
      return { token, papel: u.papel };
    },
    sessao(token) {
      const s = sessoes.get(token);
      if (!s) return null;
      if (Date.now() - s.visto > cfg.sessaoMin * 60000) {
        sessoes.delete(token); r.auditar(s.nome, 'SESSAO_EXPIRADA'); return null;
      }
      s.visto = Date.now();
      return s;
    },
    logout(token) { const s = sessoes.get(token); if (s) { sessoes.delete(token); r.auditar(s.nome, 'LOGOUT'); } },

    receita: () => ler('receita.json', RECEITA_PADRAO),
    alterarReceita(usuario, parametro, valor, motivo) {
      const rec = r.receita();
      if (!Object.hasOwn(FAIXAS, parametro)) return { erro: 'Parâmetro inexistente' };
      const [min, max] = FAIXAS[parametro];
      if (typeof valor !== 'number' || valor < min || valor > max) return { erro: `Valor fora da faixa ${min} a ${max}` };
      if (typeof motivo !== 'string' || motivo.trim().length < 5) return { erro: 'Motivo obrigatório' };
      const de = rec.parametros[parametro];
      const novo = { ...rec.parametros, [parametro]: valor };
      if (novo.tempAlcalinaMin > novo.tempAlcalinaSP - 2 || novo.tempAcidaMin > novo.tempAcidaSP - 2) {
        return { erro: 'Temperatura mínima precisa ficar ao menos 2 °C abaixo do setpoint' };
      }
      rec.parametros[parametro] = valor; rec.versao += 1;
      gravar('receita.json', rec);
      r.auditar(usuario, 'RECEITA_ALTERADA', { parametro, de, para: valor, motivo: motivo.trim(), versao: rec.versao });
      return { ok: true, versao: rec.versao };
    },

    novoCiclo() {
      const dia = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const n = fs.readdirSync(arq('ciclos')).filter((f) => f.startsWith(`CIP-${dia}-`) && f.endsWith('.csv')).length + 1;
      const id = `CIP-${dia}-${String(n).padStart(3, '0')}`;
      fs.writeFileSync(arq(`ciclos/${id}.csv`), 't_processo_s;data_utc;fase;passo;FT101_Lmin;TT101_C;TT102_C;CT101_mScm;CT102_uScm;LT101_L;PT101_bar\n');
      return id;
    },
    tendencia(id, linha) { fs.appendFileSync(arq(`ciclos/${id}.csv`), linha.join(';') + '\n'); },
    gravarRelatorio(rel) {
      const csv = fs.readFileSync(arq(`ciclos/${rel.id}.csv`), 'utf8');
      const doc = { ...rel, shaTendencia: sha(csv) };
      const texto = JSON.stringify(doc, null, 2);
      fs.writeFileSync(arq(`ciclos/${rel.id}.json`), texto);
      r.auditar('sistema', 'RELATORIO_GERADO', { ciclo: rel.id, resultado: rel.resultado, sha256: sha(texto) });
    },
    listarCiclos: () => fs.readdirSync(arq('ciclos')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort(),
    lerRelatorio(id) {
      if (!/^CIP-\d{8}-\d{3}$/.test(id) || !fs.existsSync(arq(`ciclos/${id}.json`))) return null;
      const texto = fs.readFileSync(arq(`ciclos/${id}.json`), 'utf8');
      const reg = r.lerAuditoria().filter((a) => a.acao === 'RELATORIO_GERADO' && a.detalhe.ciclo === id).pop();
      let relatorio = null;
      try { relatorio = JSON.parse(texto); } catch { return { integro: false, relatorio: null }; }
      const csv = fs.readFileSync(arq(`ciclos/${id}.csv`), 'utf8');
      return { integro: !!reg && reg.detalhe.sha256 === sha(texto) && relatorio.shaTendencia === sha(csv), relatorio };
    },

    cicloAtivo: () => ler('ciclo-ativo.json', null),
    gravarCicloAtivo(c) { if (c) gravar('ciclo-ativo.json', c); else fs.rmSync(arq('ciclo-ativo.json'), { force: true }); }
  };
  return r;
};
