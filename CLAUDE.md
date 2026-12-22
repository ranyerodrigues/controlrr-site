# ControlRR · site

Site de uma página da ControlRR, consultoria de gestão de custos para pequenas e médias empresas, conduzida só pelo Ranye. Responda em português, direto, sem emojis, listas numeradas (nunca hífen como marcador).

## Fluxo (versão única)
1. Endereço oficial: https://controlrr.com.br (Netlify, publicação manual: o Ranye arrasta a pasta `site/` em Deploys; o Netlify não está ligado ao repositório). O GitHub Pages (https://ranyerodrigues.github.io/controlrr-site/) é cópia, com canonical para o domínio. Mudança aprovada vai para `main`; para chegar ao domínio, entregue a pasta `site/` em zip. Nunca edite o site direto no Netlify: toda mudança passa pelo repositório antes do zip (em 22/12 o ar estava à frente do repositório e foi preciso sincronizar na v74). Antes de gerar zip, compare o build com https://controlrr.com.br. O DNS fica no Netlify; o registro TXT google-site-verification (Search Console) nunca pode ser apagado.
2. Fonte: `source/Main.dc.html` (computador) e `source/Mobile.dc.html` (importa o Main). CSS novo entra nos dois arquivos, no fim do `<style>`, com marcador `/* vNN: descrição */`.
3. Build: `npm run build` gera `site/index.html`. O build recusa endereço externo (http/https) no cabeçalho.
4. Testes: `npm test` (Playwright). Nunca faça commit com falha: rode os testes e só faça commit se não houver nenhum `FALHOU`.
5. CI: `testes.yml` roda a cada push; `publicar.yml` publica `site/` no GitHub Pages quando os testes passam. O Pages leva até 10 minutos; peça Ctrl+Shift+R.
6. Antes de publicar mudança visual, mostre imagem ou vídeo de antes e depois e espere aprovação.
7. Toda decisão final vai para o vault do Obsidian do Ranye (Registro de decisões e Site ControlRR). Se o vault não estiver acessível nesta sessão, entregue o texto da decisão pronto para colar.

## Técnico
1. CSP só permite scripts do próprio site: se um dia entrar biblioteca de terceiros, ela fica em `site/assets`. Hoje não há nenhuma. O GitHub Pages ignora `site/_headers`; por isso o build copia a mesma política para um `<meta>` em cada página (sem `frame-ancestors`).
2. `site/assets/efeitos.js` e `site/assets/movimento.js`/`.css` (v71, site animado aprovado pelo Ranye): o topo mostra as notas do mês se organizando na conta (v69, botão "Embaralhar de novo"); as abas de O que você recebe mostram o serviço acontecendo (v70: potes enchem, desvios acendem); as seções entram ao rolar, os títulos acendem palavra por palavra, Como funciona é escuro com os passos acendendo, barra de leitura no alto, menu troca de contraste, escada sobe com a rolagem, luz e brilho seguem o mouse. `?movimento=0` desliga a camada do movimento.js para comparar. Sem rolagem forçada e sem título h1 por palavra. Tudo desligado com `prefers-reduced-motion`; o conteúdo precisa ficar 100% visível ao chegar na tela (o teste confere).
3. `site/assets/conta.js`: seu mínimo (`#minimo`, `data-mn`; o botão leva os números ao WhatsApp só se a pessoa clicar), formação do preço de venda em duas partes: preço para atingir a meta (`#fp`, `data-fp`; preço = custo ÷ (1 − estrutura − impostos − meta)) e desconto fora do plano (`#fd`, `data-fd`; desconto e volume a mais, com a estrutura do Produto A fixa em R$ 6.400), entregas em três abas nomeadas por itens dos serviços (`#tb-1..3` e `#en-1..3`, setas do teclado; a aba Relatório do mês saiu na v58), previsto x realizado (`#pr`, `data-pr`; seis custos de abril com desvio e um limite de aviso, padrão 5%; a aba de estoque saiu na v57 por não estar nos serviços) e custo e preço em três potes do tamanho do preço (`#et`, `data-et`; controle do preço da promoção do B, estrutura fixa em 32% do preço). Nada é enviado; tudo roda no navegador.
4. `site/assets/navegacao.js` (v72): menu do celular (`#hd-mob-btn`, até 1060px) e guia de quem chega por link do Instagram (`#imersao`). Lê só o endereço: `?aba=minimo|preco|desconto|pote|desvio` abre a aba certa; `?origem=` e `?utm_content=` mostram o guia e acrescentam `[Origem: ig/reel-pote]` na mensagem do WhatsApp (`window.CRR_ORIGEM`, também usada pelo botão do Seu mínimo). Sem cookie, sem pixel, nada guardado.
5. Contato (WhatsApp e agenda) em `config/contato.json`. Desde a v56 o site não tem formulário: o contato é por WhatsApp (`#c-wa`, escondido se o número estiver vazio) e Instagram (@controlrr.consultoria), e a proposta vai por e-mail. Com agenda configurada, aparece o botão "Agendar conversa grátis". O endereço usado na prévia de compartilhamento fica em `SITE_URL`, no `scripts/build.js`.

## Estrutura da página (v46)
1. Topo (frase, botão, pote em 3D com os números do relatório suspensos em volta) · Problema (escada estática) · Seu mínimo (3 perguntas, 1 resposta) · Serviços (01 custos, principal; 02 preços e rentabilidade; 5 e 6 itens) · O que você recebe (3 exemplos com nomes dos serviços: formação do preço de venda, rentabilidade por produto, previsto x realizado) · chamada · Como funciona (diagnóstico, acompanhamento, valor) · Quem conduz (na voz da ControlRR: método, credenciais 11+ anos / 4 setores / 2 países e o método traduzido de grandes projetos para o seu negócio) e perguntas · Contato (WhatsApp e Instagram, sem formulário; e-mail controlrr.consultoria@gmail.com como alternativa; a proposta é formalizada por e-mail). Em Quem conduz, desde a v72: cartão com o mascote e três desvios comuns (sem dizer que são estatística de clientes).
2. Cada número e promessa aparece uma vez no lugar certo; os números suspensos do topo saem do mesmo exemplo das abas.

## Exemplo (os números precisam bater em todo o site)
1. Faturamento R$ 50.000; variáveis 50% + 6% + 3% = R$ 29.500 (59%); margem R$ 20.500 (41%).
2. Fixos 9.000 + 4.500 + 2.500 = R$ 16.000; ponto de equilíbrio R$ 39.024; erro comum R$ 32.000; resultado R$ 4.500 (9%); a cada R$ 100: 59 / 32 / 9.
3. (Saiu na v58 com a aba Relatório do mês: meta de 15% R$ 61.538 e série de meses. Se voltar, use esses números.)
4. Custo e preço (soma = conta): A preço 100, custo 44, 200 un; B (promoção) preço 80, custo 64, 125 un; C preço 200, custo 82, 100 un. Vendas R$ 50.000; mercadoria R$ 25.000 (50%); impostos e cartão 9%; estrutura 16.000 ÷ vendas = 32%. Lucro por unidade: A R$ 15 (15%), B −R$ 16,80 (−21%), C R$ 36 (18%); no mês: 3.000 − 2.100 + 3.600 = R$ 4.500. Pote = Produto A: 44 / 32 / 9 / 15. Formação do preço: 44 ÷ (1 − 0,32 − 0,09 − 0,15) = 44 ÷ 0,44 = R$ 100 (mark-up 2,27); sem lucro, R$ 74,58; desconto fora do plano: 10% de desconto e 20% a mais de unidades = preço R$ 90, 240 un, receita R$ 21.600 (+1.600), sobra por venda R$ 37,90 (antes R$ 47), lucro do mês R$ 2.696 (antes R$ 3.000, −304); empate em 249 unidades.
5. Previsto x realizado (abril): mercadoria 23.500 → 25.000 (+6,4%); impostos 3.000 → 3.000; cartão 1.250 → 1.500 (+20%); salários 9.000 → 9.000; aluguel 4.500 → 4.500; contas 2.000 → 2.500 (+25%). Total 43.250 → 45.500 (+2.250); resultado previsto 6.750, realizado 4.500.
6. Escada: R$ 50.000 / R$ 45.500 / R$ 20.500 (margem: R$ 41 de cada R$ 100) / R$ 39 mil / R$ 4.500.

## Visual
1. Paleta verde e clara (fechada): fundo #F2F5F3, cartão #FFF, verdes #083B2A #0C7A4C #1DA86A #7FBF9C #C8EDD7 #E8F7EE; coral #E8573A para ruim; âmbar #C98A12 para atenção; texto #101914 e #5B6760. Manrope nos títulos, Inter no texto.
2. Derivadas permitidas (contraste e linhas): linha #DDE4E0, coral claro #FCE9E4, âmbar claro #FAF0DC, coral para texto #B23E22, âmbar para texto #8A5A00, cinza de gráfico #BFC9C4. O teste reprova qualquer outra cor no `index.html`.
3. Escala de fonte: 13 (rótulos), 14, 16, 18, 24, 32 e os títulos grandes em clamp. Textos dentro de SVG seguem a medida do desenho.
4. Profundidade (v55): volume só nos desenhos do método (pote do topo, potes das abas com a luz `#luz3d`, escada em blocos). Painéis suspensos com as sombras em camadas `--sh1` e `--sh2`; luz suave no fundo (branco e #E8F7EE). Sem esferas, sem formas abstratas, sem 3D decorativo.
5. Sem fotos de banco de imagem, sem emojis, sem copiar design de outras empresas.
6. Sem sinais de modelo pronto (v53): sem rótulo em maiúsculas acima de título, ênfase em verde só nos títulos do topo e de Quem conduz (v54, escolha do Ranye), sem cartão dentro de cartão, seta só no botão principal do topo e no envio do formulário.

## Regras de conteúdo
1. Sempre no singular e em primeira pessoa (Ranye atende sozinho: "Eu levo...", "Tenho formação...", "Combino com você"; v74, vinda do site no ar de 20/12), mas sem citar o nome nem mostrar foto (v67). Setores: mineração, petróleo e gás, energia e fertilizantes (4 setores; siderurgia saiu em 20/12). Desde a v72 o único rosto é o mascote: o pote do método com rosto de analista (óculos, prancheta), sem nenhum traço do Ranye. Padrão sem capacete (`site/assets/mascote-controlrr.svg`: perfil, guia do site, conteúdo de preço e promoção); com capacete branco sem logo só quando o assunto é método de grandes projetos (`site/assets/mascote-engenheiro.svg`: Quem conduz). Sem bochecha, sem aceno, sem joinha, nada apontando para cima com a mão.
2. Nada de promessa de resultado; nada de depoimento ou número de cliente inventado.
3. Nunca citar empregador, projetos ou clientes do trabalho do Ranye. "Sobre" fala de método de grandes projetos; pode citar setores (siderurgia, mineração, petróleo e gás), nunca empresas.
4. Dado de cliente só com autorização por escrito, anonimizado.
5. A ControlRR não faz contabilidade: tema fiscal é "sinalizo e encaminho ao seu contador".

## Segurança e permissões
1. Nunca faça login, crie conta ou digite senha.
2. Merge, apagar branch, publicar no Netlify ou mudar configuração do repositório só com permissão explícita.
3. O repositório é público: nada de dado pessoal, de cliente ou do empregador em arquivo versionado.

## Pendências
0. (v73) Página `site/obras.html` para empresas de obra e serviço técnico (exemplo do galpão: contrato R$ 300.000, margem 18% → 6%, perda de R$ 36.000 = 14.000 sem aditivo + 12.000 de prazo + 10.000 de compras; desvio de R$ 8.880 no mês 1). Sem link no menu principal; vai no sitemap.
1. Responsável (nome ou CNPJ) na política de privacidade. A retenção de 12 meses já está na política (seção 6) e é a mesma da proposta comercial (confirmada em 22/12/2026).
2. (v68) Domínio no ar pelo Netlify, sem noindex, verificado no Search Console. Falta: Perfil da Empresa no Google; apagar o Worker do Cloudflare.
3. Apagar a branch antiga `v29-nova-direcao`.
