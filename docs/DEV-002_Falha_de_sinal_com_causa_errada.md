# DEV-002 Relatório de Desvio: Falha de sinal anunciada com a causa errada

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| DEV-002 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Identificação

| Execução | Versão | Data da falha (UTC) | Classificação | Requisitos | Situação |
|---|---|---|---|---|---|
| OQ-EXEC-01 | 1.0.0 | 2026-12-26 21:16:07 | Maior | URS-14 | Correção verificada |

**Origem.** O desvio não foi induzido. O defeito já estava no software e apareceu primeiro na execução preliminar. A versão 1.0.0 foi mantida congelada para que a falha fosse registrada na execução formal e tratada por desvio. Em um projeto real, ela seria corrigida antes da OQ.

## 2. Descrição

TT-101 em curto gerou AL-05 (temperatura alta), e não AL-02. LT-101 rompido gerou AL-04 (nível baixo), e em curto gerou AL-09 (nível alto).

## 3. Impacto

O ciclo foi retido e as saídas foram desligadas nos três casos, então a segurança foi mantida. O operador, porém, procuraria um problema de processo em vez de um instrumento com defeito. A investigação mostrou um segundo efeito: durante os 2 s do diagnóstico, TT-102 em curto (lido como mais de 120 °C) ainda contava como contato válido, e CT-102 rompido (lido abaixo de zero) contava como enxágue aprovado. São até 2 s por falha, sem mudar nenhum resultado, mas é contagem sobre sinal inválido.

## 4. Investigação

1. O alarme de processo dispara no primeiro passo, e o de falha de sinal só depois de 2 s.
2. O valor elétrico inválido era convertido para unidade de engenharia e usado como medição nesse intervalo.
3. O programa só tinha dois estados para o sinal: bom ou em falha confirmada.
4. A FS-001 não dizia como tratar o sinal enquanto o diagnóstico não terminava.

**Causa raiz.** Faltava na especificação e no programa o estado de sinal inválido ainda não confirmado.

## 5. Ações

| Tipo | Ação | Referência |
|---|---|---|
| Correção | Sinal fora de 3,6 a 21 mA deixa de valer como medição já no primeiro passo: não conta tempo e não gera alarme de processo. Os intertravamentos continuam atuando de imediato sobre o valor lido. | CC-001, versão 1.0.1 |
| Prevenção | FS-12 revisada. OQ-10 ensaia os sete instrumentos nos dois extremos e confere o texto do alarme. | FS-001 e OQ-001, versão 1.1 |

## 6. Verificação

| Passo | Esperado | Execução 01 (1.0.0) | Execução 02 (1.0.1) |
|---|---|---|---|
| OQ-10.2 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | FALHA: 3,5 mA: 2,5 s, AL-02. 21,5 mA: 1,0 s, AL-05 | PASSA: 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 |
| OQ-10.6 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | FALHA: 3,5 mA: 1,0 s, AL-04. 21,5 mA: 1,0 s, AL-09 | PASSA: 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 |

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
