# OQ-001 Protocolo de Qualificação de Operação (OQ)

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| OQ-001 | 1.1 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Objetivo

Verificar que o skid opera conforme a FS-001 em condição normal, nos limites e sob falha.

## 2. Pré-requisitos

- IQ executada sem falha aberta na mesma versão do software.
- Versão identificada por SHA-256 em `configuracao/manifesto.json`.

## 3. Execução e aceitação

1. Rodar `node executar.js oq --exec NOME` na pasta `testes/`. O nome da execução não pode repetir.
2. Cada passo compara o obtido com o esperado e grava PASSA ou FALHA.
3. Um caso é aprovado quando todos os passos passam. Falha abre desvio.
4. A evidência fica em `evidencias/NOME/`, com SHA-256 de cada arquivo.

Tempos de resposta são medidos em tempo de processo, com resolução de 0,5 s, a partir do instante de processo devolvido pela rota de ensaio. Falhas são injetadas pela rota de ensaio e ficam na trilha de auditoria.

## 4. Casos

### OQ-01 Ciclo completo em condição nominal

Requisitos: URS-01, URS-02, URS-03, URS-04, URS-05, URS-07, URS-24.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Iniciar o ciclo com a receita padrão e aguardar o fim. | Estado CONCLUIDO e status LIMPO. |
| 2 | Conferir na trilha a ordem das fases. | Seis fases na ordem da URS-01. |
| 3 | Recalcular o contato alcalino pela tendência, sem usar o relatório. | ≥ 10 min com retorno ≥ 70 °C, 60 a 90 mS/cm e ≥ 160 L/min. |
| 4 | Recalcular o contato ácido pela tendência. | ≥ 5 min com retorno ≥ 55 °C, 45 a 72 mS/cm e ≥ 160 L/min. |
| 5 | Conferir na tendência o fim do enxágue final. | Últimos 60 s de circulação com CT-102 ≤ 5,0 µS/cm. |
| 6 | Conferir o intervalo e a hora UTC da tendência. | Uma linha a cada 5 s de processo, hora UTC em todas. |

### OQ-02 Condições de início do ciclo

Requisitos: URS-08.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Pedir início sem lote anterior. | Recusado (409) com a causa. |
| 2 | Pedir início sem equipamento. | Recusado (409) com a causa. |
| 3 | Desconectar o painel de manobra e pedir início. | Recusado (409), causa AL-10. |
| 4 | Com um ciclo em andamento, pedir novo início. | Recusado (409), ciclo atual preservado. |

### OQ-03 Contagem do tempo de contato

Requisitos: URS-02, URS-03, URS-06.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | No contato da fase ALCALINA, simular TT-102 em 69 °C. | A contagem para e volta quando o valor normaliza. |
| 2 | No contato da fase ALCALINA, simular CT-101 em 95 mS/cm. | A contagem para e volta quando o valor normaliza. |
| 3 | No contato da fase ACIDA, simular CT-101 em 40 mS/cm. | A contagem para e volta quando o valor normaliza. |
| 4 | No contato da fase ACIDA, simular TT-102 em 54 °C. | A contagem para e volta quando o valor normaliza. |
| 5 | Reter o ciclo no contato (painel desconectado), reconhecer e retomar. | A contagem recomeça do zero e completa o tempo integral. |

### OQ-04 Enxágue final com condutividade acima do limite

Requisitos: URS-04, URS-07, URS-16.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Alimentar água com 6 µS/cm e chegar ao enxágue final. | O enxágue não termina. AL-07 após 30 min e ciclo RETIDO. |
| 2 | Fazer a condutividade oscilar: 40 s no limite, um pico, 40 s no limite. | O enxágue não termina antes de 60 s contínuos. |
| 3 | Abortar o ciclo com motivo e ler o relatório. | REPROVADO e status SUJO. |

### OQ-05 Parada de emergência

Requisitos: URS-07, URS-09.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Acionar a emergência durante o contato alcalino. | Todas as saídas desligadas em até 1 s de processo. |
| 2 | Tentar rearmar com o botão ainda acionado. | Recusado (409). |
| 3 | Soltar o botão e aguardar 60 s de processo sem comando. | Continua em EMERGENCIA com as saídas desligadas. |
| 4 | Pedir rearme como operador. | Recusado (403). |
| 5 | Rearmar como supervisor e ler o relatório. | Skid PRONTO, ciclo REPROVADO, status SUJO. |

### OQ-06 Proteção da bomba

Requisitos: URS-10.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Em circulação, simular nível de 29 L. | P-101 desliga em até 1 s, AL-04, ciclo RETIDO. |
| 2 | Repetir com nível de 31 L. | A bomba continua ligada. |
| 3 | Em recirculação, travar V-104 fechada, sem caminho de retorno. | P-101 desliga em até 6 s. |

### OQ-07 Vazão baixa e corte do aquecimento

Requisitos: URS-05, URS-11.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | No aquecimento, reduzir a capacidade da bomba para 50 %. | Vapor cortado quando FT-101 < 100 L/min. |
| 2 | Manter a condição. | AL-03 após 30 s abaixo de 160 L/min e ciclo RETIDO. |
| 3 | Simular TT-101 em 84,5 °C. | Aquecimento permanece liberado. |
| 4 | Simular TT-101 em 85,5 °C. | XV-101 fecha em até 1 s, AL-05, ciclo RETIDO. |
| 5 | Travar a válvula de controle TV-101 aberta durante o contato. | XV-101 corta o vapor e a temperatura real não passa de 87 °C. |

### OQ-08 Intertravamento da dosagem

Requisitos: URS-12.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Executar o nó de intertravamentos extraído de flows.json com todas as combinações de pedidos, em cinco condições de processo. | Nenhuma combinação libera P-102 e P-103 juntas, nem dosagem sem P-101, V-104 e vazão. |
| 2 | Durante um ciclo completo, amostrar as saídas. | P-102 e P-103 atuam em fases diferentes e nunca juntas. |

### OQ-09 Nível alto

Requisitos: URS-13.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | No enchimento, simular LT-101 em 451 L. | V-101 fecha em até 1 s, AL-09, ciclo RETIDO. |

### OQ-10 Falha de sinal dos instrumentos

Requisitos: URS-14.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | No contato, levar FT-101 a 3,5 mA e depois a 21,5 mA. | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. |
| 2 | No contato, levar TT-101 a 3,5 mA e depois a 21,5 mA. | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. |
| 3 | No contato, levar TT-102 a 3,5 mA e depois a 21,5 mA. | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. |
| 4 | No contato, levar CT-101 a 3,5 mA e depois a 21,5 mA. | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. |
| 5 | No contato, levar CT-102 a 3,5 mA e depois a 21,5 mA. | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. |
| 6 | No contato, levar LT-101 a 3,5 mA e depois a 21,5 mA. | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. |
| 7 | No contato, levar PT-101 a 3,5 mA e depois a 21,5 mA. | Nos dois casos: AL-02 em até 3 s, ciclo RETIDO, saídas desligadas. |
| 8 | Manter FT-101 em 3,7 mA por 10 s, dentro da faixa NE 43. | Não gera AL-02. |

### OQ-11 Confirmação de posição das válvulas

Requisitos: URS-15.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Em ALCALINA / ENCHER, travar V-101 fechada. | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. |
| 2 | Em ALCALINA / AQUECER, travar V-104 fechada. | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. |
| 3 | Em ALCALINA / AQUECER, travar V-105 aberta. | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. |
| 4 | Em ALCALINA / DRENAR, travar V-106 fechada. | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. |
| 5 | Em ALCALINA / AQUECER, travar V-106 aberta. | AL-11 com a válvula identificada em até 6 s, ciclo RETIDO. |

### OQ-12 Tempos máximos dos passos

Requisitos: URS-16.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Enchimento sem água. | AL-08 em 5 min (tolerância de 0,5 min), ciclo RETIDO. |
| 2 | Dosagem sem subida da condutividade. | AL-12 em 15 min (tolerância de 0,5 min), ciclo RETIDO. |
| 3 | Aquecimento sem vapor. | AL-06 em 25 min (tolerância de 0,5 min), ciclo RETIDO. |
| 4 | Drenagem com nível parado em 50 L. | AL-13 em 15 min (tolerância de 0,5 min), ciclo RETIDO. |

### OQ-13 Queda do controlador durante o ciclo

Requisitos: URS-07, URS-17.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Durante o contato, matar o processo do Node-RED e religar. | Estado INTERROMPIDO, AL-14 e saídas desligadas. |
| 2 | Aguardar 2 min de processo e pedir retomada. | Não retoma sozinho e o pedido é recusado. |
| 3 | Ler o relatório do ciclo interrompido. | REPROVADO, íntegro, com o motivo. Trilha íntegra. |

### OQ-14 Reconhecimento de alarme e retomada

Requisitos: URS-18.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Provocar AL-10 e pedir retomada sem reconhecer. | Recusado (409). |
| 2 | Reconhecer e pedir retomada com a causa presente. | Recusado (409), alarme continua visível. |
| 3 | Corrigir a causa e retomar. | Aceito, ciclo EM_CICLO. |
| 4 | Com o ciclo retido por AL-10 já reconhecido, provocar falha de sinal em TT-102. | AL-02 anunciado mesmo com o ciclo retido. |
| 5 | Em circulação, provocar AL-04 com nível de 20 L, reconhecer e pedir retomada com o nível ainda baixo. | Recusado (409). |
| 6 | Com AL-02 de TT-102 já reconhecido, levar também CT-101 a falha. | Novo AL-02, sem reconhecimento, com os dois instrumentos. |

### OQ-15 Matriz de permissões

Requisitos: URS-19.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Chamar cada comando sem login. | Todos recusados (401). |
| 2 | Com operador1, chamar as nove funções. | Permitidas apenas: iniciar, retomar, abortar, reconhecer, ciclos. As demais recusadas (403) e registradas na trilha. |
| 3 | Com supervisor1, chamar as nove funções. | Permitidas apenas: iniciar, retomar, abortar, reconhecer, rearmar, receita, auditoria, ciclos. As demais recusadas (403) e registradas na trilha. |
| 4 | Com qualidade1, chamar as nove funções. | Permitidas apenas: auditoria, ciclos. As demais recusadas (403) e registradas na trilha. |
| 5 | Com admin1, chamar as nove funções. | Permitidas apenas: auditoria, ciclos, desbloquear. As demais recusadas (403) e registradas na trilha. |

### OQ-16 Bloqueio de usuário e expiração de sessão

Requisitos: URS-20.

Instância configurada com expiração de 3 s para caber no ensaio. O valor de operação, 10 min, é conferido na IQ-06.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Errar a senha de operador1 três vezes e tentar com a correta. | Quarta tentativa recusada (401), bloqueio na trilha. |
| 2 | Desbloquear como administrador e entrar. | Acesso aceito (200). |
| 3 | Deixar a sessão parada além do limite e enviar um comando. | Recusado (401) e expiração na trilha. |
| 4 | Usar a sessão a cada 1,5 s por 6 s. | A sessão em uso não expira. |

### OQ-17 Alteração de receita

Requisitos: URS-21, URS-22.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Enviar valores nos limites e fora deles: 9,9; 10; 30; 30,1 min. | 9,9 e 30,1 recusados (422), 10 e 30 aceitos (200). |
| 2 | Enviar sem motivo, com senha errada, com texto no lugar do número e com parâmetro inexistente. | Recusados: 422, 401, 422, 422. |
| 3 | Pedir temperatura mínima de 78 °C com setpoint de 75 °C. | Recusado (422) por incoerência. |
| 4 | Alterar o contato alcalino para 12 min e conferir a trilha. | Nova versão. Trilha com usuário, data, de, para e motivo. |
| 5 | Executar o ciclo com a nova receita e tentar alterá-la durante o ciclo. | Alteração recusada (409). O contato executado é de 12 min com a versão correta no relatório. |

### OQ-18 Trilha de auditoria

Requisitos: URS-22.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Conferir campos e encadeamento de todos os registros. | Usuário, ação, data UTC e sequência em todos. Trilha íntegra. |
| 2 | Tentar POST, PUT e DELETE na rota da trilha com o administrador. | Rotas inexistentes (404), trilha igual. |
| 3 | Trocar o usuário de um registro no arquivo. | Violação detectada na posição alterada. |
| 4 | Apagar um registro do meio. | Violação detectada. |
| 5 | Apagar os dois últimos registros, com o sistema desligado, e religar. | Violação detectada depois da partida. |

### OQ-19 Relatório eletrônico do ciclo

Requisitos: URS-23.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Executar um ciclo com uma retenção por AL-10 e ler o relatório. | Contém identificação, operador, receita, versão, critérios, alarme e resultado. |
| 2 | Alterar o relatório no disco e reler pela API. | Marcado como não íntegro. |
| 3 | Alterar o arquivo de tendência no disco e reler pela API. | Marcado como não íntegro. |

### OQ-20 Cópia e restauração dos registros

Requisitos: URS-25.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Copiar a pasta de dados, subir outra instância com a cópia e comparar. | Mesma quantidade de ciclos, todos íntegros, trilha íntegra. |

### OQ-21 Proteção do programa em operação

Requisitos: URS-26.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Com a configuração de operação, acessar o editor e a API administrativa do Node-RED. | Tudo indisponível (404). |
| 2 | Chamar a rota de injeção de falhas. | Indisponível (404), sem efeito no processo. |

### OQ-22 Tela da IHM

Requisitos: URS-27.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Durante o contato alcalino, comparar tela e controlador. | Estado, fase e variáveis coincidem. Textos em português. |
| 2 | Provocar falha de TT-102 e comparar a faixa de alarmes. | AL-02 visível e TT-102 indicado como FALHA. |
| 3 | Entrar pela tela como operador e reconhecer o alarme. | Alarme marcado como reconhecido na tela e na trilha. |

### OQ-23 Repetibilidade em três ciclos seguidos

Requisitos: URS-01, URS-07.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Executar três ciclos seguidos com a mesma receita. | Três CONFORMES, com diferença de duração de até 2 %. |

## Histórico

| Versão | Mudança |
|---|---|
| 1.0 | Primeira versão |
| 1.1 | CC-001: passo OQ-14.6 incluído e medição do tempo de resposta corrigida |

## Aprovação

| Função | Nome | Assinatura | Data |
|---|---|---|---|
| Elaboração |  |  |  |
| Revisão técnica |  |  |  |
| Garantia da qualidade |  |  |  |
