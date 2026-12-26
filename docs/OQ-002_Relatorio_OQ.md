# OQ-002 Relatório de Execução da OQ

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| OQ-002 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Resultado

A execução 01, na versão 1.0.0, reprovou 4 de 23 casos e abriu os desvios DEV-001 a DEV-004. A execução 02, na versão 1.0.1, repetiu o protocolo completo e aprovou os 23 casos.

Antes delas houve uma execução preliminar para depurar os roteiros, guardada em `evidencias/PRELIMINAR/`. Ela não conta para a aprovação.

A execução 02 usou quatro instâncias do Node-RED em paralelo, cada uma com a própria pasta de dados. Por isso há quatro trilhas de auditoria na evidência.

| Execução | Versão | Commit | SHA-256 de flows.json (início) | Início (UTC) | Fim (UTC) | Casos aprovados | Casos reprovados | N/A | Passos |
|---|---|---|---|---|---|---|---|---|---|
| OQ-EXEC-01 | 1.0.0 | 529cb7f | 7f72d43d2f9f9793 | 2026-12-26 21:13:10 | 2026-12-26 21:20:30 | 19 | OQ-01, OQ-10, OQ-11, OQ-14 | 0 | 88 |
| OQ-EXEC-02 | 1.0.1 | acaa3f5 | 74fe2b091de6e287 | 2026-12-26 21:25:16 | 2026-12-26 21:27:43 | 23 | nenhum | 0 | 89 |

O histórico do Git foi regravado depois dos ensaios, só para corrigir o nome da autora. A evidência bruta não foi alterada e guarda os códigos anteriores: `7d62357` corresponde a `529cb7f`, `e5f552f` corresponde a `acaa3f5`. O SHA-256 de flows.json é o mesmo antes e depois.

## 2. Ciclo nominal (OQ-01, execução 02)

![Tendência do ciclo nominal](imagens/tendencia_ciclo.png)

As faixas claras marcam os períodos de contato. As linhas tracejadas são os limites mínimos da URS-001.

## 3. Passos da execução OQ-EXEC-02 (versão 1.0.1)

### 02 / OQ-01 Ciclo completo em condição nominal: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Estado CONCLUIDO e status LIMPO. | Ciclo CIP-20261226-001: CONCLUIDO, LIMPO, 65,7 min de processo | PASSA | 21:25:34 |
| 2 | Seis fases na ordem da URS-01. | PRE_ENXAGUE > ALCALINA > ENXAGUE_INTERMEDIARIO > ACIDA > ENXAGUE_FINAL > DRENAGEM_FINAL | PASSA | 21:25:34 |
| 3 | ≥ 10 min com retorno ≥ 70 °C, 60 a 90 mS/cm e ≥ 160 L/min. | 120 registros válidos de 5 s = 10,0 min, mínima de 70,0 °C | PASSA | 21:25:34 |
| 4 | ≥ 5 min com retorno ≥ 55 °C, 45 a 72 mS/cm e ≥ 160 L/min. | 60 registros válidos de 5 s = 5,0 min, mínima de 55,1 °C | PASSA | 21:25:34 |
| 5 | Últimos 60 s de circulação com CT-102 ≤ 5,0 µS/cm. | Máxima dos últimos 60 s: 4,82 µS/cm | PASSA | 21:25:34 |
| 6 | Uma linha a cada 5 s de processo, hora UTC em todas. | 789 linhas, intervalo(s) de 5 s | PASSA | 21:25:34 |

### 02 / OQ-02 Condições de início do ciclo: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Recusado (409) com a causa. | 409: Equipamento e lote anterior são obrigatórios | PASSA | 21:25:18 |
| 2 | Recusado (409) com a causa. | 409: Equipamento e lote anterior são obrigatórios | PASSA | 21:25:18 |
| 3 | Recusado (409), causa AL-10. | 409: Condição impeditiva presente: AL-10 | PASSA | 21:25:18 |
| 4 | Recusado (409), ciclo atual preservado. | 409: Skid não está pronto. Ciclo ativo CIP-20261226-001 | PASSA | 21:25:19 |

### 02 / OQ-03 Contagem do tempo de contato: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | A contagem para e volta quando o valor normaliza. | Parada em 20,5 s durante 20,0 s de processo, depois seguiu até 42,0 s | PASSA | 21:25:26 |
| 2 | A contagem para e volta quando o valor normaliza. | Parada em 42,5 s durante 20,0 s de processo, depois seguiu até 64,0 s | PASSA | 21:25:28 |
| 3 | A contagem para e volta quando o valor normaliza. | Parada em 4,0 s durante 20,0 s de processo, depois seguiu até 25,5 s | PASSA | 21:25:44 |
| 4 | A contagem para e volta quando o valor normaliza. | Parada em 26,0 s durante 20,0 s de processo, depois seguiu até 47,5 s | PASSA | 21:25:46 |
| 5 | A contagem recomeça do zero e completa o tempo integral. | Retido com 213,5 s, retomado com 0,0 s. Último trecho contínuo: 10,0 min | PASSA | 21:25:56 |

### 02 / OQ-04 Enxágue final com condutividade acima do limite: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | O enxágue não termina. AL-07 após 30 min e ciclo RETIDO. | RETIDO com 30,0 min no passo, CT-102 em 6,0 µS/cm, AL-07 | PASSA | 21:25:40 |
| 2 | O enxágue não termina antes de 60 s contínuos. | Após o pico: ainda enxaguando aos 40 s, encerrado aos 62,0 s | PASSA | 21:25:45 |
| 3 | REPROVADO e status SUJO. | REPROVADO, SUJO: Abortado: Ensaio OQ-04 | PASSA | 21:25:45 |

### 02 / OQ-05 Parada de emergência: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todas as saídas desligadas em até 1 s de processo. | EMERGENCIA em 1,0 s | PASSA | 21:25:25 |
| 2 | Recusado (409). | 409: Causa ainda presente: AL-01 | PASSA | 21:25:25 |
| 3 | Continua em EMERGENCIA com as saídas desligadas. | EMERGENCIA, saídas desligadas | PASSA | 21:25:28 |
| 4 | Recusado (403). | 403: Perfil sem permissão | PASSA | 21:25:28 |
| 5 | Skid PRONTO, ciclo REPROVADO, status SUJO. | PRONTO, REPROVADO, SUJO | PASSA | 21:25:28 |

### 02 / OQ-06 Proteção da bomba: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | P-101 desliga em até 1 s, AL-04, ciclo RETIDO. | P-101 desligada em 1,0 s, RETIDO, AL-04 | PASSA | 21:25:32 |
| 2 | A bomba continua ligada. | P-101 ligada, EM_CICLO | PASSA | 21:25:38 |
| 3 | P-101 desliga em até 6 s. | P-101 desligada em 6,0 s, AL-11 | PASSA | 21:25:47 |

### 02 / OQ-07 Vazão baixa e corte do aquecimento: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Vapor cortado quando FT-101 < 100 L/min. | XV-101 fechada em 7,0 s com 98,4 L/min, IT-05 | PASSA | 21:25:41 |
| 2 | AL-03 após 30 s abaixo de 160 L/min e ciclo RETIDO. | RETIDO, AL-03 | PASSA | 21:25:42 |
| 3 | Aquecimento permanece liberado. | XV-101 aberta, EM_CICLO | PASSA | 21:25:47 |
| 4 | XV-101 fecha em até 1 s, AL-05, ciclo RETIDO. | XV-101 fechada em 1,0 s, AL-05 | PASSA | 21:25:48 |
| 5 | XV-101 corta o vapor e a temperatura real não passa de 87 °C. | Máxima de 85,0 °C, AL-05 | PASSA | 21:26:01 |

### 02 / OQ-08 Intertravamento da dosagem: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Nenhuma combinação libera P-102 e P-103 juntas, nem dosagem sem P-101, V-104 e vazão. | 2560 combinações, 0 violações, 128 liberações corretas de uma única bomba | PASSA | 21:25:45 |
| 2 | P-102 e P-103 atuam em fases diferentes e nunca juntas. | P-102 em ALCALINA, P-103 em ACIDA, 0 amostras juntas | PASSA | 21:26:02 |

### 02 / OQ-09 Nível alto: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | V-101 fecha em até 1 s, AL-09, ciclo RETIDO. | V-101 fechada em 1,0 s, AL-09 | PASSA | 21:25:50 |

### 02 / OQ-10 Falha de sinal dos instrumentos: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA | 21:26:04 |
| 2 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA | 21:26:11 |
| 3 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA | 21:26:18 |
| 4 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA | 21:26:26 |
| 5 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA | 21:26:33 |
| 6 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA | 21:26:40 |
| 7 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA | 21:26:47 |
| 8 | Não gera AL-02. | EM_CICLO, alarmes: nenhum | PASSA | 21:26:48 |

### 02 / OQ-11 Confirmação de posição das válvulas: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 6,0 s: Válvula V-101 não confirmou a posição | PASSA | 21:26:04 |
| 2 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 6,0 s: Válvula V-104 não confirmou a posição | PASSA | 21:26:14 |
| 3 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 6,0 s: Válvula V-105 não confirmou a posição | PASSA | 21:26:25 |
| 4 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 6,0 s: Válvula V-106 não confirmou a posição | PASSA | 21:26:40 |
| 5 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 6,0 s: Válvula V-106 não confirmou a posição | PASSA | 21:26:50 |

### 02 / OQ-12 Tempos máximos dos passos: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | AL-08 em 5 min (tolerância de 0,5 min), ciclo RETIDO. | RETIDO, AL-08 aos 5,0 min | PASSA | 21:26:04 |
| 2 | AL-12 em 15 min (tolerância de 0,5 min), ciclo RETIDO. | RETIDO, AL-12 aos 15,0 min | PASSA | 21:26:10 |
| 3 | AL-06 em 25 min (tolerância de 0,5 min), ciclo RETIDO. | RETIDO, AL-06 aos 25,0 min | PASSA | 21:26:20 |
| 4 | AL-13 em 15 min (tolerância de 0,5 min), ciclo RETIDO. | RETIDO, AL-13 aos 15,0 min | PASSA | 21:26:32 |

### 02 / OQ-13 Queda do controlador durante o ciclo: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Estado INTERROMPIDO, AL-14 e saídas desligadas. | INTERROMPIDO, AL-14, saídas desligadas | PASSA | 21:26:09 |
| 2 | Não retoma sozinho e o pedido é recusado. | 409: Não há ciclo retido. INTERROMPIDO | PASSA | 21:26:10 |
| 3 | REPROVADO, íntegro, com o motivo. Trilha íntegra. | REPROVADO: Interrupção do controlador durante o ciclo. Trilha íntegra | PASSA | 21:26:10 |

### 02 / OQ-14 Reconhecimento de alarme e retomada: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Recusado (409). | 409: Há alarme não reconhecido | PASSA | 21:26:13 |
| 2 | Recusado (409), alarme continua visível. | 409: Causa ainda presente: AL-10. Alarmes: AL-10 | PASSA | 21:26:14 |
| 3 | Aceito, ciclo EM_CICLO. | 200, EM_CICLO | PASSA | 21:26:14 |
| 4 | AL-02 anunciado mesmo com o ciclo retido. | Alarmes: AL-10,AL-02. Causas presentes: AL-02,AL-10 | PASSA | 21:26:15 |
| 5 | Recusado (409). | 409: Causa ainda presente: AL-04 | PASSA | 21:26:19 |
| 6 | Novo AL-02, sem reconhecimento, com os dois instrumentos. | Falha de sinal: TT102, CT101, sem reconhecimento | PASSA | 21:26:23 |

### 02 / OQ-15 Matriz de permissões: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todos recusados (401). | Códigos: 401, 401, 401, 401, 401, 401, 401, 401, 401 | PASSA | 21:26:24 |
| 2 | Permitidas apenas: iniciar, retomar, abortar, reconhecer, ciclos. As demais recusadas (403) e registradas na trilha. | Liberadas: iniciar, retomar, abortar, reconhecer, ciclos. Negativas registradas: 4 | PASSA | 21:26:24 |
| 3 | Permitidas apenas: iniciar, retomar, abortar, reconhecer, rearmar, receita, auditoria, ciclos. As demais recusadas (403) e registradas na trilha. | Liberadas: iniciar, retomar, abortar, reconhecer, rearmar, receita, auditoria, ciclos. Negativas registradas: 1 | PASSA | 21:26:24 |
| 4 | Permitidas apenas: auditoria, ciclos. As demais recusadas (403) e registradas na trilha. | Liberadas: auditoria, ciclos. Negativas registradas: 7 | PASSA | 21:26:24 |
| 5 | Permitidas apenas: auditoria, ciclos, desbloquear. As demais recusadas (403) e registradas na trilha. | Liberadas: auditoria, ciclos, desbloquear. Negativas registradas: 6 | PASSA | 21:26:24 |

### 02 / OQ-16 Bloqueio de usuário e expiração de sessão: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Quarta tentativa recusada (401), bloqueio na trilha. | 401, 401, 401; correta: 401 Usuário bloqueado | PASSA | 21:26:25 |
| 2 | Acesso aceito (200). | 200 | PASSA | 21:26:25 |
| 3 | Recusado (401) e expiração na trilha. | 401: Sessão inválida ou expirada | PASSA | 21:26:29 |
| 4 | A sessão em uso não expira. | 200, 200, 200, 200 | PASSA | 21:26:35 |

### 02 / OQ-17 Alteração de receita: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | 9,9 e 30,1 recusados (422), 10 e 30 aceitos (200). | 422, 200, 200, 422 | PASSA | 21:26:32 |
| 2 | Recusados: 422, 401, 422, 422. | 422, 401, 422, 422 | PASSA | 21:26:33 |
| 3 | Recusado (422) por incoerência. | 422: Temperatura mínima precisa ficar ao menos 2 °C abaixo do setpoint | PASSA | 21:26:33 |
| 4 | Nova versão. Trilha com usuário, data, de, para e motivo. | Versão 4, supervisor1, de 30 para 12, motivo "Ensaio OQ-17" | PASSA | 21:26:33 |
| 5 | Alteração recusada (409). O contato executado é de 12 min com a versão correta no relatório. | 409: Receita bloqueada durante o ciclo. Contato de 12,0 min, receita versão 4 | PASSA | 21:26:49 |

### 02 / OQ-18 Trilha de auditoria: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Usuário, ação, data UTC e sequência em todos. Trilha íntegra. | 9 registros, trilha íntegra | PASSA | 21:26:37 |
| 2 | Rotas inexistentes (404), trilha igual. | 404, 404, 404 | PASSA | 21:26:37 |
| 3 | Violação detectada na posição alterada. | {"integra":false,"falhaEm":5} | PASSA | 21:26:37 |
| 4 | Violação detectada. | {"integra":false,"falhaEm":7} | PASSA | 21:26:37 |
| 5 | Violação detectada depois da partida. | {"integra":false,"falhaEm":9} | PASSA | 21:26:38 |

### 02 / OQ-19 Relatório eletrônico do ciclo: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Contém identificação, operador, receita, versão, critérios, alarme e resultado. | CIP-20261226-007, TQ-201, lote SIM-0001, operador1, alarmes AL-10, CONFORME | PASSA | 21:26:55 |
| 2 | Marcado como não íntegro. | Alterado: íntegro = false. Original: íntegro = true | PASSA | 21:26:55 |
| 3 | Marcado como não íntegro. | Alterado: íntegro = false. Original: íntegro = true | PASSA | 21:26:55 |

### 02 / OQ-20 Cópia e restauração dos registros: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Mesma quantidade de ciclos, todos íntegros, trilha íntegra. | 8 de 8 ciclos restaurados, 8 íntegros, trilha íntegra | PASSA | 21:27:07 |

### 02 / OQ-21 Proteção do programa em operação: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Tudo indisponível (404). | 404, 404, 404, 404, 404, 404 | PASSA | 21:26:51 |
| 2 | Indisponível (404), sem efeito no processo. | 404: Modo de ensaio desligado. Estado PRONTO, aceleração 1x | PASSA | 21:26:51 |

### 02 / OQ-22 Tela da IHM: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Estado, fase e variáveis coincidem. Textos em português. | Tela: Em ciclo, Lavagem alcalina, 72,2 °C, 79,2 mS/cm, 180 L/min, 302 L. Controlador: 72,2 °C, 79,2 mS/cm, 180,0 L/min, 302,4 L | PASSA | 21:27:00 |
| 2 | AL-02 visível e TT-102 indicado como FALHA. | Retido. AL-02 Falha de sinal: TT102. TT-102: FALHA | PASSA | 21:27:04 |
| 3 | Alarme marcado como reconhecido na tela e na trilha. | AL-02 Falha de sinal: TT102 (reconhecido). Comando aceito. Registros na trilha: 1 | PASSA | 21:27:05 |

### 02 / OQ-23 Repetibilidade em três ciclos seguidos: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Três CONFORMES, com diferença de duração de até 2 %. | CONFORME, CONFORME, CONFORME. Durações: 67,7, 67,7, 67,7 min, variação de 0,0 % | PASSA | 21:27:43 |

## 4. Passos da execução OQ-EXEC-01 (versão 1.0.0)

### 01 / OQ-01 Ciclo completo em condição nominal: REPROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Estado CONCLUIDO e status LIMPO. | Ciclo CIP-20261226-001: CONCLUIDO, LIMPO, 65,7 min de processo | PASSA | 21:13:28 |
| 2 | Seis fases na ordem da URS-01. | ALCALINA > ENXAGUE_INTERMEDIARIO > ACIDA > ENXAGUE_FINAL > DRENAGEM_FINAL | FALHA | 21:13:28 |
| 3 | ≥ 10 min com retorno ≥ 70 °C, 60 a 90 mS/cm e ≥ 160 L/min. | 120 registros válidos de 5 s = 10,0 min, mínima de 70,1 °C | PASSA | 21:13:28 |
| 4 | ≥ 5 min com retorno ≥ 55 °C, 45 a 72 mS/cm e ≥ 160 L/min. | 60 registros válidos de 5 s = 5,0 min, mínima de 55,2 °C | PASSA | 21:13:28 |
| 5 | Últimos 60 s de circulação com CT-102 ≤ 5,0 µS/cm. | Máxima dos últimos 60 s: 4,77 µS/cm | PASSA | 21:13:28 |
| 6 | Uma linha a cada 5 s de processo, hora UTC em todas. | 789 linhas, intervalo(s) de 5 s | PASSA | 21:13:28 |

### 01 / OQ-02 Condições de início do ciclo: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Recusado (409) com a causa. | 409: Equipamento e lote anterior são obrigatórios | PASSA | 21:13:28 |
| 2 | Recusado (409) com a causa. | 409: Equipamento e lote anterior são obrigatórios | PASSA | 21:13:28 |
| 3 | Recusado (409), causa AL-10. | 409: Condição impeditiva presente: AL-10 | PASSA | 21:13:29 |
| 4 | Recusado (409), ciclo atual preservado. | 409: Skid não está pronto. Ciclo ativo CIP-20261226-002 | PASSA | 21:13:29 |

### 01 / OQ-03 Contagem do tempo de contato: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | A contagem para e volta quando o valor normaliza. | Parada em 20,5 s durante 20,0 s de processo, depois seguiu até 42,0 s | PASSA | 21:13:37 |
| 2 | A contagem para e volta quando o valor normaliza. | Parada em 42,5 s durante 20,0 s de processo, depois seguiu até 64,0 s | PASSA | 21:13:40 |
| 3 | A contagem para e volta quando o valor normaliza. | Parada em 18,0 s durante 20,0 s de processo, depois seguiu até 39,5 s | PASSA | 21:13:55 |
| 4 | A contagem para e volta quando o valor normaliza. | Parada em 40,0 s durante 20,0 s de processo, depois seguiu até 61,5 s | PASSA | 21:13:58 |
| 5 | A contagem recomeça do zero e completa o tempo integral. | Retido com 213,5 s, retomado com 0,0 s. Último trecho contínuo: 10,0 min | PASSA | 21:14:07 |

### 01 / OQ-04 Enxágue final com condutividade acima do limite: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | O enxágue não termina. AL-07 após 30 min e ciclo RETIDO. | RETIDO com 30,0 min no passo, CT-102 em 6,0 µS/cm, AL-07 | PASSA | 21:14:29 |
| 2 | O enxágue não termina antes de 60 s contínuos. | Após o pico: ainda enxaguando aos 40 s, encerrado aos 62,0 s | PASSA | 21:14:35 |
| 3 | REPROVADO e status SUJO. | REPROVADO, SUJO: Abortado: Ensaio OQ-04 | PASSA | 21:14:35 |

### 01 / OQ-05 Parada de emergência: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todas as saídas desligadas em até 1 s de processo. | EMERGENCIA em 1,0 s | PASSA | 21:14:42 |
| 2 | Recusado (409). | 409: Causa ainda presente: AL-01 | PASSA | 21:14:42 |
| 3 | Continua em EMERGENCIA com as saídas desligadas. | EMERGENCIA, saídas desligadas | PASSA | 21:14:44 |
| 4 | Recusado (403). | 403: Perfil sem permissão | PASSA | 21:14:44 |
| 5 | Skid PRONTO, ciclo REPROVADO, status SUJO. | PRONTO, REPROVADO, SUJO | PASSA | 21:14:44 |

### 01 / OQ-06 Proteção da bomba: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | P-101 desliga em até 1 s, AL-04, ciclo RETIDO. | P-101 desligada em 1,0 s, RETIDO, AL-04 | PASSA | 21:14:49 |
| 2 | A bomba continua ligada. | P-101 ligada, EM_CICLO | PASSA | 21:14:54 |
| 3 | P-101 desliga em até 6 s. | P-101 desligada em 6,0 s, AL-11 | PASSA | 21:15:04 |

### 01 / OQ-07 Vazão baixa e corte do aquecimento: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Vapor cortado quando FT-101 < 100 L/min. | XV-101 fechada em 7,0 s com 98,4 L/min, IT-05 | PASSA | 21:15:12 |
| 2 | AL-03 após 30 s abaixo de 160 L/min e ciclo RETIDO. | RETIDO, AL-03 | PASSA | 21:15:13 |
| 3 | Aquecimento permanece liberado. | XV-101 aberta, EM_CICLO | PASSA | 21:15:17 |
| 4 | XV-101 fecha em até 1 s, AL-05, ciclo RETIDO. | XV-101 fechada em 1,0 s, AL-05 | PASSA | 21:15:18 |
| 5 | XV-101 corta o vapor e a temperatura real não passa de 87 °C. | Máxima de 84,9 °C, AL-05 | PASSA | 21:15:31 |

### 01 / OQ-08 Intertravamento da dosagem: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Nenhuma combinação libera P-102 e P-103 juntas, nem dosagem sem P-101, V-104 e vazão. | 2560 combinações, 0 violações, 128 liberações corretas de uma única bomba | PASSA | 21:15:31 |
| 2 | P-102 e P-103 atuam em fases diferentes e nunca juntas. | P-102 em ALCALINA, P-103 em ACIDA, 0 amostras juntas | PASSA | 21:15:48 |

### 01 / OQ-09 Nível alto: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | V-101 fecha em até 1 s, AL-09, ciclo RETIDO. | V-101 fechada em 1,0 s, AL-09 | PASSA | 21:15:50 |

### 01 / OQ-10 Falha de sinal dos instrumentos: REPROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 8,0 s, AL-02. 21,5 mA: 2,5 s, AL-02 | FALHA | 21:16:02 |
| 2 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 1,0 s, AL-05 | FALHA | 21:16:07 |
| 3 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 16,0 s, AL-02 | FALHA | 21:16:12 |
| 4 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 3,0 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA | 21:16:18 |
| 5 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 8,5 s, AL-02. 21,5 mA: 3,0 s, AL-02 | FALHA | 21:16:23 |
| 6 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 1,0 s, AL-04. 21,5 mA: 1,0 s, AL-09 | FALHA | 21:16:27 |
| 7 | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. | 3,5 mA: 2,5 s, AL-02. 21,5 mA: 2,5 s, AL-02 | PASSA | 21:16:34 |
| 8 | Não gera AL-02. | EM_CICLO, alarmes: nenhum | PASSA | 21:16:35 |

### 01 / OQ-11 Confirmação de posição das válvulas: REPROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 6,0 s: Válvula V-101 não confirmou a posição | PASSA | 21:16:43 |
| 2 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 6,0 s: Válvula V-104 não confirmou a posição | PASSA | 21:16:53 |
| 3 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 6,0 s: Válvula V-105 não confirmou a posição | PASSA | 21:17:04 |
| 4 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 7,5 s: Válvula V-106 não confirmou a posição | FALHA | 21:17:16 |
| 5 | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. | 6,0 s: Válvula V-106 não confirmou a posição | PASSA | 21:17:27 |

### 01 / OQ-12 Tempos máximos dos passos: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | AL-08 em 5 min (tolerância de 0,5 min), ciclo RETIDO. | RETIDO, AL-08 aos 5,0 min | PASSA | 21:17:31 |
| 2 | AL-12 em 15 min (tolerância de 0,5 min), ciclo RETIDO. | RETIDO, AL-12 aos 15,0 min | PASSA | 21:17:36 |
| 3 | AL-06 em 25 min (tolerância de 0,5 min), ciclo RETIDO. | RETIDO, AL-06 aos 25,0 min | PASSA | 21:17:46 |
| 4 | AL-13 em 15 min (tolerância de 0,5 min), ciclo RETIDO. | RETIDO, AL-13 aos 15,0 min | PASSA | 21:17:58 |

### 01 / OQ-13 Queda do controlador durante o ciclo: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Estado INTERROMPIDO, AL-14 e saídas desligadas. | INTERROMPIDO, AL-14, saídas desligadas | PASSA | 21:18:05 |
| 2 | Não retoma sozinho e o pedido é recusado. | 409: Não há ciclo retido. INTERROMPIDO | PASSA | 21:18:06 |
| 3 | REPROVADO, íntegro, com o motivo. Trilha íntegra. | REPROVADO: Interrupção do controlador durante o ciclo. Trilha íntegra | PASSA | 21:18:06 |

### 01 / OQ-14 Reconhecimento de alarme e retomada: REPROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Recusado (409). | 409: Há alarme não reconhecido | PASSA | 21:18:10 |
| 2 | Recusado (409), alarme continua visível. | 409: Causa ainda presente: AL-10. Alarmes: AL-10 | PASSA | 21:18:10 |
| 3 | Aceito, ciclo EM_CICLO. | 200, EM_CICLO | PASSA | 21:18:10 |
| 4 | AL-02 anunciado mesmo com o ciclo retido. | Alarmes: AL-10. Causas presentes: AL-02,AL-10 | FALHA | 21:18:11 |
| 5 | Recusado (409). | 200: retomada aceita | FALHA | 21:18:15 |

### 01 / OQ-15 Matriz de permissões: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todos recusados (401). | Códigos: 401, 401, 401, 401, 401, 401, 401, 401, 401 | PASSA | 21:18:15 |
| 2 | Permitidas apenas: iniciar, retomar, abortar, reconhecer, ciclos. As demais recusadas (403) e registradas na trilha. | Liberadas: iniciar, retomar, abortar, reconhecer, ciclos. Negativas registradas: 4 | PASSA | 21:18:15 |
| 3 | Permitidas apenas: iniciar, retomar, abortar, reconhecer, rearmar, receita, auditoria, ciclos. As demais recusadas (403) e registradas na trilha. | Liberadas: iniciar, retomar, abortar, reconhecer, rearmar, receita, auditoria, ciclos. Negativas registradas: 1 | PASSA | 21:18:15 |
| 4 | Permitidas apenas: auditoria, ciclos. As demais recusadas (403) e registradas na trilha. | Liberadas: auditoria, ciclos. Negativas registradas: 7 | PASSA | 21:18:15 |
| 5 | Permitidas apenas: auditoria, ciclos, desbloquear. As demais recusadas (403) e registradas na trilha. | Liberadas: auditoria, ciclos, desbloquear. Negativas registradas: 6 | PASSA | 21:18:16 |

### 01 / OQ-16 Bloqueio de usuário e expiração de sessão: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Quarta tentativa recusada (401), bloqueio na trilha. | 401, 401, 401; correta: 401 Usuário bloqueado | PASSA | 21:18:17 |
| 2 | Acesso aceito (200). | 200 | PASSA | 21:18:17 |
| 3 | Recusado (401) e expiração na trilha. | 401: Sessão inválida ou expirada | PASSA | 21:18:21 |
| 4 | A sessão em uso não expira. | 200, 200, 200, 200 | PASSA | 21:18:27 |

### 01 / OQ-17 Alteração de receita: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | 9,9 e 30,1 recusados (422), 10 e 30 aceitos (200). | 422, 200, 200, 422 | PASSA | 21:18:27 |
| 2 | Recusados: 422, 401, 422, 422. | 422, 401, 422, 422 | PASSA | 21:18:27 |
| 3 | Recusado (422) por incoerência. | 422: Temperatura mínima precisa ficar ao menos 2 °C abaixo do setpoint | PASSA | 21:18:27 |
| 4 | Nova versão. Trilha com usuário, data, de, para e motivo. | Versão 4, supervisor1, de 30 para 12, motivo "Ensaio OQ-17" | PASSA | 21:18:27 |
| 5 | Alteração recusada (409). O contato executado é de 12 min com a versão correta no relatório. | 409: Receita bloqueada durante o ciclo. Contato de 12,0 min, receita versão 4 | PASSA | 21:18:44 |

### 01 / OQ-18 Trilha de auditoria: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Usuário, ação, data UTC e sequência em todos. Trilha íntegra. | 9 registros, trilha íntegra | PASSA | 21:18:46 |
| 2 | Rotas inexistentes (404), trilha igual. | 404, 404, 404 | PASSA | 21:18:46 |
| 3 | Violação detectada na posição alterada. | {"integra":false,"falhaEm":5} | PASSA | 21:18:46 |
| 4 | Violação detectada. | {"integra":false,"falhaEm":7} | PASSA | 21:18:46 |
| 5 | Violação detectada depois da partida. | {"integra":false,"falhaEm":9} | PASSA | 21:18:47 |

### 01 / OQ-19 Relatório eletrônico do ciclo: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Contém identificação, operador, receita, versão, critérios, alarme e resultado. | CIP-20261226-030, TQ-201, lote SIM-0001, operador1, alarmes AL-10, CONFORME | PASSA | 21:19:04 |
| 2 | Marcado como não íntegro. | Alterado: íntegro = false. Original: íntegro = true | PASSA | 21:19:04 |
| 3 | Marcado como não íntegro. | Alterado: íntegro = false. Original: íntegro = true | PASSA | 21:19:04 |

### 01 / OQ-20 Cópia e restauração dos registros: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Mesma quantidade de ciclos, todos íntegros, trilha íntegra. | 31 de 31 ciclos restaurados, 31 íntegros, trilha íntegra | PASSA | 21:19:22 |

### 01 / OQ-21 Proteção do programa em operação: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Tudo indisponível (404). | 404, 404, 404, 404, 404, 404 | PASSA | 21:19:24 |
| 2 | Indisponível (404), sem efeito no processo. | 404: Modo de ensaio desligado. Estado PRONTO, aceleração 1x | PASSA | 21:19:24 |

### 01 / OQ-22 Tela da IHM: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Estado, fase e variáveis coincidem. Textos em português. | Tela: Em ciclo, Lavagem alcalina, 71,9 °C, 79,2 mS/cm, 180 L/min, 303 L. Controlador: 71,9 °C, 79,2 mS/cm, 180,0 L/min, 303,1 L | PASSA | 21:19:33 |
| 2 | AL-02 visível e TT-102 indicado como FALHA. | Retido. AL-02 Falha de sinal: TT102. TT-102: FALHA | PASSA | 21:19:36 |
| 3 | Alarme marcado como reconhecido na tela e na trilha. | AL-02 Falha de sinal: TT102 (reconhecido). Comando aceito. Registros na trilha: 1 | PASSA | 21:19:37 |

### 01 / OQ-23 Repetibilidade em três ciclos seguidos: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Três CONFORMES, com diferença de duração de até 2 %. | CONFORME, CONFORME, CONFORME. Durações: 67,7, 67,7, 67,7 min, variação de 0,1 % | PASSA | 21:20:30 |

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
