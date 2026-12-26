// Cria um usuário por papel com senha aleatória. As senhas aparecem uma única vez, no terminal.
const crypto = require('crypto');
const path = require('path');
const dir = process.env.CIP_DADOS || path.join(__dirname, 'dados');
const reg = require('./lib/registro')(dir, { sessaoMin: 10, tentativasMax: 3 });
for (const [nome, papel] of [['operador1', 'OPERADOR'], ['supervisor1', 'SUPERVISOR'], ['qualidade1', 'QUALIDADE'], ['admin1', 'ADMIN']]) {
  if (reg.usuarios()[nome]) { console.log(`${nome}: já existe`); continue; }
  const senha = crypto.randomBytes(9).toString('base64url');
  reg.gravarUsuario(nome, { papel, ...reg.hashSenha(senha) });
  reg.auditar('instalacao', 'USUARIO_CRIADO', { alvo: nome, papel });
  console.log(`${nome} (${papel}): ${senha}`);
}
