# FS-001 Especificação Funcional

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| FS-001 | 1.1 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Arquitetura

O fluxo tem três abas. O laço de controle roda em passos de 0,5 s de processo, nesta ordem: sequenciador, intertravamentos, planta e volta. Os intertravamentos ficam em nó separado e são a última camada antes das saídas, então um erro do sequenciador não libera uma saída insegura.

| Aba | Conteúdo |
|---|---|
| 1. Controle | Relógio de processo, sequenciador e intertravamentos |
| 2. Acesso, registros e IHM | Rotas HTTP, permissões, comandos e tela |
| 3. Planta simulada | Modelo do skid, instrumentos e injeção de falhas |

![Tela da IHM durante o contato alcalino](imagens/ihm_contato.png)

## 2. Funções

| ID | Função | Descrição | Atende |
|---|---|---|---|
| FS-01 | Sequenciador | Seis fases em ordem fixa. Lavagens têm os passos encher, dosar, aquecer, contato e drenar. Enxágues têm os passos enxaguar e drenar. | URS-01 |
| FS-02 | Tempo de contato | A cada 0,5 s de processo, soma tempo somente se TT-102, CT-101 e FT-101 estiverem dentro dos limites. Registra os extremos do período válido. Temperatura controlada em TT-101 por ação proporcional e integral. | URS-02, URS-03, URS-06 |
| FS-03 | Enxágue final | Encerra quando CT-102 fica no limite por 60 s contínuos. Uma leitura acima do limite zera a contagem. | URS-04 |
| FS-04 | Supervisão de vazão | AL-03 após 30 s de circulação com FT-101 abaixo de 160 L/min. | URS-05 |
| FS-05 | Avaliação do ciclo | CONFORME exige os três critérios registrados: lavagem alcalina, lavagem ácida e condutividade final. Aborto, emergência e queda geram REPROVADO. | URS-07 |
| FS-06 | Condições de partida | Aceita início nos estados PRONTO ou CONCLUIDO, com equipamento e lote preenchidos e sem AL-01, AL-02, AL-05, AL-09 ou AL-10 presentes. | URS-08 |
| FS-07 | Parada de emergência | Contato lido a cada passo. IT-01 zera todas as saídas, o ciclo é encerrado e o estado passa a EMERGENCIA. Rearme leva ao esgotamento do tanque e depois a PRONTO. | URS-09 |
| FS-08 | Proteção da bomba | IT-02 (nível < 30 L ou LT-101 em falha) e IT-03 (V-104 e V-105 fechadas) desligam P-101. AL-04 retém o ciclo. | URS-10 |
| FS-09 | Proteção do aquecimento | IT-04 (TT-101 > 85 °C ou em falha) e IT-05 (FT-101 < 100 L/min, em falha ou P-101 desligada) fecham XV-101 e TV-101. AL-05 retém o ciclo. | URS-11 |
| FS-10 | Proteção da dosagem | IT-06 desliga P-102 e P-103 se as duas forem pedidas. IT-07 só libera dosagem com P-101 ligada, V-104 aberta e FT-101 ≥ 100 L/min. | URS-12 |
| FS-11 | Nível alto | IT-08 fecha V-101 com LT-101 > 450 L ou em falha. AL-09 retém o ciclo. | URS-13 |
| FS-12 | Diagnóstico de sinal | Sinais de 4 a 20 mA. Falha declarada com menos de 3,6 mA ou mais de 21 mA por 2 s (NAMUR NE 43). AL-02 retém o ciclo e nomeia os instrumentos. Um sinal fora da faixa elétrica não conta tempo de contato ou de enxágue nem gera alarme de processo. | URS-14 |
| FS-13 | Posição das válvulas | Compara comando e posição de V-101, V-104, V-105 e V-106. Discordância por mais de 5 s gera AL-11. | URS-15 |
| FS-14 | Tempos máximos | Enchimento 5 min (AL-08), dosagem 15 min (AL-12), aquecimento 25 min (AL-06), enxágue final 30 min (AL-07), drenagem 15 min (AL-13). | URS-16 |
| FS-15 | Recuperação de queda | O ciclo ativo fica gravado em arquivo. Na partida, se existir, é encerrado como REPROVADO, com AL-14 e estado INTERROMPIDO. | URS-17 |
| FS-16 | Alarmes | Estados presente, reconhecido e normalizado. Condições medidas são anunciadas também com o ciclo retido. Retomar é recusado com alarme sem reconhecimento ou causa presente, inclusive nível baixo nas lavagens. A retomada zera os tempos, e no enxágue o tanque enche antes de religar a bomba. | URS-18, URS-06 |
| FS-17 | Controle de acesso | Senha guardada com scrypt e sal individual. Sessão por token. Matriz de permissões verificada no servidor, com registro de cada negativa. | URS-19 |
| FS-18 | Bloqueio e expiração | Bloqueio na terceira falha seguida, desbloqueio pelo administrador. Expiração configurável, padrão 10 min. | URS-20 |
| FS-19 | Receita | Faixa por parâmetro, mínima ao menos 2 °C abaixo do setpoint, motivo com 5 caracteres ou mais, senha no ato e versão incremental. Recusada com ciclo ativo. | URS-21 |
| FS-20 | Trilha de auditoria | Arquivo somente de acréscimo. Cada registro contém o SHA-256 do anterior, e um arquivo âncora guarda o último. Não há rota de escrita. | URS-22 |
| FS-21 | Relatório do ciclo | Arquivo JSON por ciclo. O SHA-256 do relatório fica na trilha, e o da tendência fica no relatório. A leitura confere os dois. | URS-23, URS-25 |
| FS-22 | Tendência | Arquivo CSV por ciclo, uma linha a cada 5 s de processo, com hora UTC, fase, passo e sete variáveis. | URS-24 |
| FS-23 | Modo de operação | Editor e API administrativa do Node-RED desligados, servidor restrito à máquina local. A rota de ensaio só existe com CIP_ENSAIO=1. | URS-26 |
| FS-24 | IHM | Tela única em português, atualizada a cada 0,5 s, com sinótico, fases, faixa de alarmes e comandos após login. | URS-27 |
| FS-25 | Itens de configuração | Node.js 22, Node-RED 5.0.12, flows.json gerado a partir de src/, settings.js e lib/registro.js, identificados por SHA-256. | URS-28 |

## 3. Sequência e receita

| Fase | Passos | Condição de fim |
|---|---|---|
| Pré-enxágue | Enxaguar, drenar | 3 min com vazão válida |
| Lavagem alcalina | Encher (300 L), dosar (75 mS/cm), aquecer, contato, drenar | 10 min de contato válido |
| Enxágue intermediário | Enxaguar, drenar | 5 min com vazão válida |
| Lavagem ácida | Encher (300 L), dosar (58 mS/cm), aquecer, contato, drenar | 5 min de contato válido |
| Enxágue final | Enxaguar, drenar | Condutividade ≤ 5,0 µS/cm por 60 s |
| Drenagem final | Drenar | Nível ≤ 5 L e pelo menos 60 s |

| Parâmetro da receita | Padrão | Faixa |
|---|---|---|
| Vazão de envio | 180 L/min | 165 a 220 |
| Tempo de pré-enxágue | 3 min | 2 a 15 |
| Setpoint da lavagem alcalina | 75 °C | 72 a 80 |
| Mínima da lavagem alcalina | 70 °C | 70 a 78 |
| Contato alcalino | 10 min | 10 a 30 |
| Tempo de enxágue intermediário | 5 min | 3 a 15 |
| Setpoint da lavagem ácida | 60 °C | 57 a 65 |
| Mínima da lavagem ácida | 55 °C | 55 a 63 |
| Contato ácido | 5 min | 5 a 20 |
| Condutividade final máxima | 5,0 µS/cm | 1,5 a 5,0 |

## 4. Entradas e saídas

| Tag | Descrição | Tipo | Faixa ou estado seguro |
|---|---|---|---|
| FT-101 | Vazão de envio | Entrada 4-20 mA | 0 a 300 L/min |
| TT-101 | Temperatura de envio | Entrada 4-20 mA | 0 a 120 °C |
| TT-102 | Temperatura de retorno | Entrada 4-20 mA | 0 a 120 °C |
| CT-101 | Condutividade de concentração | Entrada 4-20 mA | 0 a 200 mS/cm |
| CT-102 | Condutividade de enxágue | Entrada 4-20 mA | 0 a 100 µS/cm |
| LT-101 | Nível do tanque T-101 | Entrada 4-20 mA | 0 a 500 L |
| PT-101 | Pressão de envio | Entrada 4-20 mA | 0 a 6 bar |
| ZS-101 | Painel de manobra conectado | Entrada digital | 1 = conectado |
| HS-101 | Parada de emergência | Entrada digital | 1 = acionada |
| V-101 | Entrada de água purificada | Saída digital | Falha fecha |
| V-104 | Retorno ao tanque | Saída digital | Falha fecha |
| V-105 | Retorno ao dreno | Saída digital | Falha fecha |
| V-106 | Dreno do tanque | Saída digital | Falha fecha |
| P-101 | Bomba de envio | Saída digital | Desligada sem comando |
| P-102 | Dosagem de NaOH | Saída digital | Desligada sem comando |
| P-103 | Dosagem de HNO3 | Saída digital | Desligada sem comando |
| XV-101 | Bloqueio de vapor | Saída digital | Falha fecha |
| TV-101 | Controle de vapor | Saída 0 a 100 % | Falha fecha |

## 5. Alarmes

| ID | Alarme | Efeito no ciclo |
|---|---|---|
| AL-01 | Parada de emergência acionada | Encerra o ciclo |
| AL-02 | Falha de sinal | Retém |
| AL-03 | Vazão baixa por 30 s | Retém |
| AL-04 | Nível baixo | Retém |
| AL-05 | Temperatura de envio alta | Retém |
| AL-06 | Tempo máximo de aquecimento ou contato | Retém |
| AL-07 | Condutividade final não atingida | Retém |
| AL-08 | Tempo máximo de enchimento | Retém |
| AL-09 | Nível alto | Retém |
| AL-10 | Painel de manobra desconectado | Retém |
| AL-11 | Válvula sem confirmação | Retém |
| AL-12 | Tempo máximo de dosagem | Retém |
| AL-13 | Tempo máximo de drenagem | Retém |
| AL-14 | Ciclo interrompido por queda | Reprova o ciclo |

## 6. Intertravamentos

| ID | Condição | Saídas cortadas |
|---|---|---|
| IT-01 | Emergência acionada | Todas |
| IT-02 | LT-101 < 30 L ou em falha | P-101 |
| IT-03 | V-104 e V-105 fechadas | P-101 |
| IT-04 | TT-101 > 85 °C ou em falha | XV-101, TV-101 |
| IT-05 | FT-101 < 100 L/min, em falha ou P-101 desligada | XV-101, TV-101 |
| IT-06 | P-102 e P-103 pedidas juntas | P-102, P-103 |
| IT-07 | P-101 desligada, V-104 fechada ou FT-101 < 100 L/min | P-102, P-103 |
| IT-08 | LT-101 > 450 L ou em falha | V-101 |

## 7. Estados do skid

| Estado | Significado | Saída do estado |
|---|---|---|
| PRONTO | Aguarda início | Iniciar |
| EM_CICLO | Sequência em execução | Fim, alarme, aborto ou emergência |
| RETIDO | Saídas desligadas, ciclo preservado | Retomar ou abortar |
| CONCLUIDO | Ciclo terminado | Novo início |
| ABORTADO, EMERGENCIA, INTERROMPIDO | Ciclo encerrado como REPROVADO | Rearme por supervisor |
| ESGOTANDO | Drena o tanque após o rearme | Automática para PRONTO |

## 8. Permissões

| Função | Operador | Supervisor | Qualidade | Administrador |
|---|---|---|---|---|
| Iniciar, retomar, abortar, reconhecer | Sim | Sim | Não | Não |
| Rearmar e alterar receita | Não | Sim | Não | Não |
| Ler trilha de auditoria | Não | Sim | Sim | Sim |
| Ler relatórios | Sim | Sim | Sim | Sim |
| Desbloquear usuário | Não | Não | Não | Sim |

## 9. Limitações do projeto

- A âncora da trilha fica no mesmo disco do arquivo. Quem tiver acesso de escrita aos dois e conhecer o formato consegue refazer a cadeia. Em uso real, a âncora iria para outro servidor.
- A condutividade usa coeficientes lineares aproximados, compensados a 25 °C.
- A assinatura da receita confirma a senha no ato, mas o sistema não foi avaliado contra todos os itens da 21 CFR Parte 11.

## Histórico

| Versão | Mudança |
|---|---|
| 1.0 | Primeira versão |
| 1.1 | CC-001: sinal inválido (FS-12) e alarmes com o ciclo retido (FS-16) |

## Aprovação

| Função | Nome | Assinatura | Data |
|---|---|---|---|
| Elaboração |  |  |  |
| Revisão técnica |  |  |  |
| Garantia da qualidade |  |  |  |
