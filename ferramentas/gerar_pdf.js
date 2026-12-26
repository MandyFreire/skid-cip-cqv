// Converte docs/*.md em pdf/*.pdf. Usa pandoc e o Chrome.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const raiz = path.join(__dirname, '..');
const pptr = require(path.join(raiz, 'testes/node_modules/puppeteer-core'));
const css = `body{font:10.5pt/1.45 Carlito,Calibri,Arial,sans-serif;color:#1f2937;margin:0}h1{font-size:20pt;color:#134b6b;margin:0 0 10pt}h2{font-size:14pt;color:#134b6b;margin:18pt 0 6pt;break-after:avoid}h3{font-size:11.5pt;margin:12pt 0 4pt;break-after:avoid}
table{border-collapse:collapse;width:100%;margin:6pt 0 10pt;font-size:9pt}th{background:#134b6b;color:#fff;text-align:left}th,td{border:1px solid #b8c2c8;padding:3.5pt 5pt;vertical-align:top;overflow-wrap:break-word}tr{break-inside:avoid}thead{display:table-header-group}
blockquote{margin:8pt 0;padding:6pt 10pt;background:#eef3f6;border-left:3pt solid #134b6b}blockquote p{margin:0}img{max-width:100%;max-height:150mm;display:block;margin:auto}figcaption{font-size:9pt;text-align:center;color:#4b5563}figure{margin:6pt 0;break-inside:avoid}code{font-size:9pt}#aprovação+table td{height:20pt}
td:first-child,th{overflow-wrap:normal}td:first-child{white-space:nowrap}.livre td:first-child{white-space:normal}`;
(async () => {
  fs.mkdirSync(path.join(raiz, 'pdf'), { recursive: true });
  const nav = await pptr.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  for (const f of fs.readdirSync(path.join(raiz, 'docs')).filter((x) => x.endsWith('.md'))) {
    const nome = f.slice(0, -3), cod = nome.split('_')[0];
    // Remove as larguras proporcionais aos hifens para o navegador ajustar as colunas ao conteúdo
    const corpo = execFileSync('pandoc', ['-f', 'gfm+implicit_figures', '-t', 'html5', path.join(raiz, 'docs', f)]).toString().replace(/<colgroup>[\s\S]*?<\/colgroup>/g, '').replace(/<table>([\s\S]*?)<\/table>/g, (t) => (/<tr>\s*<td>[^<]{22,}/.test(t) ? t.replace('<table', '<table class="livre"') : t));
    const tmp = path.join(raiz, 'docs', `.${nome}.html`);
    fs.writeFileSync(tmp, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>${nome.replace(/_/g, ' ')}</title><style>${css}</style><body>${corpo}</body></html>`);
    const pg = await nav.newPage(); await pg.goto('file://' + tmp, { waitUntil: 'load' });
    const barra = (e, d) => `<div style="font:8pt Carlito,Arial;color:#4b5563;width:100%;padding:0 14mm;display:flex;justify-content:space-between"><span>${e}</span><span>${d}</span></div>`;
    await pg.pdf({ path: path.join(raiz, 'pdf', nome + '.pdf'), format: 'A4', landscape: /^(RA|RTM)-/.test(cod), printBackground: true, displayHeaderFooter: true, margin: { top: '18mm', bottom: '16mm', left: '14mm', right: '14mm' },
      headerTemplate: barra('Skid CIP simulado', cod), footerTemplate: barra('Projeto simulado, sem uso GMP', 'Página <span class="pageNumber"></span> de <span class="totalPages"></span>') });
    await pg.close(); fs.unlinkSync(tmp);
  }
  await nav.close();
})();
