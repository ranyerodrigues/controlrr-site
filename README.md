# Site da ControlRR

## Pastas
1. `source/`: canvas do site (Main.dc.html e Mobile.dc.html), a fonte de verdade.
2. `site/`: versão publicável, gerada pelo build. É o que o Netlify publica.
3. `config/contato.json`: WhatsApp (só números, com 55 e DDD) e link da agenda. Vazio esconde o botão.
4. `scripts/build.js`: gera `site/index.html`, `site/assets/app.js` e `site/assets/contato.js`.
5. `tests/run.js`: testes automáticos.

## Ver o site funcionando
1. Site atual (main): https://ranyerodrigues.github.io/controlrr-site/
1a. Prévias em análise (uma por branch): https://ranyerodrigues.github.io/controlrr-site/previa/
1b. Tudo atualiza sozinho depois que os testes passam.
2. Fica visível para quem tiver o link; o noindex mantém fora do Google.

## Fluxo para publicar
1. Toda mudança entra numa branch nova e vira um pull request.
2. O GitHub roda os testes sozinho (aba Actions). As capturas de tela ficam no item "capturas" de cada execução.
3. O Netlify cria um endereço de prévia para o pull request. Conferir no computador e no celular.
4. Testes verdes e prévia aprovada: fazer o merge na main. A main publica no domínio oficial.

## O que os testes conferem
1. Nenhum erro de JavaScript nas quatro páginas.
2. Nenhum bloqueio da política de segurança e nenhuma chamada para sites externos.
3. Fontes Manrope e Inter carregadas do próprio site.
4. Contas do simulador com valores conferidos à mão (R$ 4.400; −R$ 10.000; −R$ 5.200; janeiro −R$ 2.512).
5. Composição do preço no topo fechando em 100% · R$ 18,43.
6. Celular de 375 e 390 px sem rolagem lateral.
7. Aviso (não reprova) enquanto o site estiver com noindex.

## Rodar no computador
`npm install`, `npx playwright install chromium`, `npm run build`, `npm test`.
