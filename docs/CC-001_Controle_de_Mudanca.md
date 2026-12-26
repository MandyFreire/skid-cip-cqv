# CC-001 Controle de Mudança: versão 1.0.1

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| CC-001 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Mudança

| De | Para | Motivo |
|---|---|---|
| 1.0.0 | 1.0.1 | DEV-001, DEV-002, DEV-003 e DEV-004 |

## 2. Itens alterados

| Item | Alteração | Desvio |
|---|---|---|
| src/api.js | Registro do início do pré-enxágue. Na retomada do enxágue, enche o tanque antes de ligar a bomba | DEV-001, DEV-003 |
| src/controle.js | Sinal inválido não vale como medição. Alarmes avaliados com o ciclo retido. Nível baixo bloqueia a retomada nas lavagens | DEV-002, DEV-003 |
| src/partida.js | Valor inicial da lista de sinais anunciados | DEV-003 |
| src/ensaio.js | Informa o tempo de processo da injeção | DEV-004 |
| testes/ | Medição do tempo de resposta, passo OQ-14.6 e execução em grupos paralelos | DEV-003, DEV-004 |
| FS-001 e OQ-001 | Versão 1.1 | Todos |

## 3. Avaliação de impacto

| Área | Impacto |
|---|---|
| Sequência e critérios de limpeza | Contagem fica mais restritiva. Limites iguais |
| Segurança | Intertravamentos sem alteração |
| Registros existentes | Formato compatível. Os ciclos da versão 1.0.0 continuam sem o registro do pré-enxágue |
| Análise de risco | Sem modo de falha novo. R-05 e R-13 têm o controle reforçado |
| Requalificação | IQ e OQ completas, porque o sequenciador é comum a quase todos os requisitos |

## 4. Resultado

| Execução | Versão | Commit | SHA-256 de flows.json (início) | Início (UTC) | Fim (UTC) | Casos aprovados | Casos reprovados | N/A | Passos |
|---|---|---|---|---|---|---|---|---|---|
| IQ-EXEC-02 | 1.0.1 | acaa3f5 | 74fe2b091de6e287 | 2026-12-26 21:25:14 | 2026-12-26 21:25:16 | 10 | nenhum | 1 | 12 |
| OQ-EXEC-02 | 1.0.1 | acaa3f5 | 74fe2b091de6e287 | 2026-12-26 21:25:16 | 2026-12-26 21:27:43 | 23 | nenhum | 0 | 89 |

Para ver a diferença de código: `git diff 529cb7f acaa3f5 -- simulador/src testes`.

## Histórico

| Versão | Mudança |
|---|---|
| 1.0 | Primeira versão |

## Aprovação

| Função | Nome | Assinatura | Data |
|---|---|---|---|
| Elaboração |  |  |  |
| Revisão técnica |  |  |  |
| Garantia da qualidade |  |  |  |
