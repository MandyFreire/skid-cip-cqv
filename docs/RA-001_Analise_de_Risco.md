# RA-001 Análise de Risco (ICH Q9, FMEA)

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| RA-001 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Pergunta de risco

O que pode falhar no skid CIP e levar à liberação de um equipamento sujo, a um acidente ou a um registro não confiável?

## 2. Método

O processo segue a ICH Q9(R1): identificação, análise, avaliação, controle e revisão. A ferramenta é a FMEA, com notas de 1 a 5.

| Nota | Severidade | Ocorrência | Detecção |
|---|---|---|---|
| 1 | Sem efeito | Muito improvável | Detectada e tratada na hora |
| 2 | Atraso, sem efeito no produto | Rara | Detectada antes do fim do ciclo |
| 3 | Retrabalho | Ocasional | Detectada na revisão do relatório |
| 4 | Efeito possível no produto ou no equipamento | Frequente | Difícil de detectar |
| 5 | Risco ao paciente ou ao operador, ou perda de integridade de dados | Muito frequente | Sem detecção |

**Regra de decisão.** Exige controle técnico e ensaio todo risco com severidade 5 ou RPN ≥ 30. Severidade 5 basta sozinha, porque o RPN pode esconder um dano grave e raro. A meta residual é RPN ≤ 20.

**Subjetividade.** As notas não vêm de histórico de falhas nem de avaliação em equipe. A ICH Q9(R1) pede atenção a isso. Em uso real, a avaliação seria feita por equipe multidisciplinar e com dados.

## 3. Avaliação inicial e controles

| ID | Função | Modo de falha | Efeito | Causa | S | O | D | RPN | Nível | Controle | Verificação |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R-01 | Contato alcalino | Tempo contado com temperatura abaixo do limite | Limpeza insuficiente, contaminação cruzada | Lógica conta tempo corrido | 5 | 3 | 4 | 60 | Alto | Contagem condicionada aos três critérios (FS-02) | OQ-01, OQ-03 |
| R-02 | Contato ácido | Concentração fora da faixa sem parar a contagem | Resíduo mineral, corrosão | Dosagem insuficiente ou excessiva | 4 | 3 | 4 | 48 | Alto | Janela de condutividade e contagem condicionada (FS-02) | OQ-01, OQ-03 |
| R-03 | Enxágue final | Encerramento com condutividade alta | Resíduo de agente de limpeza no produto | Critério só por tempo, ou pico não visto | 5 | 3 | 4 | 60 | Alto | 60 s contínuos no limite e tempo máximo (FS-03, FS-14) | OQ-01, OQ-04 |
| R-04 | Liberação | Status LIMPO após ciclo incompleto | Uso de equipamento sujo | Falha na avaliação dos critérios | 5 | 2 | 4 | 40 | Alto | Status calculado de três critérios obrigatórios (FS-05) | OQ-01, OQ-04, OQ-05, OQ-13 |
| R-05 | Instrumentação | Sinal perdido interpretado como valor válido | Decisão errada do sequenciador | Cabo rompido, curto, transmissor com defeito | 5 | 3 | 4 | 60 | Alto | Diagnóstico NE 43 em todos os sinais (FS-12) | OQ-10 |
| R-06 | Instrumentação | Desvio de calibração dentro da faixa | Contato com temperatura real abaixo do limite | Deriva do transmissor | 5 | 3 | 4 | 60 | Alto | Calibração periódica e comparação entre TT-101 e TT-102 por procedimento | Fora do escopo simulado |
| R-07 | Válvulas | Válvula travada ou sem ar | Solução química na rota errada | Falha mecânica | 5 | 2 | 4 | 40 | Alto | Confirmação de posição (FS-13) | OQ-11 |
| R-08 | Vazão | Vazão baixa durante a lavagem | Ação mecânica insuficiente | Filtro obstruído, desgaste da bomba | 4 | 3 | 3 | 36 | Alto | AL-03 e contagem condicionada (FS-04) | OQ-07 |
| R-09 | Aquecimento | Superaquecimento | Queimadura, dano ao equipamento | Válvula de vapor travada aberta | 5 | 2 | 3 | 30 | Alto | Válvula de bloqueio independente (FS-09) | OQ-07 |
| R-10 | Dosagem | Soda e ácido ao mesmo tempo | Reação exotérmica, risco ao operador | Erro de lógica | 5 | 2 | 4 | 40 | Alto | Intertravamento independente do sequenciador (FS-10) | OQ-08 |
| R-11 | Tanque | Transbordo ou operação a seco | Vazamento químico, dano à bomba | Falha de nível ou de válvula | 4 | 2 | 3 | 24 | Médio | IT-02, IT-03 e IT-08 (FS-08, FS-11) | OQ-06, OQ-09 |
| R-12 | Emergência | Partida automática após emergência ou queda | Acidente, limpeza sem evidência | Estado não tratado na partida | 5 | 2 | 4 | 40 | Alto | Estados EMERGENCIA e INTERROMPIDO com rearme (FS-07, FS-15) | OQ-05, OQ-13 |
| R-13 | Operação | Retomada com a causa do alarme ativa | Ciclo aprovado com falha | Reconhecimento sem correção | 4 | 3 | 3 | 36 | Alto | Retomada bloqueada por causa presente (FS-16) | OQ-14 |
| R-14 | Partida | Equipamento ou lote sem identificação, painel desconectado | Perda de rastreabilidade, circuito errado | Erro do operador | 4 | 3 | 3 | 36 | Alto | Condições de partida (FS-06) | OQ-02 |
| R-15 | Receita | Parâmetro crítico alterado sem autorização ou incoerente | Todos os ciclos seguintes comprometidos | Acesso indevido ou erro de digitação | 5 | 3 | 4 | 60 | Alto | Perfil, faixa, coerência, motivo e assinatura (FS-17, FS-19) | OQ-15, OQ-17 |
| R-16 | Dados | Registro alterado ou apagado sem detecção | Decisão de liberação sem base confiável | Acesso direto ao arquivo | 5 | 2 | 5 | 50 | Alto | Encadeamento SHA-256 e âncora (FS-20, FS-21) | OQ-18, OQ-19 |
| R-17 | Dados | Perda de registros | Falta de evidência durante a retenção | Falha de disco | 4 | 2 | 3 | 24 | Médio | Cópia e restauração verificadas (FS-21) | OQ-20 |
| R-18 | Software | Lógica alterada sem controle de mudança | Perda do estado qualificado | Editor aberto na rede | 5 | 3 | 4 | 60 | Alto | Editor desligado, itens com SHA-256 (FS-23, FS-25) | IQ-04, OQ-21 |
| R-19 | IHM | Tela mostra valor diferente do controlador | Decisão errada do operador | Erro de leitura ou atualização | 3 | 2 | 3 | 18 | Médio | Leitura direta da API e aviso de perda de comunicação (FS-24) | OQ-22 |
| R-20 | Acesso | Sessão aberta usada por outra pessoa | Ação atribuída à pessoa errada | Terminal sem vigilância | 4 | 3 | 3 | 36 | Alto | Expiração e bloqueio (FS-18) | OQ-16 |

## 4. Risco residual

O controle reduz a ocorrência ou melhora a detecção. A severidade não muda. A nota residual só vale com o ensaio aprovado, o que é confirmado em RTM-001 e RV-001.

| ID | S | O | D | RPN residual | Decisão |
|---|---|---|---|---|---|
| R-01 | 5 | 1 | 2 | 10 | Aceito |
| R-02 | 4 | 1 | 2 | 8 | Aceito |
| R-03 | 5 | 1 | 2 | 10 | Aceito |
| R-04 | 5 | 1 | 2 | 10 | Aceito |
| R-05 | 5 | 3 | 1 | 15 | Aceito |
| R-06 | 5 | 2 | 3 | 30 | Aceito só para o simulador |
| R-07 | 5 | 2 | 1 | 10 | Aceito |
| R-08 | 4 | 3 | 1 | 12 | Aceito |
| R-09 | 5 | 2 | 1 | 10 | Aceito |
| R-10 | 5 | 1 | 1 | 5 | Aceito |
| R-11 | 4 | 1 | 1 | 4 | Aceito |
| R-12 | 5 | 1 | 1 | 5 | Aceito |
| R-13 | 4 | 1 | 1 | 4 | Aceito |
| R-14 | 4 | 1 | 1 | 4 | Aceito |
| R-15 | 5 | 1 | 2 | 10 | Aceito |
| R-16 | 5 | 2 | 2 | 20 | Aceito |
| R-17 | 4 | 2 | 1 | 8 | Aceito |
| R-18 | 5 | 1 | 1 | 5 | Aceito |
| R-19 | 3 | 1 | 1 | 3 | Aceito |
| R-20 | 4 | 2 | 1 | 8 | Aceito |

## 5. Risco que permanece

R-06, desvio de calibração dentro da faixa, não pode ser tratado por software sem um segundo instrumento. No simulador ele é aceito. Em um skid real, exige calibração periódica e critério de comparação entre TT-101 e TT-102 antes da liberação.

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
