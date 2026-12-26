# PV-001 Plano de Validação

| Código | Versão | Sistema | Responsável |
|---|---|---|---|
| PV-001 | 1.0 | Skid CIP simulado | Amanda Freire |

> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.

## 1. Objetivo

Definir como o skid CIP simulado será especificado, avaliado quanto a risco, qualificado e liberado para o uso pretendido: demonstrar um ciclo de limpeza automático com registros eletrônicos confiáveis.

## 2. Sistema e limites

O skid limpa um tanque de processo em seis fases, com solução alcalina e ácida. O controle, os registros e a tela rodam em Node-RED. O processo físico e os instrumentos são um modelo matemático no mesmo Node-RED, em aba separada.

| Parte | Situação |
|---|---|
| Sequenciador, intertravamentos, acesso, registros e IHM | Sistema em qualificação |
| Modelo do skid, instrumentos e injeção de falhas | Ferramenta de ensaio |
| Equipamento mecânico, utilidades e calibração | Fora do escopo, não existe equipamento físico |
| Eficácia da limpeza (validação de limpeza, swab, TOC) | Fora do escopo, exige equipamento, resíduo e método analítico reais |
| PQ | Fora do escopo, exige uso em rotina com processo real |

## 3. Classificação do software (GAMP 5)

| Item | Categoria | Tratamento |
|---|---|---|
| Node.js e Node-RED | 1 (infraestrutura) | Versão fixada e verificada na IQ |
| Fluxo, funções e biblioteca de registros | 5 (sob medida) | Especificação, análise de risco e ensaio de cada requisito |

## 4. Referências

- ISPE GAMP 5, 2ª edição (2022).
- ICH Q9(R1), Gestão de Riscos da Qualidade (2023).
- EU GMP, Anexo 11 (2011) e Anexo 15 (2015). A revisão do Anexo 11 esteve em consulta pública em 2025. Este pacote usa o texto de 2011.
- Anvisa, RDC 658/2022 e instruções normativas associadas de sistemas computadorizados (IN 134/2022) e de qualificação e validação (IN 138/2022).
- 21 CFR Parte 11, como referência para registros e assinaturas eletrônicas.
- NAMUR NE 43, para o diagnóstico de sinais de 4 a 20 mA.

As normas orientam a estrutura. O pacote não declara conformidade regulatória. Antes de uso real, confirme a versão vigente de cada uma.

## 5. Entregas e ordem

| Etapa | Documento | Condição para avançar |
|---|---|---|
| Requisitos | URS-001 | Todo requisito verificável |
| Projeto | FS-001 | Todo requisito com função correspondente |
| Risco | RA-001 | Todo risco alto com controle e ensaio |
| Instalação | IQ-001 e relatório IQ-002 | Sem falha aberta |
| Operação | OQ-001 e relatório OQ-002 | Falhas tratadas por desvio e reensaiadas |
| Desvios e mudanças | DEV e CC | Causa, correção e verificação registradas |
| Rastreabilidade | RTM-001 | Requisito ligado a função, risco, ensaio e resultado |
| Conclusão | RV-001 | Declaração do estado final e das limitações |

## 6. Regras de execução

1. A versão do software é congelada antes da execução formal e identificada por SHA-256.
2. Os ensaios são automáticos e atuam no Node-RED em execução, por HTTP. Cada passo grava o valor obtido, o resultado e a hora em UTC.
3. Uma execução preliminar serve só para depurar os roteiros. Ela não conta como evidência de aprovação.
4. Uma falha na execução formal não é apagada nem repetida em silêncio. Ela abre desvio.
5. Correção de software exige controle de mudança, nova versão e repetição da IQ e da OQ completas.
6. O processo roda acelerado. Os critérios usam tempo de processo, e a aceleração fica registrada.

## 7. Responsabilidades

Em uma empresa, as funções abaixo pertencem a pessoas diferentes. Aqui não houve revisão independente.

| Função | Responsabilidade |
|---|---|
| Dono do processo | Aprova a URS e a liberação para uso |
| Engenharia e automação | Especificação, construção e execução |
| Garantia da qualidade | Aprova protocolos, desvios e relatório final |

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
