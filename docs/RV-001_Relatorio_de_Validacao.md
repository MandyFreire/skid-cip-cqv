# RV-001 Relatório Final de Validação

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| RV-001 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Conclusão

A versão 1.0.1 do skid CIP simulado atende a 28 dos 28 requisitos da URS-001. A IQ e a OQ completas foram repetidas nessa versão e não têm falha aberta. O sistema serve ao uso definido no PV-001, que é demonstração. Ele não está liberado para uso GMP.

## 2. O que foi executado

| Execução | Versão | Commit | SHA-256 de flows.json (início) | Início (UTC) | Fim (UTC) | Casos aprovados | Casos reprovados | N/A | Passos |
|---|---|---|---|---|---|---|---|---|---|
| IQ-EXEC-01 | 1.0.0 | 529cb7f | 7f72d43d2f9f9793 | 2026-12-26 21:13:08 | 2026-12-26 21:13:10 | 10 | nenhum | 1 | 12 |
| OQ-EXEC-01 | 1.0.0 | 529cb7f | 7f72d43d2f9f9793 | 2026-12-26 21:13:10 | 2026-12-26 21:20:30 | 19 | OQ-01, OQ-10, OQ-11, OQ-14 | 0 | 88 |
| IQ-EXEC-02 | 1.0.1 | acaa3f5 | 74fe2b091de6e287 | 2026-12-26 21:25:14 | 2026-12-26 21:25:16 | 10 | nenhum | 1 | 12 |
| OQ-EXEC-02 | 1.0.1 | acaa3f5 | 74fe2b091de6e287 | 2026-12-26 21:25:16 | 2026-12-26 21:27:43 | 23 | nenhum | 0 | 89 |

## 3. Desvios

| Desvio | Descrição | Classificação | Origem | Situação |
|---|---|---|---|---|
| DEV-001 | Pré-enxágue sem registro na trilha | Maior | Software | Correção verificada na execução 02 |
| DEV-002 | Falha de sinal anunciada com a causa errada | Maior | Software | Correção verificada na execução 02 |
| DEV-003 | Alarme não anunciado e retomada aceita com o ciclo retido | Maior | Software | Correção verificada na execução 02 |
| DEV-004 | Erro do método de medição do tempo de resposta | Menor | Método de ensaio | Correção verificada na execução 02 |

Nenhum desvio foi induzido.

## 4. Riscos

Dos 20 modos de falha, 19 ficaram dentro da meta residual. R-06, desvio de calibração, continua acima dela e é aceito só no simulador.

## 5. Limitações

- O processo é um modelo matemático. O pacote mostra o método de qualificação, e não a eficácia de uma limpeza.
- Não houve revisão independente. Protocolos, execução e relatórios não passaram por uma unidade da qualidade.
- Os campos de assinatura estão vazios de propósito.
- PQ, calibração, treinamento, procedimentos operacionais e revisão periódica não fazem parte do escopo.
- A âncora da trilha de auditoria fica no mesmo disco da trilha (FS-001, seção 9).

## 6. Condições para uma aplicação real

1. Definir os parâmetros do ciclo pelo desenvolvimento e pela validação de limpeza.
2. Usar controlador industrial e instrumentos calibrados, com PQ em condições de rotina.
3. Guardar a trilha de auditoria em servidor separado, com cópia programada.
4. Submeter o pacote à revisão e à aprovação das funções previstas no PV-001.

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
