"""Gera os documentos do pacote em docs/*.md a partir de docs/dados, dos casos de ensaio e das evidências.

Uso: python3 ferramentas/gerar_docs.py [planejamento|execucao]
"""
import json
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DOCS = RAIZ / "docs"
D = json.loads((DOCS / "dados/requisitos.json").read_text())
CASOS = json.loads(subprocess.check_output(["node", "exportar-casos.js"], cwd=RAIZ / "testes"))
AVISO = ("> Projeto de portfólio com processo e instrumentos simulados. Não é um sistema em uso GMP, "
         "não houve revisão por uma unidade da qualidade e nenhum campo de assinatura foi preenchido.\n")


def tabela(cab, linhas):
    f = lambda c: str(c).replace("|", "/").replace("\n", " ")
    return "\n".join(["| " + " | ".join(cab) + " |", "|" + "---|" * len(cab)] + ["| " + " | ".join(map(f, l)) + " |" for l in linhas]) + "\n"


HISTORICO = {
    "FS-001": [["1.0", "Primeira versão"], ["1.1", "CC-001: sinal inválido (FS-12) e alarmes com o ciclo retido (FS-16)"]],
    "OQ-001": [["1.0", "Primeira versão"], ["1.1", "CC-001: passo OQ-14.6 incluído e medição do tempo de resposta corrigida"]],
}


def doc(cod, nome, titulo, corpo):
    hist = HISTORICO.get(cod, [["1.0", "Primeira versão"]])
    versao = hist[-1][0]
    cab = f"# {cod} {titulo}\n\n" + tabela(["Código", "Versão", "Sistema", "Responsável"], [[cod, versao, "Skid CIP simulado", "Amanda Freire"]]) + "\n" + AVISO
    fim = "\n## Histórico\n\n" + tabela(["Versão", "Mudança"], hist)
    fim += "\n## Aprovação\n\n" + tabela(["Função", "Nome", "Assinatura", "Data"], [["Elaboração", "", "", ""], ["Revisão técnica", "", "", ""], ["Garantia da qualidade", "", "", ""]])
    (DOCS / f"{cod}_{nome}.md").write_text(cab + "\n" + corpo.strip() + "\n" + fim)
    print("docs/" + f"{cod}_{nome}.md")


def rpn(r, final=False):
    return r[6] * (r[11] if final else r[7]) * (r[12] if final else r[8])


def acao_exigida(r):
    return r[6] == 5 or rpn(r) >= 30


def planejamento():
    doc("PV-001", "Plano_de_Validacao", "Plano de Validação", f"""
## 1. Objetivo

Definir como o skid CIP simulado será especificado, avaliado quanto a risco, qualificado e liberado para o uso pretendido: demonstrar um ciclo de limpeza automático com registros eletrônicos confiáveis.

## 2. Sistema e limites

O skid limpa um tanque de processo em seis fases, com solução alcalina e ácida. O controle, os registros e a tela rodam em Node-RED. O processo físico e os instrumentos são um modelo matemático no mesmo Node-RED, em aba separada.

{tabela(["Parte", "Situação"], [
    ["Sequenciador, intertravamentos, acesso, registros e IHM", "Sistema em qualificação"],
    ["Modelo do skid, instrumentos e injeção de falhas", "Ferramenta de ensaio"],
    ["Equipamento mecânico, utilidades e calibração", "Fora do escopo, não existe equipamento físico"],
    ["Eficácia da limpeza (validação de limpeza, swab, TOC)", "Fora do escopo, exige equipamento, resíduo e método analítico reais"],
    ["PQ", "Fora do escopo, exige uso em rotina com processo real"]])}
## 3. Classificação do software (GAMP 5)

{tabela(["Item", "Categoria", "Tratamento"], [
    ["Node.js e Node-RED", "1 (infraestrutura)", "Versão fixada e verificada na IQ"],
    ["Fluxo, funções e biblioteca de registros", "5 (sob medida)", "Especificação, análise de risco e ensaio de cada requisito"]])}
## 4. Referências

- ISPE GAMP 5, 2ª edição (2022).
- ICH Q9(R1), Gestão de Riscos da Qualidade (2023).
- EU GMP, Anexo 11 (2011) e Anexo 15 (2015). A revisão do Anexo 11 esteve em consulta pública em 2025. Este pacote usa o texto de 2011.
- Anvisa, RDC 658/2022 e instruções normativas associadas de sistemas computadorizados (IN 134/2022) e de qualificação e validação (IN 138/2022).
- 21 CFR Parte 11, como referência para registros e assinaturas eletrônicas.
- NAMUR NE 43, para o diagnóstico de sinais de 4 a 20 mA.

As normas orientam a estrutura. O pacote não declara conformidade regulatória. Antes de uso real, confirme a versão vigente de cada uma.

## 5. Entregas e ordem

{tabela(["Etapa", "Documento", "Condição para avançar"], [
    ["Requisitos", "URS-001", "Todo requisito verificável"],
    ["Projeto", "FS-001", "Todo requisito com função correspondente"],
    ["Risco", "RA-001", "Todo risco alto com controle e ensaio"],
    ["Instalação", "IQ-001 e relatório IQ-002", "Sem falha aberta"],
    ["Operação", "OQ-001 e relatório OQ-002", "Falhas tratadas por desvio e reensaiadas"],
    ["Desvios e mudanças", "DEV e CC", "Causa, correção e verificação registradas"],
    ["Rastreabilidade", "RTM-001", "Requisito ligado a função, risco, ensaio e resultado"],
    ["Conclusão", "RV-001", "Declaração do estado final e das limitações"]])}
## 6. Regras de execução

1. A versão do software é congelada antes da execução formal e identificada por SHA-256.
2. Os ensaios são automáticos e atuam no Node-RED em execução, por HTTP. Cada passo grava o valor obtido, o resultado e a hora em UTC.
3. Uma execução preliminar serve só para depurar os roteiros. Ela não conta como evidência de aprovação.
4. Uma falha na execução formal não é apagada nem repetida em silêncio. Ela abre desvio.
5. Correção de software exige controle de mudança, nova versão e repetição da IQ e da OQ completas.
6. O processo roda acelerado. Os critérios usam tempo de processo, e a aceleração fica registrada.

## 7. Responsabilidades

Em uma empresa, as funções abaixo pertencem a pessoas diferentes. Aqui não houve revisão independente.

{tabela(["Função", "Responsabilidade"], [["Dono do processo", "Aprova a URS e a liberação para uso"], ["Engenharia e automação", "Especificação, construção e execução"], ["Garantia da qualidade", "Aprova protocolos, desvios e relatório final"]])}""")

    grupos = {}
    for u in D["urs"]:
        grupos.setdefault(u[1], []).append(u)
    doc("URS-001", "Requisitos_do_Usuario", "Especificação de Requisitos do Usuário", f"""
## 1. Uso pretendido

Limpar no local (CIP) um tanque de processo e a sua linha, gerar evidência eletrônica do ciclo e informar se o equipamento está liberado quanto à limpeza.

Os valores de processo são ilustrativos, escolhidos dentro do que é usual em CIP. Em um skid real, eles vêm do desenvolvimento do ciclo e da validação de limpeza.

## 2. Requisitos

A criticidade considera o efeito na qualidade do produto, na segurança de pessoas e na integridade dos dados.

""" + "\n".join(f"### {g}\n\n" + tabela(["ID", "Requisito", "Criticidade", "Justificativa"], [[u[0], u[2], u[3], u[4]] for u in us]) for g, us in grupos.items()) + """
## 3. Premissa da vazão

Tubo sanitário de 2 polegadas com diâmetro interno de 47,5 mm tem área de 1,772 × 10⁻³ m². A 1,5 m/s, a vazão é 159,5 L/min, arredondada para 160 L/min.
""")

    doc("FS-001", "Especificacao_Funcional", "Especificação Funcional", f"""
## 1. Arquitetura

O fluxo tem três abas. O laço de controle roda em passos de 0,5 s de processo, nesta ordem: sequenciador, intertravamentos, planta e volta. Os intertravamentos ficam em nó separado e são a última camada antes das saídas, então um erro do sequenciador não libera uma saída insegura.

{tabela(["Aba", "Conteúdo"], [["1. Controle", "Relógio de processo, sequenciador e intertravamentos"], ["2. Acesso, registros e IHM", "Rotas HTTP, permissões, comandos e tela"], ["3. Planta simulada", "Modelo do skid, instrumentos e injeção de falhas"]])}
![Tela da IHM durante o contato alcalino](imagens/ihm_contato.png)

## 2. Funções

{tabela(["ID", "Função", "Descrição", "Atende"], [[f[0], f[1], f[2], ", ".join(f[3])] for f in D["fs"]])}
## 3. Sequência e receita

{tabela(["Fase", "Passos", "Condição de fim"], [
    ["Pré-enxágue", "Enxaguar, drenar", "3 min com vazão válida"],
    ["Lavagem alcalina", "Encher (300 L), dosar (75 mS/cm), aquecer, contato, drenar", "10 min de contato válido"],
    ["Enxágue intermediário", "Enxaguar, drenar", "5 min com vazão válida"],
    ["Lavagem ácida", "Encher (300 L), dosar (58 mS/cm), aquecer, contato, drenar", "5 min de contato válido"],
    ["Enxágue final", "Enxaguar, drenar", "Condutividade ≤ 5,0 µS/cm por 60 s"],
    ["Drenagem final", "Drenar", "Nível ≤ 5 L e pelo menos 60 s"]])}
{tabela(["Parâmetro da receita", "Padrão", "Faixa"], [
    ["Vazão de envio", "180 L/min", "165 a 220"], ["Tempo de pré-enxágue", "3 min", "2 a 15"],
    ["Setpoint da lavagem alcalina", "75 °C", "72 a 80"], ["Mínima da lavagem alcalina", "70 °C", "70 a 78"], ["Contato alcalino", "10 min", "10 a 30"],
    ["Tempo de enxágue intermediário", "5 min", "3 a 15"],
    ["Setpoint da lavagem ácida", "60 °C", "57 a 65"], ["Mínima da lavagem ácida", "55 °C", "55 a 63"], ["Contato ácido", "5 min", "5 a 20"],
    ["Condutividade final máxima", "5,0 µS/cm", "1,5 a 5,0"]])}
## 4. Entradas e saídas

{tabela(["Tag", "Descrição", "Tipo", "Faixa ou estado seguro"], D["io"])}
## 5. Alarmes

{tabela(["ID", "Alarme", "Efeito no ciclo"], D["alarmes"])}
## 6. Intertravamentos

{tabela(["ID", "Condição", "Saídas cortadas"], [
    ["IT-01", "Emergência acionada", "Todas"], ["IT-02", "LT-101 < 30 L ou em falha", "P-101"], ["IT-03", "V-104 e V-105 fechadas", "P-101"],
    ["IT-04", "TT-101 > 85 °C ou em falha", "XV-101, TV-101"], ["IT-05", "FT-101 < 100 L/min, em falha ou P-101 desligada", "XV-101, TV-101"],
    ["IT-06", "P-102 e P-103 pedidas juntas", "P-102, P-103"], ["IT-07", "P-101 desligada, V-104 fechada ou FT-101 < 100 L/min", "P-102, P-103"], ["IT-08", "LT-101 > 450 L ou em falha", "V-101"]])}
## 7. Estados do skid

{tabela(["Estado", "Significado", "Saída do estado"], [
    ["PRONTO", "Aguarda início", "Iniciar"], ["EM_CICLO", "Sequência em execução", "Fim, alarme, aborto ou emergência"], ["RETIDO", "Saídas desligadas, ciclo preservado", "Retomar ou abortar"],
    ["CONCLUIDO", "Ciclo terminado", "Novo início"], ["ABORTADO, EMERGENCIA, INTERROMPIDO", "Ciclo encerrado como REPROVADO", "Rearme por supervisor"], ["ESGOTANDO", "Drena o tanque após o rearme", "Automática para PRONTO"]])}
## 8. Permissões

{tabela(["Função", "Operador", "Supervisor", "Qualidade", "Administrador"], [
    ["Iniciar, retomar, abortar, reconhecer", "Sim", "Sim", "Não", "Não"], ["Rearmar e alterar receita", "Não", "Sim", "Não", "Não"],
    ["Ler trilha de auditoria", "Não", "Sim", "Sim", "Sim"], ["Ler relatórios", "Sim", "Sim", "Sim", "Sim"], ["Desbloquear usuário", "Não", "Não", "Não", "Sim"]])}
## 9. Limitações do projeto

- A âncora da trilha fica no mesmo disco do arquivo. Quem tiver acesso de escrita aos dois e conhecer o formato consegue refazer a cadeia. Em uso real, a âncora iria para outro servidor.
- A condutividade usa coeficientes lineares aproximados, compensados a 25 °C.
- A assinatura da receita confirma a senha no ato, mas o sistema não foi avaliado contra todos os itens da 21 CFR Parte 11.
""")

    fm = D["fmea"]
    linhas = [[r[0], r[1], r[2], r[3], r[4], r[6], r[7], r[8], rpn(r), "Alto" if acao_exigida(r) else "Médio", r[9], r[10].replace(" OQ", ", OQ").replace(" IQ", ", IQ")] for r in fm]
    res = [[r[0], r[6], r[11], r[12], rpn(r, True), "Aceito" if rpn(r, True) <= 20 else "Aceito só para o simulador"] for r in fm]
    doc("RA-001", "Analise_de_Risco", "Análise de Risco (ICH Q9, FMEA)", f"""
## 1. Pergunta de risco

O que pode falhar no skid CIP e levar à liberação de um equipamento sujo, a um acidente ou a um registro não confiável?

## 2. Método

O processo segue a ICH Q9(R1): identificação, análise, avaliação, controle e revisão. A ferramenta é a FMEA, com notas de 1 a 5.

{tabela(["Nota", "Severidade", "Ocorrência", "Detecção"], [
    [1, "Sem efeito", "Muito improvável", "Detectada e tratada na hora"], [2, "Atraso, sem efeito no produto", "Rara", "Detectada antes do fim do ciclo"],
    [3, "Retrabalho", "Ocasional", "Detectada na revisão do relatório"], [4, "Efeito possível no produto ou no equipamento", "Frequente", "Difícil de detectar"],
    [5, "Risco ao paciente ou ao operador, ou perda de integridade de dados", "Muito frequente", "Sem detecção"]])}
**Regra de decisão.** Exige controle técnico e ensaio todo risco com severidade 5 ou RPN ≥ 30. Severidade 5 basta sozinha, porque o RPN pode esconder um dano grave e raro. A meta residual é RPN ≤ 20.

**Subjetividade.** As notas não vêm de histórico de falhas nem de avaliação em equipe. A ICH Q9(R1) pede atenção a isso. Em uso real, a avaliação seria feita por equipe multidisciplinar e com dados.

## 3. Avaliação inicial e controles

{tabela(["ID", "Função", "Modo de falha", "Efeito", "Causa", "S", "O", "D", "RPN", "Nível", "Controle", "Verificação"], linhas)}
## 4. Risco residual

O controle reduz a ocorrência ou melhora a detecção. A severidade não muda. A nota residual só vale com o ensaio aprovado, o que é confirmado em RTM-001 e RV-001.

{tabela(["ID", "S", "O", "D", "RPN residual", "Decisão"], res)}
## 5. Risco que permanece

R-06, desvio de calibração dentro da faixa, não pode ser tratado por software sem um segundo instrumento. No simulador ele é aceito. Em um skid real, exige calibração periódica e critério de comparação entre TT-101 e TT-102 antes da liberação.
""")

    for tipo, cod, nome, tit, intro in [
        ("iq", "IQ-001", "Protocolo_IQ", "Protocolo de Qualificação de Instalação (IQ)", "Verificar que o sistema instalado corresponde ao especificado, antes de qualquer ensaio de operação."),
        ("oq", "OQ-001", "Protocolo_OQ", "Protocolo de Qualificação de Operação (OQ)", "Verificar que o skid opera conforme a FS-001 em condição normal, nos limites e sob falha.")]:
        cs = CASOS[tipo]
        corpo = f"## 1. Objetivo\n\n{intro}\n\n## 2. Pré-requisitos\n\n"
        corpo += ("- FS-001 e RA-001 disponíveis.\n- Dependências instaladas com `npm ci` em `simulador/` e em `testes/`.\n" if tipo == "iq" else
                  "- IQ executada sem falha aberta na mesma versão do software.\n- Versão identificada por SHA-256 em `configuracao/manifesto.json`.\n")
        corpo += f"\n## 3. Execução e aceitação\n\n1. Rodar `node executar.js {tipo} --exec NOME` na pasta `testes/`. O nome da execução não pode repetir.\n2. Cada passo compara o obtido com o esperado e grava PASSA ou FALHA.\n3. Um caso é aprovado quando todos os passos passam. Falha abre desvio.\n4. A evidência fica em `evidencias/NOME/`, com SHA-256 de cada arquivo.\n"
        if tipo == "oq":
            corpo += "\nTempos de resposta são medidos em tempo de processo, com resolução de 0,5 s, a partir do instante de processo devolvido pela rota de ensaio. Falhas são injetadas pela rota de ensaio e ficam na trilha de auditoria.\n"
        corpo += "\n## 4. Casos\n"
        for c in cs:
            corpo += f"\n### {c['id']} {c['titulo']}\n\nRequisitos: {', '.join(c['urs'])}.\n\n"
            if c.get("nota"):
                corpo += c["nota"] + "\n\n"
            corpo += (f"Não aplicável. {c['naoAplicavel']}\n" if c.get("naoAplicavel") else
                      tabela(["Passo", "Ação", "Resultado esperado"], [[i + 1, p["acao"], p["esperado"]] for i, p in enumerate(c["passos"])]))
        doc(cod, nome, tit, corpo)


if __name__ == "__main__":
    etapa = sys.argv[1] if len(sys.argv) > 1 else "execucao"
    planejamento()
    if etapa == "execucao":
        from relatorios import execucao
        execucao()
