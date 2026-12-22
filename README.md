# Site da ControlRR

## Pastas
1. `source/inicio.html`: a fonte de verdade da página (v75, empresas de obra). O site anterior, de loja e comércio, está em `arquivo/v74-loja/`.
2. `site/`: versão publicável, gerada pelo build. É o que o Netlify publica.
3. `config/contato.json`: WhatsApp (só números, com 55 e DDD) e link da agenda. Vazio esconde o botão.
4. `scripts/build.js`: gera `site/index.html`, `site/assets/app.js` e `site/assets/contato.js`.
5. `tests/run.js`: testes automáticos.

## Ver o site
1. Endereço único, sempre a versão mais recente: https://ranyerodrigues.github.io/controlrr-site/
2. O que mudou em cada versão: https://github.com/ranyerodrigues/controlrr-site/commits/main (clique numa linha para ver o que saiu em vermelho e o que entrou em verde).
3. Toda mudança vai direto para a main. Só é publicada se os testes passarem; se falhar, o endereço continua com a versão anterior.
4. Para desfazer uma mudança: abrir a mudança no histórico e reverter.

## O que os testes conferem
1. Nenhum erro de JavaScript nas quatro páginas.
2. Nenhum bloqueio da política de segurança e nenhuma chamada para sites externos.
3. Fontes Manrope e Inter carregadas do próprio site.
4. Sem a conta em 5 passos: nenhum link para `#conta`; o `simulador.html` antigo leva para as entregas.
5. Custo e preço: os três produtos somam R$ 50.000 de vendas e R$ 4.500 de lucro, como no exemplo do site; o pote do Produto A fecha em 100% (44 + 32 + 9 + 15).
6. Celular de 375 e 390 px sem rolagem lateral.
7. Links e formulário relativos e política de segurança por `<meta>` (o site roda dentro de /controlrr-site/ no GitHub Pages).
8. No GitHub Pages, o formulário não envia para o nada: avisa e mostra outro canal.
9. "Pular para o conteúdo", chamada no meio da página e Instagram como link.
10. Entregas em abas (clique e teclado), escada estática, relatório no topo e só cores da paleta.
11. Aviso (não reprova) enquanto o site estiver com noindex.

## Rodar no computador
`npm install`, `npx playwright install chromium`, `npm run build`, `npm test`.
