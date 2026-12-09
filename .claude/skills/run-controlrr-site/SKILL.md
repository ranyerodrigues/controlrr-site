---
name: run-controlrr-site
description: Run, build, test, screenshot and drive the ControlRR one-page site (controlrr.com.br) locally. Use when asked to run the site, take a screenshot of a section (desktop or mobile), check a calculator (Seu mínimo, preço de venda, previsto x realizado), click a tab, or confirm a change works in the real page before publishing.
---

# Run: site da ControlRR

Site estático de uma página. A fonte é `source/Main.dc.html`; `npm run build` gera `site/index.html`. O driver `.claude/skills/run-controlrr-site/driver.mjs` serve a pasta `site/` num servidor local e controla o Chromium pelo Playwright do projeto: preenche campos, clica, lê textos e tira capturas. Todos os caminhos abaixo partem da raiz do repositório.

## Pré-requisitos

Node 22 e `npm install` (traz o Playwright 1.63). O Chromium já vem no container; não rode `playwright install`.

## Build

```bash
npm run build
```

Imprime `ok <bytes>`. O driver serve `site/`, então depois de editar `source/` rode o build de novo, ou a captura mostra a versão antiga.

## Run (caminho do agente): o driver

Os passos rodam na ordem em que aparecem na linha de comando:

```bash
node .claude/skills/run-controlrr-site/driver.mjs \
  --shot /tmp/run/topo.png \
  --text '#minimo [data-mn="pe"]' \
  --fill '#minimo [data-mn="v"]=30000' \
  --text '#minimo [data-mn="st"]' \
  --sel '#minimo' --shot /tmp/run/minimo.png \
  --click '#tb-3' \
  --sel '#entregas' --shot /tmp/run/entregas.png
```

Saída esperada: `text #minimo [data-mn="pe"] => R$ 39.024`, depois `=> Faltam R$ 9.024 por mês: hoje o mês fecha no prejuízo.`, e por fim `sem erros de JavaScript`. O código de saída é 1 se a página lançar erro de JavaScript.

| Opção | O que faz |
|---|---|
| `--page privacidade.html` | outra página (padrão `index.html`) |
| `--mobile` | 390x844, escala 2, toque |
| `--motion` | liga as animações (o padrão é `prefers-reduced-motion`) |
| `--fill 'seletor=valor'` | preenche um campo; divide no último `=` |
| `--click 'seletor'` / `--key 'ArrowRight'` | clica / aperta uma tecla |
| `--text 'seletor'` | imprime o texto visível do elemento |
| `--sel 'seletor'` antes de `--shot` | a próxima captura é só desse elemento |
| `--shot arquivo.png` | captura a tela (`--full` para a página inteira) |
| `--serve --port 8090` | só serve `site/` em `http://localhost:8090` até Ctrl-C |

Os seletores úteis são as seções `#topo #problema #minimo #servicos #entregas #como #sobre #contato`, as abas `#tb-1..3`, os painéis `#en-1..3` e as contas `#minimo [data-mn=v|f|c|pe|st|co|wa]`, `#fp [data-fp=...]`, `#pr`, `#et`.

Celular:

```bash
node .claude/skills/run-controlrr-site/driver.mjs --mobile --shot /tmp/run/mobile-topo.png
```

## Testes

```bash
npm test
```

Termina com `Todos os testes passaram.`. Pela regra do projeto, não faça commit se aparecer alguma linha `FALHOU`. As capturas dos testes ficam em `test-results/`, que o git ignora.

## Gotchas

1. O `--fill` divide no **último** `=`, porque os seletores do site usam atributos (`[data-mn="v"]`). A primeira versão dividia no primeiro `=` e o Playwright reclamava de `Unexpected token "" while parsing css selector "#minimo [data-mn"`.
2. A captura de um elemento com `--sel` pode trazer o botão flutuante "Fale no WhatsApp" (posição fixa) por cima do canto inferior direito. Isso é o site real, não um defeito da captura.
3. As animações ficam desligadas por padrão, como nos testes. Use `--motion` só para ver o pote e os números do topo flutuando; capturas com movimento variam de uma execução para outra.
4. O driver bloqueia qualquer pedido para fora do servidor local e lista o que bloqueou. O site não deve chamar nada externo; o teste reprova se chamar.
5. `site/index.html` é gerado. Edite `source/Main.dc.html` (e `source/Mobile.dc.html`, que importa o Main) e rode `npm run build`.
6. O driver não aplica o cabeçalho CSP de `site/_headers`. Para conferir a política de segurança, use `npm test`, que aplica.

## Troubleshooting

1. `page.fill: Unexpected token "" while parsing css selector`: o driver está desatualizado; ele precisa dividir em `lastIndexOf('=')`.
2. A captura mostra o texto antigo: faltou `npm run build` depois de editar `source/`.
