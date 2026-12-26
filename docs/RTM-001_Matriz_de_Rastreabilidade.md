# RTM-001 Matriz de Rastreabilidade

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| RTM-001 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Cobertura

28 de 28 requisitos atendidos na versão 1.0.1. Todo requisito tem função e ensaio. A matriz é gerada a partir dos dados dos documentos e das evidências, e a geração para se um requisito ficar sem função ou sem ensaio.

A coluna Execução 01 indica falha nos requisitos afetados por um desvio. O DEV-004 foi erro do método de ensaio, e não do software. Os nove passos reprovados estão todos cobertos por um desvio.

## 2. Matriz

| Requisito | Descrição | Criticidade | Função | Risco | Ensaios | Execução 01 (1.0.0) | Desvio | Situação na 1.0.1 |
|---|---|---|---|---|---|---|---|---|
| URS-01 | O skid deve executar automaticamente, nesta ordem: pré-enxágue, lavagem alcalina, enxágue intermediário, lavagem ácida, enxágue final e drenagem final. | Alta | FS-01 | nenhum | OQ-01, OQ-23 | Com falha | DEV-001 | Atendido |
| URS-02 | A lavagem alcalina deve manter contato válido de pelo menos 10 min, com temperatura de retorno ≥ 70 °C, condutividade entre 60 e 90 mS/cm e vazão ≥ 160 L/min. | Alta | FS-02 | R-01, R-06 | OQ-01, OQ-03 | Aprovado | nenhum | Atendido |
| URS-03 | A lavagem ácida deve manter contato válido de pelo menos 5 min, com temperatura de retorno ≥ 55 °C, condutividade entre 45 e 72 mS/cm e vazão ≥ 160 L/min. | Alta | FS-02 | R-02, R-06 | OQ-01, OQ-03 | Aprovado | nenhum | Atendido |
| URS-04 | O enxágue final só pode terminar com condutividade ≤ 5,0 µS/cm mantida por 60 s contínuos. | Alta | FS-03 | R-03 | OQ-01, OQ-04 | Aprovado | nenhum | Atendido |
| URS-05 | A vazão de envio nas lavagens e nos enxágues deve ser ≥ 160 L/min, equivalente a 1,5 m/s em tubo sanitário de 2 polegadas. Abaixo disso por 30 s, o ciclo deve ser retido. | Alta | FS-04 | R-08 | OQ-01, OQ-07 | Aprovado | nenhum | Atendido |
| URS-06 | A contagem do tempo de contato deve parar quando qualquer critério sair do limite e recomeçar do zero após uma retenção do ciclo. | Alta | FS-02, FS-16 | R-01, R-02 | OQ-03 | Aprovado | nenhum | Atendido |
| URS-07 | O equipamento só pode receber o status LIMPO quando todos os critérios do ciclo forem atendidos. Em qualquer outro caso o resultado é REPROVADO e o status é SUJO. | Alta | FS-05 | R-04 | OQ-01, OQ-04, OQ-05, OQ-13, OQ-23 | Aprovado | nenhum | Atendido |
| URS-08 | O início do ciclo deve exigir identificação do equipamento, lote anterior, painel de manobra conectado e ausência de condição impeditiva. | Alta | FS-06 | R-14 | OQ-02 | Aprovado | nenhum | Atendido |
| URS-09 | A parada de emergência deve desligar todas as saídas em até 1 s, reprovar o ciclo e exigir rearme por supervisor, sem partida automática. | Alta | FS-07 | R-12 | OQ-05 | Aprovado | nenhum | Atendido |
| URS-10 | A bomba P-101 não pode operar com nível abaixo de 30 L nem com o caminho de retorno e o de dreno fechados. | Média | FS-08 | R-11 | OQ-06 | Aprovado | nenhum | Atendido |
| URS-11 | O aquecimento deve ser cortado com temperatura de envio acima de 85 °C ou vazão abaixo de 100 L/min. | Alta | FS-09 | R-09 | OQ-07 | Aprovado | nenhum | Atendido |
| URS-12 | Soda e ácido nunca podem ser dosados ao mesmo tempo, e a dosagem só pode ocorrer em recirculação com vazão. | Alta | FS-10 | R-10 | OQ-08 | Aprovado | nenhum | Atendido |
| URS-13 | A entrada de água deve ser fechada com nível acima de 450 L, com retenção do ciclo. | Média | FS-11 | R-11 | OQ-09 | Aprovado | nenhum | Atendido |
| URS-14 | Falha de sinal de qualquer instrumento deve ser detectada em até 3 s e reter o ciclo. | Alta | FS-12 | R-05 | OQ-10 | Com falha | DEV-002, DEV-004 | Atendido |
| URS-15 | Válvula que não confirme a posição comandada em até 6 s deve reter o ciclo. | Alta | FS-13 | R-07 | OQ-11 | Com falha | DEV-004 | Atendido |
| URS-16 | Enchimento, dosagem, aquecimento, enxágue final e drenagem devem ter tempo máximo com alarme e retenção. | Média | FS-14 | nenhum | OQ-04, OQ-12 | Aprovado | nenhum | Atendido |
| URS-17 | Após queda do controlador, o skid deve voltar com as saídas desligadas, reprovar o ciclo interrompido e não retomar sozinho. | Alta | FS-15 | R-12 | OQ-13 | Aprovado | nenhum | Atendido |
| URS-18 | Alarmes devem exigir reconhecimento. A retomada só pode ser aceita com todos reconhecidos e sem causa presente. Toda condição de alarme deve ser anunciada, também com o ciclo retido. | Alta | FS-16 | R-13 | OQ-14 | Com falha | DEV-003 | Atendido |
| URS-19 | O acesso a comandos deve exigir usuário individual e senha, com permissões por perfil: operador, supervisor, qualidade e administrador. | Alta | FS-17 | R-15, R-20 | IQ-09, OQ-15 | Aprovado | nenhum | Atendido |
| URS-20 | O usuário deve ser bloqueado após 3 senhas incorretas seguidas, e a sessão deve expirar após 10 min sem uso. | Média | FS-18 | R-20 | IQ-06, OQ-16 | Aprovado | nenhum | Atendido |
| URS-21 | Parâmetro de receita só pode ser alterado por supervisor, dentro da faixa aprovada e coerente com os demais, com motivo e assinatura por senha, nunca durante um ciclo. Cada alteração gera nova versão. | Alta | FS-19 | R-15 | OQ-17 | Aprovado | nenhum | Atendido |
| URS-22 | A trilha de auditoria deve registrar quem, o quê, quando, valor anterior, valor novo e motivo. Não pode ser editada pelo sistema, e qualquer alteração do arquivo deve ser detectável. | Alta | FS-20 | R-16 | OQ-17, OQ-18 | Com falha | DEV-001 | Atendido |
| URS-23 | Cada ciclo deve gerar relatório eletrônico com identificação, receita, critérios, alarmes, resultado e operador, com detecção de alteração posterior. | Alta | FS-21 | R-16 | OQ-19 | Aprovado | nenhum | Atendido |
| URS-24 | As variáveis do processo devem ser registradas a cada 5 s de processo, com data e hora em UTC. | Alta | FS-22 | nenhum | IQ-10, OQ-01 | Aprovado | nenhum | Atendido |
| URS-25 | Os registros devem poder ser copiados e restaurados sem perda e com a integridade verificável. | Média | FS-21 | R-17 | OQ-20 | Aprovado | nenhum | Atendido |
| URS-26 | Em operação, o programa não pode ser alterado pela rede, e as funções de ensaio devem ficar desligadas. | Alta | FS-23 | R-18 | IQ-04, IQ-06, OQ-21 | Aprovado | nenhum | Atendido |
| URS-27 | A tela deve mostrar em português o estado, a fase, as variáveis e os alarmes ativos, coerentes com o controlador. | Média | FS-24 | R-19 | OQ-22 | Aprovado | nenhum | Atendido |
| URS-28 | A instalação deve corresponder à documentação: versões, arquivos, configuração, entradas e saídas. | Alta | FS-25 | nenhum | IQ-01, IQ-02, IQ-03, IQ-04, IQ-05, IQ-07, IQ-08, IQ-09, IQ-10, IQ-11 | Aprovado | nenhum | Atendido |

## 3. Risco e ensaio

| Risco | Modo de falha | RPN inicial | Ensaios | Resultado na 1.0.1 | RPN residual |
|---|---|---|---|---|---|
| R-01 | Tempo contado com temperatura abaixo do limite | 60 | OQ-01, OQ-03 | Aprovado | 10 |
| R-02 | Concentração fora da faixa sem parar a contagem | 48 | OQ-01, OQ-03 | Aprovado | 8 |
| R-03 | Encerramento com condutividade alta | 60 | OQ-01, OQ-04 | Aprovado | 10 |
| R-04 | Status LIMPO após ciclo incompleto | 40 | OQ-01, OQ-04, OQ-05, OQ-13 | Aprovado | 10 |
| R-05 | Sinal perdido interpretado como valor válido | 60 | OQ-10 | Aprovado | 15 |
| R-06 | Desvio de calibração dentro da faixa | 60 | Fora do escopo simulado | Não ensaiado | 30 |
| R-07 | Válvula travada ou sem ar | 40 | OQ-11 | Aprovado | 10 |
| R-08 | Vazão baixa durante a lavagem | 36 | OQ-07 | Aprovado | 12 |
| R-09 | Superaquecimento | 30 | OQ-07 | Aprovado | 10 |
| R-10 | Soda e ácido ao mesmo tempo | 40 | OQ-08 | Aprovado | 5 |
| R-11 | Transbordo ou operação a seco | 24 | OQ-06, OQ-09 | Aprovado | 4 |
| R-12 | Partida automática após emergência ou queda | 40 | OQ-05, OQ-13 | Aprovado | 5 |
| R-13 | Retomada com a causa do alarme ativa | 36 | OQ-14 | Aprovado | 4 |
| R-14 | Equipamento ou lote sem identificação, painel desconectado | 36 | OQ-02 | Aprovado | 4 |
| R-15 | Parâmetro crítico alterado sem autorização ou incoerente | 60 | OQ-15, OQ-17 | Aprovado | 10 |
| R-16 | Registro alterado ou apagado sem detecção | 50 | OQ-18, OQ-19 | Aprovado | 20 |
| R-17 | Perda de registros | 24 | OQ-20 | Aprovado | 8 |
| R-18 | Lógica alterada sem controle de mudança | 60 | IQ-04, OQ-21 | Aprovado | 5 |
| R-19 | Tela mostra valor diferente do controlador | 18 | OQ-22 | Aprovado | 3 |
| R-20 | Sessão aberta usada por outra pessoa | 36 | OQ-16 | Aprovado | 8 |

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
