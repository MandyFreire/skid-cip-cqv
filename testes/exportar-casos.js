// Exporta o texto dos casos para o gerador de documentos.
const limpo = (cs) => cs.map(({ id, titulo, urs, nota, naoAplicavel, passos }) => ({ id, titulo, urs, nota, naoAplicavel, passos: passos.map(({ acao, esperado }) => ({ acao, esperado })) }));
console.log(JSON.stringify({ iq: limpo(require('./casos-iq')), oq: limpo(require('./casos-oq')) }));
