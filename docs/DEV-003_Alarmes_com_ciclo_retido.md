# DEV-003 Relatório de Desvio: Alarme não anunciado e retomada aceita com o ciclo retido

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| DEV-003 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Identificação

| Execução | Versão | Data da falha (UTC) | Classificação | Requisitos | Situação |
|---|---|---|---|---|---|
| OQ-EXEC-01 | 1.0.0 | 2026-12-26 21:18:11 | Maior | URS-18 | Correção verificada |

**Origem.** O desvio não foi induzido. O defeito já estava no software e apareceu primeiro na execução preliminar. A versão 1.0.0 foi mantida congelada para que a falha fosse registrada na execução formal e tratada por desvio. Em um projeto real, ela seria corrigida antes da OQ. O passo OQ-14.5 foi incluído no protocolo depois da análise da execução preliminar.

## 2. Descrição

Com o ciclo retido por outro motivo, a falha de TT-102 não gerou alarme. Em outro ensaio, a retomada foi aceita com o nível ainda em 20 L.

## 3. Impacto

Na retomada com nível baixo, o intertravamento IT-02 impedia a bomba de ligar e o alarme voltava, então não houve operação a seco. A falha não anunciada bloqueava a retomada sem um alarme que explicasse o motivo.

## 4. Investigação

1. Os alarmes só eram avaliados com o ciclo em execução.
2. O nível baixo era avaliado só com a bomba em circulação, e não entrava na lista de causas que bloqueiam a retomada.
3. O estado RETIDO foi tratado como parado, e não como um estado que também precisa de supervisão.
4. A FS-001 não dizia quais alarmes valem em cada estado.

**Causa raiz.** A especificação não definia a supervisão de alarmes no estado RETIDO.

## 5. Ações

| Tipo | Ação | Referência |
|---|---|---|
| Correção | AL-02, AL-05, AL-09 e AL-10 passam a ser anunciados também com o ciclo retido. Um segundo instrumento em falha gera novo AL-02. O nível baixo nas lavagens bloqueia a retomada. No enxágue, a retomada enche o tanque antes de religar a bomba. | CC-001, versão 1.0.1 |
| Prevenção | FS-16 revisada e passo OQ-14.6 incluído. | FS-001 e OQ-001, versão 1.1 |

## 6. Verificação

| Passo | Esperado | Execução 01 (1.0.0) | Execução 02 (1.0.1) |
|---|---|---|---|
| OQ-14.4 | AL-02 anunciado mesmo com o ciclo retido. | FALHA: Alarmes: AL-10. Causas presentes: AL-02,AL-10 | PASSA: Alarmes: AL-10,AL-02. Causas presentes: AL-02,AL-10 |
| OQ-14.5 | Recusado (409). | FALHA: 200: retomada aceita | PASSA: 409: Causa ainda presente: AL-04 |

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
