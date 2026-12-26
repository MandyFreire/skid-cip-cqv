# DEV-001 Relatório de Desvio: Pré-enxágue sem registro na trilha

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| DEV-001 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Identificação

| Execução | Versão | Data da falha (UTC) | Classificação | Requisitos | Situação |
|---|---|---|---|---|---|
| OQ-EXEC-01 | 1.0.0 | 2026-12-26 21:13:28 | Maior | URS-01, URS-22 | Correção verificada |

**Origem.** O desvio não foi induzido. O defeito já estava no software e apareceu primeiro na execução preliminar. A versão 1.0.0 foi mantida congelada para que a falha fosse registrada na execução formal e tratada por desvio. Em um projeto real, ela seria corrigida antes da OQ.

## 2. Descrição

A trilha de auditoria registrou cinco das seis fases do ciclo. Faltou o início do pré-enxágue.

## 3. Impacto

A fase foi executada, como mostra a tendência, mas a trilha não permitia comprovar a sequência completa. Todos os ciclos da versão 1.0.0 têm a lacuna. Não houve efeito sobre os critérios de limpeza.

## 4. Investigação

1. A trilha não tinha o registro FASE_INICIADA do pré-enxágue.
2. O registro era feito pela função de troca de fase do sequenciador.
3. A primeira fase não passa por essa função, porque o comando de início define o estado inicial direto.
4. A FS-001 dizia que as fases são registradas, mas não dizia que a primeira nasce em outro ponto do programa.

**Causa raiz.** A primeira fase começa por um caminho de código diferente, sem o registro.

## 5. Ações

| Tipo | Ação | Referência |
|---|---|---|
| Correção | O comando de início passa a registrar FASE_INICIADA para o pré-enxágue. | CC-001, versão 1.0.1 |
| Prevenção | O caso OQ-01.2 compara a lista completa de fases em toda regressão. | FS-001 e OQ-001, versão 1.1 |

## 6. Verificação

| Passo | Esperado | Execução 01 (1.0.0) | Execução 02 (1.0.1) |
|---|---|---|---|
| OQ-01.2 | Seis fases na ordem da URS-01. | FALHA: ALCALINA > ENXAGUE_INTERMEDIARIO > ACIDA > ENXAGUE_FINAL > DRENAGEM_FINAL | PASSA: PRE_ENXAGUE > ALCALINA > ENXAGUE_INTERMEDIARIO > ACIDA > ENXAGUE_FINAL > DRENAGEM_FINAL |

O encerramento formal depende da assinatura da garantia da qualidade, que não existe neste projeto.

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
