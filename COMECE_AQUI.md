# Comece aqui

Primeira vez por aqui? Calma, você não precisa entender o projeto inteiro para ver ele funcionando. São três níveis. Cada um funciona sozinho, e você para no que quiser.

| Nível | Tempo | Precisa de | O que você vê |
|---|---|---|---|
| 1. Seguir uma falha | 5 min | Só o navegador | Um defeito achado no teste, corrigido e testado de novo |
| 2. Ligar o skid | 10 min | Node.js 22 | A tela do skid lavando um tanque, com o tempo acelerado |
| 3. Repetir os ensaios | 10 min | Node.js 22 e Google Chrome | IQ e OQ rodando sozinhas e gravando a evidência |

**Duas palavras antes.** CIP é a limpeza de um equipamento sem desmontar: água, soda, água, ácido, água. Qualificar é provar, com documento e teste, que o sistema faz o que foi pedido. O skid aqui é simulado e o processo não tem uso GMP.

## Nível 1. Seguir uma falha

Abra nesta ordem:

1. [DEV-002](docs/DEV-002_Falha_de_sinal_com_causa_errada.md). O teste derrubou um sinal, e o sistema apontou a causa errada. O documento vai da falha à causa raiz, à correção e ao reteste.
2. [CC-001](docs/CC-001_Controle_de_Mudanca.md). A mudança no software que corrigiu o defeito.
3. [RTM-001](docs/RTM-001_Matriz_de_Rastreabilidade.md). A matriz que liga cada requisito ao risco, ao teste e ao resultado.

Se você só tem tempo para um documento, fique com o primeiro.

**Como ler as siglas**

| Sigla | O que responde |
|---|---|
| URS | O que o usuário precisa? |
| FS | Como o sistema vai fazer isso? |
| FMEA | O que pode dar errado e quanto importa? |
| IQ | Está instalado como deveria? |
| OQ | Funciona como deveria, inclusive quando algo falha? |
| DEV | O que saiu diferente do esperado e o que foi feito? |
| CC | O que mudou no software e por quê? |

## Nível 2. Ligar o skid

1. Instale o Node.js 22 (22.9 ou mais novo, na linha 22) em [nodejs.org](https://nodejs.org/en/download).
2. Baixe o projeto. Quem usa Git faz `git clone https://github.com/MandyFreire/skid-cip-cqv.git`. Quem não usa clica em **Code** e depois em **Download ZIP** aqui no GitHub, e descompacta.
3. Abra um terminal na pasta do projeto e prepare o simulador:

   ```
   cd simulador
   npm ci
   npm run usuarios
   ```

   O último comando mostra a senha de cada usuário **uma única vez**. Copie a do `operador1`.

4. Ligue com o tempo 60 vezes mais rápido:

   Windows (PowerShell)
   ```
   $env:CIP_ACELERACAO=60
   npm start
   ```

   Mac ou Linux
   ```
   CIP_ACELERACAO=60 npm start
   ```

5. Abra http://127.0.0.1:1880, entre como `operador1`, preencha o equipamento (`TQ-201`) e o lote anterior (qualquer texto, como `SIM-0001`) e clique em **Iniciar ciclo**.

Um ciclo de cerca de 66 minutos passa em pouco mais de 1 minuto. Repare na lavagem alcalina: o tempo de contato só vale enquanto temperatura, concentração e vazão estão dentro da faixa.

Para desligar, aperte `Ctrl+C` no terminal.

## Nível 3. Repetir os ensaios

Com o skid do nível 2 desligado, volte à pasta do projeto e rode:

```
cd testes
npm ci
node executar.js iq --exec MINHA-IQ
node executar.js oq --exec MINHA-OQ
```

A OQ leva cerca de 3 minutos e abre o Google Chrome sozinha, sem janela. O resultado fica em `evidencias/MINHA-OQ/resultado.json`. A evidência nunca é sobrescrita, então use outro nome para rodar de novo.

O programa procura o Chrome em `/usr/bin/google-chrome`. Se o seu estiver em outro lugar, informe antes de rodar a OQ. No Windows costuma ser:

```
$env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

## Deu ruim?

| Sintoma | O que fazer |
|---|---|
| Perdi a senha do `operador1` | Desligue o skid, apague a pasta `simulador/dados` e rode `npm run usuarios` de novo. Os ciclos que você rodou também são apagados |
| Porta 1880 em uso | Outro Node-RED está aberto. Feche e tente de novo |
| "já existe. Evidência não é sobrescrita" | Troque o nome depois de `--exec` |
| O PowerShell bloqueia o `npm` ou o `npx` | Rode uma vez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` e tente de novo |

## Por onde seguir

- [README.md](README.md), com todos os documentos e o resultado de cada execução
- [URS-001](docs/URS-001_Requisitos_do_Usuario.md), os 28 requisitos de onde tudo parte
- [RV-001](docs/RV-001_Relatorio_de_Validacao.md), a conclusão e as limitações
