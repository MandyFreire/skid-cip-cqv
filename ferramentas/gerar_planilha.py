"""Gera planilhas/Rastreabilidade_e_FMEA.xlsx a partir dos mesmos dados dos documentos."""
import json

from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table, TableStyleInfo

from gerar_docs import D, DOCS, RAIZ
from relatorios import DESVIOS, ler

ESC, MED, SUAVE = "047857", "10B981", "ECFDF5"
fonte = lambda **k: Font(name="Calibri", **{"size": 11, **k})
fundo = lambda c: PatternFill("solid", fgColor=c, bgColor=c)
borda = Border(*[Side(style="thin", color="D1D5DB")] * 4)
CORES = {"ok": ("D1FAE5", "065F46"), "at": ("FEF3C7", "92400E"), "ru": ("FEE2E2", "991B1B")}
wb = Workbook()


def aba(nome, cab, linhas, larg, status=()):
    ws = wb.create_sheet(nome)
    ws.append(cab)
    for l in linhas:
        ws.append(l)
    for row in ws.iter_rows():
        for c in row:
            c.font = fonte(); c.border = borda; c.alignment = Alignment(vertical="top", wrap_text=True)
    for i, w in enumerate(larg, 1):
        ws.column_dimensions[L(i)].width = w
        c = ws.cell(1, i); c.font = fonte(bold=True, color="FFFFFF"); c.fill = fundo(ESC); c.alignment = Alignment(vertical="center", wrap_text=True)
    ws.row_dimensions[1].height = 32
    t = Table(displayName="T_" + nome.replace(" ", "_"), ref=f"A1:{L(len(cab))}{len(linhas) + 1}")
    t.tableStyleInfo = TableStyleInfo(name="TableStyleLight1", showRowStripes=False)
    ws.add_table(t); ws.freeze_panes = "B2"; ws.sheet_view.showGridLines = False
    for col, valores in status:
        for v, k in valores.items():
            ws.conditional_formatting.add(f"{col}2:{col}{len(linhas) + 1}", CellIsRule(operator="equal", formula=[f'"{v}"'], fill=fundo(CORES[k][0]), font=Font(color=CORES[k][1], bold=True)))
    ws.page_setup.orientation = "landscape"; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True
    return ws


wb.active.title = "Dashboard"
d = wb.active
rtm = json.loads((DOCS / "dados/rtm.json").read_text())
j = lambda l: ", ".join(l) or "nenhum"
nR, nF = len(rtm) + 1, len(D["fmea"]) + 1
w = aba("Rastreabilidade", ["Requisito", "Descrição", "Criticidade", "Função", "Risco", "Ensaios", "Execução 01", "Desvio", "Situação na 1.0.1"],
        [[x[0], x[1], x[2], j(x[3]), j(x[4]), j(x[5]), x[6], j(x[7]), x[8]] for x in rtm], [11, 70, 12, 14, 18, 24, 14, 18, 18],
        [("G", {"Aprovado": "ok", "Com falha": "ru"}), ("I", {"Atendido": "ok", "Não atendido": "ru"})])
dv = DataValidation(type="list", formula1="Listas!$A$2:$A$4", allow_blank=False); w.add_data_validation(dv); dv.add(f"I2:I{nR}")
f = aba("FMEA", ["ID", "Função", "Modo de falha", "Efeito", "Causa", "Requisitos", "S", "O", "D", "RPN", "Nível", "Controle", "Ensaio", "O residual", "D residual", "RPN residual", "Decisão"],
        [[r[0], r[1], r[2], r[3], r[4], r[5].replace(" ", ", "), r[6], r[7], r[8], f"=G{i}*H{i}*I{i}", f'=IF(OR(G{i}=5,J{i}>=Listas!$E$2),"Alto","Médio")', r[9], r[10] if r[10].startswith("Fora") else r[10].replace(" ", ", "), r[11], r[12],
          f"=G{i}*N{i}*O{i}", f'=IF(P{i}<=Listas!$E$3,"Aceito","Só no simulador")'] for i, r in enumerate(D["fmea"], 2)],
        [7, 16, 32, 30, 28, 16, 5, 5, 5, 7, 9, 38, 20, 9, 9, 10, 16], [("K", {"Alto": "ru", "Médio": "at"}), ("Q", {"Aceito": "ok", "Só no simulador": "at"})])
n = DataValidation(type="whole", operator="between", formula1="1", formula2="5"); f.add_data_validation(n); n.add(f"G2:I{nF}"); n.add(f"N2:O{nF}")
ens = []
for e in ("IQ-EXEC-01", "OQ-EXEC-01", "IQ-EXEC-02", "OQ-EXEC-02"):
    r = ler(e)
    ens += [[f"{c['id']}.{p['n']}", e, r["versaoSoftware"], c["titulo"], p["acao"], p["esperado"], p["obtido"], p["resultado"], p["data"][:19].replace("T", " ")] for c in r["casos"] for p in c["passos"]]
aba("Ensaios", ["Passo", "Execução", "Versão", "Caso", "Ação", "Esperado", "Obtido", "Resultado", "Hora (UTC)"], ens, [11, 13, 9, 30, 45, 40, 50, 11, 19], [("H", {"PASSA": "ok", "FALHA": "ru"})])
aba("Desvios", ["Desvio", "Título", "Classificação", "Requisitos", "Causa raiz", "Correção", "Situação"], [[v["cod"], v["tit"], v["classe"], v["urs"], v["causa"], v["corr"], "Correção verificada"] for v in DESVIOS], [11, 34, 14, 18, 44, 60, 20], [("G", {"Correção verificada": "ok"})])
ls = wb.create_sheet("Listas")
for c, v in {"A1": "Situação", "A2": "Atendido", "A3": "Não atendido", "A4": "Em análise", "D1": "Limite", "E1": "Valor", "D2": "RPN que exige controle", "E2": 30, "D3": "RPN residual máximo", "E3": 20}.items():
    ls[c] = v; ls[c].font = fonte(bold=c[1] == "1", color="FFFFFF" if c[1] == "1" else "374151")
    if c[1] == "1": ls[c].fill = fundo(ESC)
ls.column_dimensions["A"].width = 18; ls.column_dimensions["D"].width = 26

d.sheet_view.showGridLines = False
for i in range(1, 13): d.column_dimensions[L(i)].width = 15
d["A1"] = "Skid CIP simulado: rastreabilidade e risco"; d["A1"].font = fonte(size=18, bold=True, color=ESC)
d["A2"] = "Projeto de portfólio com processo simulado, sem uso GMP"; d["A2"].font = fonte(color="374151")
kp = [("Requisitos atendidos", f'=COUNTIF(Rastreabilidade!I2:I{nR},"Atendido")&" de "&COUNTA(Rastreabilidade!A2:A{nR})'),
      ("Passos aprovados (versão 1.0.1)", f'=COUNTIFS(Ensaios!C2:C{len(ens)+1},"1.0.1",Ensaios!H2:H{len(ens)+1},"PASSA")&" de "&COUNTIF(Ensaios!C2:C{len(ens)+1},"1.0.1")'),
      ("Passos com falha (versão 1.0.0)", f'=COUNTIFS(Ensaios!C2:C{len(ens)+1},"1.0.0",Ensaios!H2:H{len(ens)+1},"FALHA")'),
      ("Riscos na meta residual", f'=COUNTIF(FMEA!Q2:Q{nF},"Aceito")&" de "&COUNTA(FMEA!A2:A{nF})')]
for k, (r, v) in enumerate(kp):
    c = 1 + k * 3
    for a, b in ((4, 4), (5, 6)): d.merge_cells(start_row=a, end_row=b, start_column=c, end_column=c + 1)
    d.cell(4, c, r).font = fonte(color="374151"); d.cell(5, c, v).font = fonte(size=22, bold=True, color=ESC)
    for a in (4, 5, 6):
        for q in (c, c + 1): d.cell(a, q).fill = fundo(SUAVE); d.cell(a, q).alignment = Alignment(horizontal="center", vertical="center")
ins = [f'=IF(COUNTIF(Rastreabilidade!I2:I{nR},"Atendido")=COUNTA(Rastreabilidade!A2:A{nR}),"Todos os requisitos foram atendidos na versão 1.0.1.","Há requisitos sem atendimento na versão 1.0.1.")',
       f'="Requisitos ligados a algum desvio: "&COUNTIF(Rastreabilidade!H2:H{nR},"DEV*")&". Desvios registrados: "&COUNTA(Desvios!A2:A{len(DESVIOS)+1})&"."',
       f'="A soma dos RPN caiu de "&SUM(FMEA!J2:J{nF})&" para "&SUM(FMEA!P2:P{nF})&" com os controles."',
       f'="Maior RPN residual: "&MAX(FMEA!P2:P{nF})&", no risco "&INDEX(FMEA!A2:A{nF},MATCH(MAX(FMEA!P2:P{nF}),FMEA!P2:P{nF},0))&" ("&LOWER(INDEX(FMEA!C2:C{nF},MATCH(MAX(FMEA!P2:P{nF}),FMEA!P2:P{nF},0)))&")."']
d["A8"] = "Leitura"; d["A8"].font = fonte(size=14, bold=True, color=ESC)
for i, x in enumerate(ins, 9): d.cell(i, 1, x).font = fonte()
g = BarChart(); g.type = "col"; g.height, g.width = 8.5, 30; g.title = "RPN por risco, antes e depois dos controles"
for col, cor in ((10, "9CA3AF"), (16, MED)):
    g.add_data(Reference(wb["FMEA"], min_col=col, min_row=1, max_row=nF), titles_from_data=True); g.series[-1].graphicalProperties.solidFill = cor
g.set_categories(Reference(wb["FMEA"], min_col=1, min_row=2, max_row=nF))
g.x_axis.delete = g.y_axis.delete = False; g.legend.position = "b"; g.gapWidth = 60
d.add_chart(g, "A14")
d.page_setup.orientation = "landscape"; d.page_setup.fitToWidth = 1; d.sheet_properties.pageSetUpPr.fitToPage = True
(RAIZ / "planilhas").mkdir(exist_ok=True)
wb.save(RAIZ / "planilhas/Rastreabilidade_e_FMEA.xlsx")
