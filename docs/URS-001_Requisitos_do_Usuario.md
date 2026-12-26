# URS-001 Especificação de Requisitos do Usuário

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| URS-001 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Uso pretendido

Limpar no local (CIP) um tanque de processo e a sua linha, gerar evidência eletrônica do ciclo e informar se o equipamento está liberado quanto à limpeza.

Os valores de processo são ilustrativos, escolhidos dentro do que é usual em CIP. Em um skid real, eles vêm do desenvolvimento do ciclo e da validação de limpeza.

## 2. Requisitos

A criticidade considera o efeito na qualidade do produto, na segurança de pessoas e na integridade dos dados.

### Processo

| ID | Requisito | Criticidade | Justificativa |
|---|---|---|---|
| URS-01 | O skid deve executar automaticamente, nesta ordem: pré-enxágue, lavagem alcalina, enxágue intermediário, lavagem ácida, enxágue final e drenagem final. | Alta | Sequência incompleta compromete a remoção de resíduos. |
| URS-02 | A lavagem alcalina deve manter contato válido de pelo menos 10 min, com temperatura de retorno ≥ 70 °C, condutividade entre 60 e 90 mS/cm e vazão ≥ 160 L/min. | Alta | Tempo, temperatura, concentração e ação mecânica definem a eficácia da limpeza. |
| URS-03 | A lavagem ácida deve manter contato válido de pelo menos 5 min, com temperatura de retorno ≥ 55 °C, condutividade entre 45 e 72 mS/cm e vazão ≥ 160 L/min. | Alta | Remoção de resíduo mineral e neutralização do álcali. |
| URS-04 | O enxágue final só pode terminar com condutividade ≤ 5,0 µS/cm mantida por 60 s contínuos. | Alta | Evita resíduo de agente de limpeza no equipamento. |
| URS-05 | A vazão de envio nas lavagens e nos enxágues deve ser ≥ 160 L/min, equivalente a 1,5 m/s em tubo sanitário de 2 polegadas. Abaixo disso por 30 s, o ciclo deve ser retido. | Alta | Escoamento turbulento na tubulação. |
| URS-06 | A contagem do tempo de contato deve parar quando qualquer critério sair do limite e recomeçar do zero após uma retenção do ciclo. | Alta | Tempo contado fora do critério aprovaria uma limpeza insuficiente. |
| URS-07 | O equipamento só pode receber o status LIMPO quando todos os critérios do ciclo forem atendidos. Em qualquer outro caso o resultado é REPROVADO e o status é SUJO. | Alta | Uso indevido de equipamento sujo gera contaminação cruzada. |
| URS-08 | O início do ciclo deve exigir identificação do equipamento, lote anterior, painel de manobra conectado e ausência de condição impeditiva. | Alta | Rastreabilidade e alinhamento correto do circuito. |
| URS-16 | Enchimento, dosagem, aquecimento, enxágue final e drenagem devem ter tempo máximo com alarme e retenção. | Média | Evita ciclo preso sem aviso ao operador. |

### Segurança

| ID | Requisito | Criticidade | Justificativa |
|---|---|---|---|
| URS-09 | A parada de emergência deve desligar todas as saídas em até 1 s, reprovar o ciclo e exigir rearme por supervisor, sem partida automática. | Alta | Segurança de pessoas e estado conhecido do equipamento. |
| URS-10 | A bomba P-101 não pode operar com nível abaixo de 30 L nem com o caminho de retorno e o de dreno fechados. | Média | Proteção da bomba e do circuito. |
| URS-11 | O aquecimento deve ser cortado com temperatura de envio acima de 85 °C ou vazão abaixo de 100 L/min. | Alta | Risco de queimadura e dano ao equipamento. |
| URS-12 | Soda e ácido nunca podem ser dosados ao mesmo tempo, e a dosagem só pode ocorrer em recirculação com vazão. | Alta | Reação exotérmica e perda do controle de concentração. |
| URS-13 | A entrada de água deve ser fechada com nível acima de 450 L, com retenção do ciclo. | Média | Transbordo de solução química. |
| URS-14 | Falha de sinal de qualquer instrumento deve ser detectada em até 3 s e reter o ciclo. | Alta | Decisão automática baseada em medição inválida. |
| URS-15 | Válvula que não confirme a posição comandada em até 6 s deve reter o ciclo. | Alta | Rota errada de solução química. |

### Dados

| ID | Requisito | Criticidade | Justificativa |
|---|---|---|---|
| URS-17 | Após queda do controlador, o skid deve voltar com as saídas desligadas, reprovar o ciclo interrompido e não retomar sozinho. | Alta | Continuidade sem dados não comprova limpeza. |
| URS-22 | A trilha de auditoria deve registrar quem, o quê, quando, valor anterior, valor novo e motivo. Não pode ser editada pelo sistema, e qualquer alteração do arquivo deve ser detectável. | Alta | Integridade de dados (ALCOA+). |
| URS-23 | Cada ciclo deve gerar relatório eletrônico com identificação, receita, critérios, alarmes, resultado e operador, com detecção de alteração posterior. | Alta | Evidência primária da limpeza. |
| URS-24 | As variáveis do processo devem ser registradas a cada 5 s de processo, com data e hora em UTC. | Alta | Permite reconstruir o ciclo. |
| URS-25 | Os registros devem poder ser copiados e restaurados sem perda e com a integridade verificável. | Média | Disponibilidade durante a retenção. |

### Operação

| ID | Requisito | Criticidade | Justificativa |
|---|---|---|---|
| URS-18 | Alarmes devem exigir reconhecimento. A retomada só pode ser aceita com todos reconhecidos e sem causa presente. Toda condição de alarme deve ser anunciada, também com o ciclo retido. | Alta | Evita continuar com a falha ativa. |
| URS-27 | A tela deve mostrar em português o estado, a fase, as variáveis e os alarmes ativos, coerentes com o controlador. | Média | Decisão correta do operador. |

### Acesso

| ID | Requisito | Criticidade | Justificativa |
|---|---|---|---|
| URS-19 | O acesso a comandos deve exigir usuário individual e senha, com permissões por perfil: operador, supervisor, qualidade e administrador. | Alta | Atribuição da ação e segregação de funções. |
| URS-20 | O usuário deve ser bloqueado após 3 senhas incorretas seguidas, e a sessão deve expirar após 10 min sem uso. | Média | Impede uso indevido de credenciais. |
| URS-21 | Parâmetro de receita só pode ser alterado por supervisor, dentro da faixa aprovada e coerente com os demais, com motivo e assinatura por senha, nunca durante um ciclo. Cada alteração gera nova versão. | Alta | Parâmetro crítico de processo. |
| URS-26 | Em operação, o programa não pode ser alterado pela rede, e as funções de ensaio devem ficar desligadas. | Alta | Mudança fora do controle de mudanças invalida a qualificação. |

### Instalação

| ID | Requisito | Criticidade | Justificativa |
|---|---|---|---|
| URS-28 | A instalação deve corresponder à documentação: versões, arquivos, configuração, entradas e saídas. | Alta | Base para os ensaios de operação. |

## 3. Premissa da vazão

Tubo sanitário de 2 polegadas com diâmetro interno de 47,5 mm tem área de 1,772 × 10⁻³ m². A 1,5 m/s, a vazão é 159,5 L/min, arredondada para 160 L/min.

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
