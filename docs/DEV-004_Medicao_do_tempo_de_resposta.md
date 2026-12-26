# DEV-004 Relatório de Desvio: Erro do método de medição do tempo de resposta

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| DEV-004 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Identificação

| Execução | Versão | Data da falha (UTC) | Classificação | Requisitos | Situação |
|---|---|---|---|---|---|
| OQ-EXEC-01 | 1.0.0 | 2026-12-26 21:16:02 | Menor | URS-14, URS-15 | Correção verificada |

**Origem.** O desvio não foi induzido. Ele apareceu só na execução formal 01, porque depende do instante em que a falha é injetada.

## 2. Descrição

Quatro passos mostraram tempo de resposta acima do limite, entre 7,5 e 16,0 s.

## 3. Impacto

Nenhum no software. O roteiro lia o tempo inicial enquanto o controlador ainda terminava um lote de até 48 passos na aceleração de 240x. Esses passos entravam na conta. A trilha da execução 01 confirma: nos três casos de falha de sinal, o alarme saiu no mesmo centésimo de segundo da injeção, o que só ocorre dentro de um lote acelerado. No caso da válvula, saiu em 3,0 s reais.

## 4. Investigação

1. O tempo medido incluía passos de processo anteriores à falha.
2. O roteiro lia o tempo antes de o lote acelerado terminar.
3. A rota de ensaio não informava o instante de processo em que aplicava a falha.

**Causa raiz.** O método de medição não tinha sincronismo com o relógio de processo.

## 5. Ações

| Tipo | Ação | Referência |
|---|---|---|
| Correção | A rota de ensaio devolve e registra o tempo de processo da injeção. O roteiro espera o lote terminar antes de injetar. | CC-001, versão 1.0.1 |
| Prevenção | Todos os ensaios de tempo de resposta usam a mesma função corrigida. | FS-001 e OQ-001, versão 1.1 |

## 6. Verificação

| Passo | Esperado | Execução 01 (1.0.0) | Execução 02 (1.0.1) |
|---|---|---|---|
| OQ-10.1 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | FALHA: 3,5 mA: 8,0 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA: 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 |
| OQ-10.3 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | FALHA: 3,5 mA: 2,5 s, AL-02. 21,5 mA: 16,0 s, AL-02 | PASSA: 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 |
| OQ-10.5 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | FALHA: 3,5 mA: 8,5 s, AL-02. 21,5 mA: 3,0 s, AL-02 | PASSA: 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 |
| OQ-11.4 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | FALHA: 7,5 s: Válvula V-106 não confirmou a posição | PASSA: 6,0 s: Válvula V-106 não confirmou a posição |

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
