# IQ-001 Protocolo de Qualificação de Instalação (IQ)

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| IQ-001 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Objetivo

Verificar que o sistema instalado corresponde ao especificado, antes de qualquer ensaio de operação.

## 2. Pré-requisitos

- FS-001 e RA-001 disponíveis.
- Dependências instaladas com `npm ci` em `simulador/` e em `testes/`.

## 3. Execução e aceitação

1. Rodar `node executar.js iq --exec NOME` na pasta `testes/`. O nome da execução não pode repetir.
2. Cada passo compara o obtido com o esperado e grava PASSA ou FALHA.
3. Um caso é aprovado quando todos os passos passam. Falha abre desvio.
4. A evidência fica em `evidencias/NOME/`, com SHA-256 de cada arquivo.

## 4. Casos

### IQ-01 Documentos de projeto disponíveis

Requisitos: URS-28.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Conferir a presença de URS, especificação funcional, análise de risco e protocolos. | Todos os arquivos presentes. |

### IQ-02 Plataforma

Requisitos: URS-28.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Ler a versão do Node.js. | Versão 22, igual ou superior a 22.9. |
| 2 | Ler a versão instalada do Node-RED. | 5.0.12. |

### IQ-03 Dependências

Requisitos: URS-28.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Comparar as dependências instaladas com o arquivo de travamento. | Sem pacote ausente ou inválido. |

### IQ-04 Itens de configuração

Requisitos: URS-26, URS-28.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Calcular o SHA-256 dos itens e comparar com configuracao/manifesto.json. | Todos iguais ao manifesto da versão. |
| 2 | Conferir se o código dentro de flows.json é igual ao de src/. | Sete funções e a tela idênticas. |

### IQ-05 Partida do sistema

Requisitos: URS-28.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Ligar o Node-RED e ler o registro de partida. | Fluxos iniciados, sem erro e sem nó desconhecido. |

### IQ-06 Configuração de segurança

Requisitos: URS-20, URS-26.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Carregar settings.js sem variáveis de ambiente. | Servidor em 127.0.0.1, editor desligado, ensaio desligado, aceleração 1x, sessão de 10 min, 3 tentativas. |

### IQ-07 Entradas e saídas

Requisitos: URS-28.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Comparar a lista de entradas e saídas da FS-001 com o programa e com o modelo. | Todos os pontos presentes, com a mesma escala. |

### IQ-08 Alarmes e intertravamentos

Requisitos: URS-28.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Comparar as listas da FS-001 com o programa. | 14 alarmes e 8 intertravamentos presentes. |

### IQ-09 Usuários e senhas

Requisitos: URS-19, URS-28.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Ler o arquivo de usuários. | Um usuário por perfil, senha só como hash com sal individual. |

### IQ-10 Relógio

Requisitos: URS-24, URS-28.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Comparar o relógio da máquina com o cabeçalho Date de um servidor externo. | Diferença de até 5 s. |

### IQ-11 Instrumentos e calibração

Requisitos: URS-28.

Não aplicável. Instrumentos virtuais. Em um skid físico, este item exige certificado de calibração vigente de FT-101, TT-101, TT-102, CT-101, CT-102, LT-101 e PT-101.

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
