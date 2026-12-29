# Qualificação de um skid CIP simulado (CQV, GAMP 5)

**Primeira vez por aqui?** Comece pelo [COMECE_AQUI.md](COMECE_AQUI.md). Em 5 minutos, sem instalar nada, você acompanha uma falha real do teste até a correção.

Pacote de documentos e ensaios para qualificar um skid de limpeza CIP. O skid é simulado em Node-RED, e a OQ foi executada de verdade contra esse simulador: a primeira versão reprovou 4 de 23 casos, as falhas viraram desvios, o software foi corrigido e o protocolo inteiro foi repetido.

> Projeto de portfólio. O processo e os instrumentos são simulados, não há uso GMP, não houve revisão por uma unidade da qualidade e os campos de assinatura estão vazios de propósito.

![Tela do skid durante a lavagem alcalina](docs/imagens/ihm_contato.png)

## Resultado

| Execução | Versão | Resultado |
|---|---|---|
| IQ 01 | 1.0.0 | Sem falha |
| OQ 01 | 1.0.0 | 19 de 23 casos aprovados, 4 desvios abertos |
| IQ 02 | 1.0.1 | Sem falha |
| OQ 02 | 1.0.1 | 23 de 23 casos aprovados |

Os 28 requisitos estão atendidos na versão 1.0.1. Nenhum desvio foi induzido: três são defeitos do software e um é erro do método de medição.

## Por onde começar

1. [DEV-002](docs/DEV-002_Falha_de_sinal_com_causa_errada.md), um desvio completo, da falha à verificação.
2. [RTM-001](docs/RTM-001_Matriz_de_Rastreabilidade.md), que liga requisito, função, risco, ensaio e resultado.
3. [RV-001](docs/RV-001_Relatorio_de_Validacao.md), com a conclusão e as limitações.

## Documentos

| Etapa | Documento |
|---|---|
| Plano | [PV-001 Plano de validação](docs/PV-001_Plano_de_Validacao.md) |
| Requisitos | [URS-001](docs/URS-001_Requisitos_do_Usuario.md) |
| Projeto | [FS-001 Especificação funcional](docs/FS-001_Especificacao_Funcional.md) |
| Risco | [RA-001 Análise de risco, ICH Q9 e FMEA](docs/RA-001_Analise_de_Risco.md) |
| Instalação | [IQ-001 Protocolo](docs/IQ-001_Protocolo_IQ.md), [IQ-002 Relatório](docs/IQ-002_Relatorio_IQ.md) |
| Operação | [OQ-001 Protocolo](docs/OQ-001_Protocolo_OQ.md), [OQ-002 Relatório](docs/OQ-002_Relatorio_OQ.md) |
| Desvios | [DEV-001](docs/DEV-001_Pre_enxague_sem_registro.md), [DEV-002](docs/DEV-002_Falha_de_sinal_com_causa_errada.md), [DEV-003](docs/DEV-003_Alarmes_com_ciclo_retido.md), [DEV-004](docs/DEV-004_Medicao_do_tempo_de_resposta.md) |
| Mudança | [CC-001 Controle de mudança](docs/CC-001_Controle_de_Mudanca.md) |
| Rastreabilidade | [RTM-001](docs/RTM-001_Matriz_de_Rastreabilidade.md) e [planilha com FMEA](planilhas/Rastreabilidade_e_FMEA.xlsx) |
| Conclusão | [RV-001 Relatório final](docs/RV-001_Relatorio_de_Validacao.md) |

As versões em PDF estão em [pdf/](pdf/). A evidência bruta de cada execução, com SHA-256, está em [evidencias/](evidencias/).

## Rodar o simulador

Requer Node.js 22.9 ou mais novo, na linha 22.

```bash
cd simulador
npm ci
npm run usuarios
npm start
```

O segundo comando mostra uma vez a senha de cada usuário. A tela abre em http://127.0.0.1:1880. Um ciclo leva cerca de 66 minutos. Para acelerar 60 vezes, use `CIP_ACELERACAO=60 npm start`.

Para ver o fluxo no editor, use `CIP_EDITOR=1 npm start` e abra http://127.0.0.1:1880/editor. O editor fica desligado por padrão, porque alterar o fluxo fora do controle de mudança invalida a qualificação.

## Repetir os ensaios

```bash
cd testes
npm ci
node executar.js iq --exec MINHA-IQ
node executar.js oq --exec MINHA-OQ
```

A OQ leva cerca de 3 minutos e usa o Google Chrome para os ensaios de tela. Se ele não estiver em `/usr/bin/google-chrome`, informe o caminho em `CHROME_PATH`.

## Organização

| Pasta | Conteúdo |
|---|---|
| `simulador/` | Fluxo do Node-RED, código das funções, tela e biblioteca de registros |
| `testes/` | Casos de IQ e OQ e o executor |
| `evidencias/` | Resultados, tendências, trilhas de auditoria e telas |
| `docs/`, `pdf/`, `planilhas/` | Documentos do pacote |
| `ferramentas/` | Geração dos documentos a partir dos dados e das evidências |
| `configuracao/` | SHA-256 dos itens de configuração |
