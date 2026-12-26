# IQ-002 Relatório de Execução da IQ

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| IQ-002 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Resultado

A IQ foi aprovada nas duas versões, sem falha. A calibração (IQ-11) não se aplica porque os instrumentos são virtuais.

| Execução | Versão | Commit | SHA-256 de flows.json (início) | Início (UTC) | Fim (UTC) | Casos aprovados | Casos reprovados | N/A | Passos |
|---|---|---|---|---|---|---|---|---|---|
| IQ-EXEC-01 | 1.0.0 | 529cb7f | 7f72d43d2f9f9793 | 2026-12-26 21:13:08 | 2026-12-26 21:13:10 | 10 | nenhum | 1 | 12 |
| IQ-EXEC-02 | 1.0.1 | acaa3f5 | 74fe2b091de6e287 | 2026-12-26 21:25:14 | 2026-12-26 21:25:16 | 10 | nenhum | 1 | 12 |

O histórico do Git foi regravado depois dos ensaios, só para corrigir o nome da autora. A evidência bruta não foi alterada e guarda os códigos anteriores: `7d62357` corresponde a `529cb7f`, `e5f552f` corresponde a `acaa3f5`. O SHA-256 de flows.json é o mesmo antes e depois.

## 2. Passos da execução IQ-EXEC-02 (versão 1.0.1)

### 02 / IQ-01 Documentos de projeto disponíveis: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todos os arquivos presentes. | 6 documentos presentes | PASSA | 21:25:16 |

### 02 / IQ-02 Plataforma: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Versão 22, igual ou superior a 22.9. | v22.24.0 | PASSA | 21:25:16 |
| 2 | 5.0.12. | 5.0.12 | PASSA | 21:25:16 |

### 02 / IQ-03 Dependências: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Sem pacote ausente ou inválido. | npm ls sem erro | PASSA | 21:25:16 |

### 02 / IQ-04 Itens de configuração: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todos iguais ao manifesto da versão. | 13 itens iguais, versão 1.0.1 | PASSA | 21:25:16 |
| 2 | Sete funções e a tela idênticas. | 7 funções e a tela idênticas | PASSA | 21:25:16 |

### 02 / IQ-05 Partida do sistema: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Fluxos iniciados, sem erro e sem nó desconhecido. | Started flows, sem erro | PASSA | 21:25:16 |

### 02 / IQ-06 Configuração de segurança: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Servidor em 127.0.0.1, editor desligado, ensaio desligado, aceleração 1x, sessão de 10 min, 3 tentativas. | 127.0.0.1, editor desligado, ensaio desligado, 1x, 10 min, 3 tentativas | PASSA | 21:25:16 |

### 02 / IQ-07 Entradas e saídas: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todos os pontos presentes, com a mesma escala. | 18 pontos conferidos | PASSA | 21:25:16 |

### 02 / IQ-08 Alarmes e intertravamentos: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | 14 alarmes e 8 intertravamentos presentes. | 14 alarmes e 8 intertravamentos | PASSA | 21:25:16 |

### 02 / IQ-09 Usuários e senhas: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Um usuário por perfil, senha só como hash com sal individual. | 4 usuários, 4 perfis, 4 sais distintos, nenhuma senha em texto aberto | PASSA | 21:25:16 |

### 02 / IQ-10 Relógio: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Diferença de até 5 s. | 0,7 s | PASSA | 21:25:16 |

### 02 / IQ-11 Instrumentos e calibração: N/A

Instrumentos virtuais. Em um skid físico, este item exige certificado de calibração vigente de FT-101, TT-101, TT-102, CT-101, CT-102, LT-101 e PT-101.

## 3. Passos da execução IQ-EXEC-01 (versão 1.0.0)

### 01 / IQ-01 Documentos de projeto disponíveis: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todos os arquivos presentes. | 6 documentos presentes | PASSA | 21:13:10 |

### 01 / IQ-02 Plataforma: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Versão 22, igual ou superior a 22.9. | v22.24.0 | PASSA | 21:13:10 |
| 2 | 5.0.12. | 5.0.12 | PASSA | 21:13:10 |

### 01 / IQ-03 Dependências: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Sem pacote ausente ou inválido. | npm ls sem erro | PASSA | 21:13:10 |

### 01 / IQ-04 Itens de configuração: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todos iguais ao manifesto da versão. | 13 itens iguais, versão 1.0.0 | PASSA | 21:13:10 |
| 2 | Sete funções e a tela idênticas. | 7 funções e a tela idênticas | PASSA | 21:13:10 |

### 01 / IQ-05 Partida do sistema: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Fluxos iniciados, sem erro e sem nó desconhecido. | Started flows, sem erro | PASSA | 21:13:10 |

### 01 / IQ-06 Configuração de segurança: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Servidor em 127.0.0.1, editor desligado, ensaio desligado, aceleração 1x, sessão de 10 min, 3 tentativas. | 127.0.0.1, editor desligado, ensaio desligado, 1x, 10 min, 3 tentativas | PASSA | 21:13:10 |

### 01 / IQ-07 Entradas e saídas: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Todos os pontos presentes, com a mesma escala. | 18 pontos conferidos | PASSA | 21:13:10 |

### 01 / IQ-08 Alarmes e intertravamentos: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | 14 alarmes e 8 intertravamentos presentes. | 14 alarmes e 8 intertravamentos | PASSA | 21:13:10 |

### 01 / IQ-09 Usuários e senhas: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Um usuário por perfil, senha só como hash com sal individual. | 4 usuários, 4 perfis, 4 sais distintos, nenhuma senha em texto aberto | PASSA | 21:13:10 |

### 01 / IQ-10 Relógio: APROVADO

| Passo | Esperado | Obtido | Resultado | Hora (UTC) |
|---|---|---|---|---|
| 1 | Diferença de até 5 s. | 0,9 s | PASSA | 21:13:10 |

### 01 / IQ-11 Instrumentos e calibração: N/A

Instrumentos virtuais. Em um skid físico, este item exige certificado de calibração vigente de FT-101, TT-101, TT-102, CT-101, CT-102, LT-101 e PT-101.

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
