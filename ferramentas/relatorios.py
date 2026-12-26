"""Relatórios que dependem das evidências: execução de IQ e OQ, desvios, mudança, rastreabilidade e conclusão."""
import csv
import json
from pathlib import Path

from gerar_docs import CASOS, D, DOCS, RAIZ, doc, rpn, tabela

EV = RAIZ / "evidencias"
# O histórico foi regravado para corrigir o nome da autora. A evidência bruta guarda o código antigo do commit.
COMMIT_ATUAL = {"7d62357": "529cb7f", "e5f552f": "acaa3f5"}
NOTA_COMMIT = ("O histórico do Git foi regravado depois dos ensaios, só para corrigir o nome da autora. A evidência bruta não foi alterada e guarda os códigos anteriores: "
               + ", ".join(f"`{k}` corresponde a `{v}`" for k, v in COMMIT_ATUAL.items())
               + ". O SHA-256 de flows.json é o mesmo antes e depois.")


def ler(nome):
    return json.loads((EV / nome / "resultado.json").read_text())


def hora(t):
    return t[:19].replace("T", " ")


def resumo_exec(r):
    s = r["resumo"]
    return [r["execucao"], r["versaoSoftware"], COMMIT_ATUAL[r["commit"]], r["shaFluxo"][:16], hora(r["inicio"]), hora(r["fim"]),
            s["aprovados"], ", ".join(s["reprovados"]) or "nenhum", s["naoAplicaveis"], s["passos"]]


CAB_EXEC = ["Execução", "Versão", "Commit", "SHA-256 de flows.json (início)", "Início (UTC)", "Fim (UTC)", "Casos aprovados", "Casos reprovados", "N/A", "Passos"]


def grafico():
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    arq = next((EV / "OQ-EXEC-02").glob("OQ-01_*.csv"))
    ls = list(csv.DictReader(arq.open(), delimiter=";"))
    t = [float(l["t_processo_s"]) / 60 for l in ls]
    col = lambda c: [float(l[c]) for l in ls]
    plt.rcParams.update({"font.family": "Carlito", "font.size": 11})
    fig, ax = plt.subplots(3, 1, figsize=(10, 7.2), sharex=True, constrained_layout=True)
    ax[0].plot(t, col("TT102_C"), color="#1c5d86", lw=1.8)
    ax[0].set_ylabel("Retorno TT-102 (°C)")
    ax[1].plot(t, col("CT101_mScm"), color="#1c5d86", lw=1.8)
    ax[1].set_ylabel("Concentração CT-101 (mS/cm)")
    ax[2].plot(t, col("FT101_Lmin"), color="#1c5d86", lw=1.8)
    ax[2].axhline(160, color="#b3261e", lw=1, ls="--")
    ax[2].text(26, 155, "mínimo 160", color="#b3261e", ha="center", va="top")
    ax[2].set_ylabel("Vazão FT-101 (L/min)")
    ax[2].set_ylim(0, 215)
    ax[2].set_xlabel("Tempo de processo (min)")
    for fase, lim in (("ALCALINA", 70), ("ACIDA", 55)):
        i = [k for k, l in enumerate(ls) if l["fase"] == fase and l["passo"] == "CONTATO"]
        for a in ax:
            a.axvspan(t[i[0]], t[i[-1]], color="#dbe7ee", zorder=0)
        ax[0].hlines(lim, t[i[0]], t[i[-1]], color="#b3261e", lw=1, ls="--")
        ax[0].text((t[i[0]] + t[i[-1]]) / 2, lim - 2, f"mínimo {lim}", color="#b3261e", ha="center", va="top")
        ax[0].text((t[i[0]] + t[i[-1]]) / 2, 88, "contato " + ("alcalino" if fase == "ALCALINA" else "ácido"), ha="center", va="top", color="#374151")
    ax[0].set_ylim(15, 90)
    for a in ax:
        a.spines[["top", "right"]].set_visible(False)
        a.margins(x=0.01)
    fig.savefig(DOCS / "imagens/tendencia_ciclo.png", dpi=130)


def relatorio_exec(cod, nome, titulo, execs, texto):
    corpo = f"## 1. Resultado\n\n{texto}\n\n" + tabela(CAB_EXEC, [resumo_exec(ler(e)) for e in execs]) + "\n" + NOTA_COMMIT + "\n"
    if cod == "OQ-002":
        corpo += "\n## 2. Ciclo nominal (OQ-01, execução 02)\n\n![Tendência do ciclo nominal](imagens/tendencia_ciclo.png)\n\nAs faixas claras marcam os períodos de contato. As linhas tracejadas são os limites mínimos da URS-001.\n"
    for k, e in enumerate(reversed(execs)):
        r = ler(e)
        corpo += f"\n## {k + (3 if cod == 'OQ-002' else 2)}. Passos da execução {e} (versão {r['versaoSoftware']})\n"
        for c in r["casos"]:
            corpo += f"\n### {e[-2:]} / {c['id']} {c['titulo']}: {c['resultado']}\n\n"
            corpo += (c["justificativa"] + "\n" if c["resultado"] == "N/A" else
                      tabela(["Passo", "Esperado", "Obtido", "Resultado", "Hora (UTC)"], [[p["n"], p["esperado"], p["obtido"], p["resultado"], p["data"][11:19]] for p in c["passos"]]))
    doc(cod, nome, titulo, corpo)


def passo(execucao, caso, n):
    c = next(c for c in ler(execucao)["casos"] if c["id"] == caso)
    return c["passos"][n - 1]


def antes_depois(lista):
    return tabela(["Passo", "Esperado", "Execução 01 (1.0.0)", "Execução 02 (1.0.1)"], [
        [f"{c}.{n}", passo("OQ-EXEC-02", c, n)["esperado"], f"{passo('OQ-EXEC-01', c, n)['resultado']}: {passo('OQ-EXEC-01', c, n)['obtido']}",
         f"{passo('OQ-EXEC-02', c, n)['resultado']}: {passo('OQ-EXEC-02', c, n)['obtido']}"] for c, n in lista])


ORIGEM = ("O desvio não foi induzido. O defeito já estava no software e apareceu primeiro na execução preliminar. "
          "A versão 1.0.0 foi mantida congelada para que a falha fosse registrada na execução formal e tratada por desvio. Em um projeto real, ela seria corrigida antes da OQ.")

DESVIOS = [
    {"cod": "DEV-001", "nome": "Pre_enxague_sem_registro", "tit": "Pré-enxágue sem registro na trilha", "classe": "Maior", "casos": [("OQ-01", 2)], "urs": "URS-01, URS-22", "origem": ORIGEM,
     "desc": "A trilha de auditoria registrou cinco das seis fases do ciclo. Faltou o início do pré-enxágue.",
     "impacto": "A fase foi executada, como mostra a tendência, mas a trilha não permitia comprovar a sequência completa. Todos os ciclos da versão 1.0.0 têm a lacuna. Não houve efeito sobre os critérios de limpeza.",
     "porques": ["A trilha não tinha o registro FASE_INICIADA do pré-enxágue.", "O registro era feito pela função de troca de fase do sequenciador.", "A primeira fase não passa por essa função, porque o comando de início define o estado inicial direto.", "A FS-001 dizia que as fases são registradas, mas não dizia que a primeira nasce em outro ponto do programa."],
     "causa": "A primeira fase começa por um caminho de código diferente, sem o registro.",
     "corr": "O comando de início passa a registrar FASE_INICIADA para o pré-enxágue.", "prev": "O caso OQ-01.2 compara a lista completa de fases em toda regressão."},
    {"cod": "DEV-002", "nome": "Falha_de_sinal_com_causa_errada", "tit": "Falha de sinal anunciada com a causa errada", "classe": "Maior", "casos": [("OQ-10", 2), ("OQ-10", 6)], "urs": "URS-14", "origem": ORIGEM,
     "desc": "TT-101 em curto gerou AL-05 (temperatura alta), e não AL-02. LT-101 rompido gerou AL-04 (nível baixo), e em curto gerou AL-09 (nível alto).",
     "impacto": "O ciclo foi retido e as saídas foram desligadas nos três casos, então a segurança foi mantida. O operador, porém, procuraria um problema de processo em vez de um instrumento com defeito. A investigação mostrou um segundo efeito: durante os 2 s do diagnóstico, TT-102 em curto (lido como mais de 120 °C) ainda contava como contato válido, e CT-102 rompido (lido abaixo de zero) contava como enxágue aprovado. São até 2 s por falha, sem mudar nenhum resultado, mas é contagem sobre sinal inválido.",
     "porques": ["O alarme de processo dispara no primeiro passo, e o de falha de sinal só depois de 2 s.", "O valor elétrico inválido era convertido para unidade de engenharia e usado como medição nesse intervalo.", "O programa só tinha dois estados para o sinal: bom ou em falha confirmada.", "A FS-001 não dizia como tratar o sinal enquanto o diagnóstico não terminava."],
     "causa": "Faltava na especificação e no programa o estado de sinal inválido ainda não confirmado.",
     "corr": "Sinal fora de 3,6 a 21 mA deixa de valer como medição já no primeiro passo: não conta tempo e não gera alarme de processo. Os intertravamentos continuam atuando de imediato sobre o valor lido.", "prev": "FS-12 revisada. OQ-10 ensaia os sete instrumentos nos dois extremos e confere o texto do alarme."},
    {"cod": "DEV-003", "nome": "Alarmes_com_ciclo_retido", "tit": "Alarme não anunciado e retomada aceita com o ciclo retido", "classe": "Maior", "casos": [("OQ-14", 4), ("OQ-14", 5)], "urs": "URS-18", "origem": ORIGEM + " O passo OQ-14.5 foi incluído no protocolo depois da análise da execução preliminar.",
     "desc": "Com o ciclo retido por outro motivo, a falha de TT-102 não gerou alarme. Em outro ensaio, a retomada foi aceita com o nível ainda em 20 L.",
     "impacto": "Na retomada com nível baixo, o intertravamento IT-02 impedia a bomba de ligar e o alarme voltava, então não houve operação a seco. A falha não anunciada bloqueava a retomada sem um alarme que explicasse o motivo.",
     "porques": ["Os alarmes só eram avaliados com o ciclo em execução.", "O nível baixo era avaliado só com a bomba em circulação, e não entrava na lista de causas que bloqueiam a retomada.", "O estado RETIDO foi tratado como parado, e não como um estado que também precisa de supervisão.", "A FS-001 não dizia quais alarmes valem em cada estado."],
     "causa": "A especificação não definia a supervisão de alarmes no estado RETIDO.",
     "corr": "AL-02, AL-05, AL-09 e AL-10 passam a ser anunciados também com o ciclo retido. Um segundo instrumento em falha gera novo AL-02. O nível baixo nas lavagens bloqueia a retomada. No enxágue, a retomada enche o tanque antes de religar a bomba.", "prev": "FS-16 revisada e passo OQ-14.6 incluído."},
    {"cod": "DEV-004", "nome": "Medicao_do_tempo_de_resposta", "tit": "Erro do método de medição do tempo de resposta", "classe": "Menor", "casos": [("OQ-10", 1), ("OQ-10", 3), ("OQ-10", 5), ("OQ-11", 4)], "urs": "URS-14, URS-15",
     "origem": "O desvio não foi induzido. Ele apareceu só na execução formal 01, porque depende do instante em que a falha é injetada.",
     "desc": "Quatro passos mostraram tempo de resposta acima do limite, entre 7,5 e 16,0 s.",
     "impacto": "Nenhum no software. O roteiro lia o tempo inicial enquanto o controlador ainda terminava um lote de até 48 passos na aceleração de 240x. Esses passos entravam na conta. A trilha da execução 01 confirma: nos três casos de falha de sinal, o alarme saiu no mesmo centésimo de segundo da injeção, o que só ocorre dentro de um lote acelerado. No caso da válvula, saiu em 3,0 s reais.",
     "porques": ["O tempo medido incluía passos de processo anteriores à falha.", "O roteiro lia o tempo antes de o lote acelerado terminar.", "A rota de ensaio não informava o instante de processo em que aplicava a falha."],
     "causa": "O método de medição não tinha sincronismo com o relógio de processo.",
     "corr": "A rota de ensaio devolve e registra o tempo de processo da injeção. O roteiro espera o lote terminar antes de injetar.", "prev": "Todos os ensaios de tempo de resposta usam a mesma função corrigida."},
]


def execucao():
    grafico()
    relatorio_exec("IQ-002", "Relatorio_IQ", "Relatório de Execução da IQ", ["IQ-EXEC-01", "IQ-EXEC-02"],
                   "A IQ foi aprovada nas duas versões, sem falha. A calibração (IQ-11) não se aplica porque os instrumentos são virtuais.")
    relatorio_exec("OQ-002", "Relatorio_OQ", "Relatório de Execução da OQ", ["OQ-EXEC-01", "OQ-EXEC-02"],
                   "A execução 01, na versão 1.0.0, reprovou 4 de 23 casos e abriu os desvios DEV-001 a DEV-004. A execução 02, na versão 1.0.1, repetiu o protocolo completo e aprovou os 23 casos.\n\nAntes delas houve uma execução preliminar para depurar os roteiros, guardada em `evidencias/PRELIMINAR/`. Ela não conta para a aprovação.\n\nA execução 02 usou quatro instâncias do Node-RED em paralelo, cada uma com a própria pasta de dados. Por isso há quatro trilhas de auditoria na evidência.")

    for v in DESVIOS:
        c = ler("OQ-EXEC-01")
        d = next(x for x in c["casos"] if x["id"] == v["casos"][0][0])
        doc(v["cod"], v["nome"], "Relatório de Desvio: " + v["tit"], f"""
## 1. Identificação

{tabela(["Execução", "Versão", "Data da falha (UTC)", "Classificação", "Requisitos", "Situação"], [["OQ-EXEC-01", c["versaoSoftware"], hora(d["passos"][v["casos"][0][1] - 1]["data"]), v["classe"], v["urs"], "Correção verificada"]])}
**Origem.** {v["origem"]}

## 2. Descrição

{v["desc"]}

## 3. Impacto

{v["impacto"]}

## 4. Investigação

""" + "\n".join(f"{i + 1}. {p}" for i, p in enumerate(v["porques"])) + f"""

**Causa raiz.** {v["causa"]}

## 5. Ações

{tabela(["Tipo", "Ação", "Referência"], [["Correção", v["corr"], "CC-001, versão 1.0.1"], ["Prevenção", v["prev"], "FS-001 e OQ-001, versão 1.1"]])}
## 6. Verificação

{antes_depois(v["casos"])}
O encerramento formal depende da assinatura da garantia da qualidade, que não existe neste projeto.
""")

    doc("CC-001", "Controle_de_Mudanca", "Controle de Mudança: versão 1.0.1", f"""
## 1. Mudança

{tabela(["De", "Para", "Motivo"], [["1.0.0", "1.0.1", "DEV-001, DEV-002, DEV-003 e DEV-004"]])}
## 2. Itens alterados

{tabela(["Item", "Alteração", "Desvio"], [
    ["src/api.js", "Registro do início do pré-enxágue. Na retomada do enxágue, enche o tanque antes de ligar a bomba", "DEV-001, DEV-003"],
    ["src/controle.js", "Sinal inválido não vale como medição. Alarmes avaliados com o ciclo retido. Nível baixo bloqueia a retomada nas lavagens", "DEV-002, DEV-003"],
    ["src/partida.js", "Valor inicial da lista de sinais anunciados", "DEV-003"],
    ["src/ensaio.js", "Informa o tempo de processo da injeção", "DEV-004"],
    ["testes/", "Medição do tempo de resposta, passo OQ-14.6 e execução em grupos paralelos", "DEV-003, DEV-004"],
    ["FS-001 e OQ-001", "Versão 1.1", "Todos"]])}
## 3. Avaliação de impacto

{tabela(["Área", "Impacto"], [
    ["Sequência e critérios de limpeza", "Contagem fica mais restritiva. Limites iguais"],
    ["Segurança", "Intertravamentos sem alteração"],
    ["Registros existentes", "Formato compatível. Os ciclos da versão 1.0.0 continuam sem o registro do pré-enxágue"],
    ["Análise de risco", "Sem modo de falha novo. R-05 e R-13 têm o controle reforçado"],
    ["Requalificação", "IQ e OQ completas, porque o sequenciador é comum a quase todos os requisitos"]])}
## 4. Resultado

{tabela(CAB_EXEC, [resumo_exec(ler("IQ-EXEC-02")), resumo_exec(ler("OQ-EXEC-02"))])}
Para ver a diferença de código: `git diff 529cb7f acaa3f5 -- simulador/src testes`.
""")

    r2 = {c["id"]: c for e in ("IQ-EXEC-02", "OQ-EXEC-02") for c in ler(e)["casos"]}
    r1 = {c["id"]: c for e in ("IQ-EXEC-01", "OQ-EXEC-01") for c in ler(e)["casos"]}
    # Todo passo reprovado na execução 01 precisa estar em algum desvio
    falhas = {(c, p["n"]) for c in r1 for p in r1[c]["passos"] if p["resultado"] == "FALHA"}
    assert falhas == {x for v in DESVIOS for x in v["casos"]}, falhas
    rtm = []
    for u in D["urs"]:
        fs = [f[0] for f in D["fs"] if u[0] in f[3]]
        ri = [f[0] for f in D["fmea"] if u[0] in f[5].split()]
        en = [c["id"] for k in ("iq", "oq") for c in CASOS[k] if u[0] in c["urs"]]
        apl = [e for e in en if r2[e]["resultado"] != "N/A"]
        dv = [v["cod"] for v in DESVIOS if u[0] in v["urs"]]
        ok = all(r2[e]["resultado"] == "APROVADO" for e in apl) and apl
        pr = "Com falha" if dv else "Aprovado"
        assert fs and apl, u[0]
        rtm.append([u[0], u[2], u[3], fs, ri, en, pr, dv, "Atendido" if ok else "Não atendido"])
    (DOCS / "dados/rtm.json").write_text(json.dumps(rtm, ensure_ascii=False, indent=1) + "\n")
    j = lambda l: ", ".join(l) or "nenhum"
    aten = sum(x[8] == "Atendido" for x in rtm)
    doc("RTM-001", "Matriz_de_Rastreabilidade", "Matriz de Rastreabilidade", f"""
## 1. Cobertura

{aten} de {len(rtm)} requisitos atendidos na versão 1.0.1. Todo requisito tem função e ensaio. A matriz é gerada a partir dos dados dos documentos e das evidências, e a geração para se um requisito ficar sem função ou sem ensaio.

A coluna Execução 01 indica falha nos requisitos afetados por um desvio. O DEV-004 foi erro do método de ensaio, e não do software. Os nove passos reprovados estão todos cobertos por um desvio.

## 2. Matriz

{tabela(["Requisito", "Descrição", "Criticidade", "Função", "Risco", "Ensaios", "Execução 01 (1.0.0)", "Desvio", "Situação na 1.0.1"], [[x[0], x[1], x[2], j(x[3]), j(x[4]), j(x[5]), x[6], j(x[7]), x[8]] for x in rtm])}
## 3. Risco e ensaio

{tabela(["Risco", "Modo de falha", "RPN inicial", "Ensaios", "Resultado na 1.0.1", "RPN residual"], [[f[0], f[2], rpn(f), f[10].replace(" OQ", ", OQ").replace(" IQ", ", IQ"), "Aprovado" if f[10][:2] in ("OQ", "IQ") and all(r2[c]["resultado"] == "APROVADO" for c in f[10].split()) else "Não ensaiado", rpn(f, True)] for f in D["fmea"]])}""")

    doc("RV-001", "Relatorio_de_Validacao", "Relatório Final de Validação", f"""
## 1. Conclusão

A versão 1.0.1 do skid CIP simulado atende a {aten} dos {len(rtm)} requisitos da URS-001. A IQ e a OQ completas foram repetidas nessa versão e não têm falha aberta. O sistema serve ao uso definido no PV-001, que é demonstração. Ele não está liberado para uso GMP.

## 2. O que foi executado

{tabela(CAB_EXEC, [resumo_exec(ler(e)) for e in ("IQ-EXEC-01", "OQ-EXEC-01", "IQ-EXEC-02", "OQ-EXEC-02")])}
## 3. Desvios

{tabela(["Desvio", "Descrição", "Classificação", "Origem", "Situação"], [[v["cod"], v["tit"], v["classe"], "Software" if v["cod"] != "DEV-004" else "Método de ensaio", "Correção verificada na execução 02"] for v in DESVIOS])}
Nenhum desvio foi induzido.

## 4. Riscos

Dos {len(D["fmea"])} modos de falha, {sum(rpn(f, True) <= 20 for f in D["fmea"])} ficaram dentro da meta residual. R-06, desvio de calibração, continua acima dela e é aceito só no simulador.

## 5. Limitações

- O processo é um modelo matemático. O pacote mostra o método de qualificação, e não a eficácia de uma limpeza.
- Não houve revisão independente. Protocolos, execução e relatórios não passaram por uma unidade da qualidade.
- Os campos de assinatura estão vazios de propósito.
- PQ, calibração, treinamento, procedimentos operacionais e revisão periódica não fazem parte do escopo.
- A âncora da trilha de auditoria fica no mesmo disco da trilha (FS-001, seção 9).

## 6. Condições para uma aplicação real

1. Definir os parâmetros do ciclo pelo desenvolvimento e pela validação de limpeza.
2. Usar controlador industrial e instrumentos calibrados, com PQ em condições de rotina.
3. Guardar a trilha de auditoria em servidor separado, com cópia programada.
4. Submeter o pacote à revisão e à aprovação das funções previstas no PV-001.
""")
