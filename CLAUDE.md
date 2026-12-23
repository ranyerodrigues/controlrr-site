# ControlRR · site

Site de uma página da ControlRR, consultoria de gestão de custos para pequenas e médias empresas, conduzida só pelo Ranye. Responda em português, direto, sem emojis, listas numeradas (nunca hífen como marcador).

## Fluxo (versão única)
1. Endereço oficial: https://controlrr.com.br (Netlify, publicação manual: o Ranye arrasta a pasta `site/` em Deploys; o Netlify não está ligado ao repositório). O GitHub Pages (https://ranyerodrigues.github.io/controlrr-site/) é cópia, com canonical para o domínio. Mudança aprovada vai para `main`; para chegar ao domínio, entregue a pasta `site/` em zip. Nunca edite o site direto no Netlify: toda mudança passa pelo repositório antes do zip (em 22/12 o ar estava à frente do repositório e foi preciso sincronizar na v74). Antes de gerar zip, compare o build com https://controlrr.com.br. O DNS fica no Netlify; o registro TXT google-site-verification (Search Console) nunca pode ser apagado.
2. Fonte: `source/inicio.html` (v91, página única para empresas de obra; CSS dentro do próprio arquivo, mudança marcada com `/* vNN: descrição */`). O site de loja e comércio (v46 a v74: calculadoras, potes, escada, efeitos) está guardado em `arquivo/v74-loja/`, fora do ar.
3. Build: `npm run build` gera `site/index.html` a partir de `source/inicio.html`: preenche `{{CSP}}` (do `_headers`), `{{WA}}` e `{{WA_TEXTO}}` (do `config/contato.json`), `{{SITE_URL}}` e `{{LDJSON}}`. Recusa campo sem preencher e recurso externo carregado.
4. Testes: `npm test` (Playwright). Nunca faça commit com falha: rode os testes e só faça commit se não houver nenhum `FALHOU`.
5. CI: `testes.yml` roda a cada push; `publicar.yml` publica `site/` no GitHub Pages quando os testes passam. O Pages leva até 10 minutos; peça Ctrl+Shift+R.
6. Antes de publicar mudança visual, mostre imagem ou vídeo de antes e depois e espere aprovação.
7. Toda decisão final vai para o vault do Obsidian do Ranye (Registro de decisões e Site ControlRR). Se o vault não estiver acessível nesta sessão, entregue o texto da decisão pronto para colar.

## Técnico
1. CSP só permite scripts do próprio site: se um dia entrar biblioteca de terceiros, ela fica em `site/assets`. Hoje não há nenhuma. O GitHub Pages ignora `site/_headers`; por isso cada página leva a mesma política num `<meta>` (sem `frame-ancestors`).
2. Scripts: `site/assets/origem.js`, `movimento.js` e `metodo.js` (lista do método). `origem.js` (v75): Lê `?origem=` e `?utm_content=` e acrescenta `[Origem: ig/reel-x]` na mensagem dos botões de WhatsApp (`a[data-wa]`). Sem cookie, sem pixel, nada guardado.
3. Contato em `config/contato.json` (WhatsApp; `linkedin` vazio esconde o LinkedIn da página, preenchido ele aparece; a agenda não é usada). O e-mail abre com roteiro (empresa, cidade, WhatsApp, tipo de obra, mensagem). Sem formulário: WhatsApp, e-mail controlrr.consultoria@gmail.com e Instagram (@controlrr.consultoria). A proposta vai por e-mail.
4. `site/obras.html` e `site/simulador.html` redirecionam para a página principal (noindex). O sitemap tem só a raiz.

## Estrutura da página (v75)
1. Topo claro com Onde vaza junto (v86: fundo papel; pergunta da margem orçada, botão "Conversar 30 minutos online (sem custos)"; link para o método embaixo da cascata (v89); à direita, numa folha branca suspensa, margem orçada x realizada e a cascata da clínica com link para o método; embaixo, na mesma faixa, 3 cartões brancos só com exemplos e o total que bate com a cascata: escopo e produtividade, prazo, compras) · Orçamento · Método: lista de 9 folhas agrupada por pacote à esquerda, a folha aberta ao lado com um comentário curto embaixo (`site/assets/metodo.js`), cada uma marcada com o pacote (01 a 05 revisão de orçamento, com mapa de riscos e BDI em folhas separadas; 06 a 08 acompanhamento: boletim mês a mês, previsto x realizado, margem mês a mês; 09 piloto e diagnóstico, lições aprendidas com ganhos e oportunidades nos sinais da cascata) · Pacotes (com Como funciona em 4 passos numa linha no fim, v87; revisão de orçamento, piloto, diagnóstico, acompanhamento; cartões separados em cinza, cumulativos, cada um com "Você envia"; sem preço, "Valor sob consulta"; sem letra miúda: prazos de referência, exclusões e sem garantia vão na proposta) · Quem conduz (mascote com capacete, formação em 3 cartões, trajetória de 6 frentes com total: 12 anos e 5 setores; desde a v91 sem país, sem bandeira e sem detalhe que identifique projeto) · Perguntas · Contato.
2. Pacotes (v91): o piloto é o cartão escuro, com o selo "Por onde começar" (porta de entrada); o diagnóstico leva o rótulo "O trabalho completo". Abaixo dos cartões: "Prazos de referência, contados a partir do recebimento completo dos dados e confirmados na proposta conforme a agenda". Linguagem de dono de obra: sem pleito, valor agregado ou grupo de custo nos cartões. Preço nunca aparece no site (decisão de 22/12/2026). O escopo dos pacotes precisa bater com a proposta comercial (v82, prazos de referência contados do recebimento completo dos dados): revisão de orçamento = 1 orçamento, 7 dias úteis; piloto = 1 obra encerrada, 15 dias, relatório de 2 páginas, reunião de 45 min, 3 recomendações, vira a 1ª etapa do diagnóstico; diagnóstico = tudo do piloto em 3 obras encerradas + 1 em andamento, 6 semanas; acompanhamento = parte da planilha do diagnóstico, até 3 obras, mínimo de 3 meses. Proposta em geral em até 3 dias úteis. A proposta comercial e o contrato ainda têm os prazos antigos (10 dias e 4 semanas): atualizar.

## Exemplo (v81: reforma de clínica; os números precisam bater em todo o site; o teste confere)
1. Contrato R$ 180.000. Custo direto 147.600 = material 72.520 + mão de obra 44.080 (2.000 h; encarregado 200 h a 37,00, oficial 1.000 h a 23,40, ajudante 800 h a 16,60; custo da hora = salário ÷ 220 × 1,70 + 3,00; média 22,04) + terceiros 16.000 (2 × 8.000) + equipamentos 6.000 (3 meses × 2.000) + canteiro 9.000 (3 × 3.000). BDI 18% do preço: administração 7.200, contingência 3.600 (mapa de riscos 1.500 + 1.200 + 900), impostos 10.800, lucro 10.800. Margem orçada 32.400 (18%).
2. Realizado no fim: margem 10.800 (6%). Perda líquida 21.600 = escopo e produtividade 6.400 (8.400 mudança sem aditivo, cliente, menos 2.000 de ganho nos pisos feitos em menos horas, interno) + 7.200 prazo (4.800 cliente + 2.400 interno) + 8.000 compras (interno). 13.200 eram cobráveis do cliente. Cascata (v87): 32.400 − 8.400 + 2.000 − 7.200 − 8.000 = 10.800.
3. Mês 1: boletim de medição 45.000 (25%), sem BDI 36.900 = valor agregado; retenção 5%, 42.750 a faturar. Previsto (orçado × 25%) 18.130 / 11.020 / 4.000 / 1.500 / 2.250 = 36.900; realizado 31.130 / 12.122 / 0 / 2.000 / 3.000 = 48.252; desvio +11.352. Material +13.000 = 9.000 compra antecipada + 4.000 fora do orçamento. Produtividade 91% (500 h entregues, 550 pagas; 30 h do cliente, 20 h internas). Desempenho 0,76 bruto, 0,94 sem a antecipação, margem projetada 12,8%.
4. Receita x custo planejado (v89, sem recebido nem caixa): custo 33,9% / 74,5% / 100% do custo, medido 25% / 70% / 100% do contrato; custo 50.000 / 60.000 / 37.600; medido 45.000 / 81.000 / 54.000 (igual ao boletim mês a mês); margem do mês −5.000 / +21.000 / +16.400; acumulada −5.000 / +16.000 / +32.400 (−11,1% / 12,7% / 18,0%).
5. O galpão (v75 a v80) fica no histórico do git; a loja, em `arquivo/v74-loja/`.

## Visual (v76, padrão da marca desde 22/12/2026)
0. Esta paleta é o padrão da ControlRR em site, Instagram, LinkedIn, proposta, contrato e Excel (regras de aplicação no `DESIGN.md`).
1. Base: análise de design da Databricks no getdesign.md (22/12/2026), adaptada. A cor e o logo são da ControlRR; da base vêm só a geometria, a tipografia e o ritmo de faixas. Detalhes em `DESIGN.md`.
2. Paleta (fechada, o teste reprova outra cor no `index.html`): canvas #FFFFFF, papel #F9F7F4, pedra #EEEDE9, linhas #DCE0DE e #D2D1CB; escuro #072B20, cartão escuro #0E3A2D, linha no escuro #1E4A3C; tinta #12241E, tinta secundária #56655E, texto no escuro #C8D6CF e #9FB5AB. Verdes da marca #0C7A4C (ação), #083B2A, #1DA86A, #7FBF9C, #C8EDD7. Coral #E8573A / #B23E22 / #FCE9E4 só para desvio e perda; âmbar #C98A12 / #8A5A00 só para atenção.
3. Fontes: DM Sans no texto e nos títulos (peso 500, nunca negrito em título), DM Mono em números, tabelas, rótulos e valores. Arquivos em `site/assets/fonts` com a licença OFL.
4. Geometria reta: botões, cartões e tabelas sem cantos arredondados. Botão principal verde; alternativo em tinta. Rótulos em maiúsculas e mono acima dos títulos de seção (a regra v53 contra rótulo em maiúsculas caiu na v76).
5. Faixas alternadas: branco, papel, escuro, pedra. Caixas suspensas com sombra `--sh3` (v84): cartão branco sobre fundo papel, papel sobre fundo branco; comentário do método em pedra. O teste confere contraste mínimo de 4,5 em todo texto.
6. Sem fotos de banco de imagem, sem emojis, sem formas decorativas.

## Regras de conteúdo
1. Sempre no singular e em primeira pessoa (Ranye atende sozinho: "Eu levo...", "Tenho formação...", "Combino com você"; v74, vinda do site no ar de 20/12), mas sem citar o nome nem mostrar foto (v67). Setores: construção civil, mineração, petróleo e gás, fertilizantes e manutenção industrial (5 setores; energia saiu na v82 com a termoelétrica; siderurgia saiu em 20/12). Trajetória em Quem conduz: 2+2+2+2+3+1 = 12 anos, sem empresa nem projeto. Desde a v72 o único rosto é o mascote: o pote do método com rosto de analista (óculos, prancheta), sem nenhum traço do Ranye. Desde a v91 o mascote é a Barra (barra do gráfico com óculos, traço reto, cores da paleta): escritório com óculos e prancheta (`site/assets/barra-escritorio.svg`: Perguntas) e campo com capacete branco sem logo, faixa refletiva e trena (`site/assets/barra-campo.svg`: Quem conduz). Três humores pela altura e pela cor: deu bom (verde, alta), no limite (âmbar, média), deu ruim (coral, baixa). O pote antigo (`mascote-controlrr.svg`, `mascote-engenheiro.svg`) saiu da página. Sem bochecha, sem aceno, sem joinha, nada apontando para cima com a mão.
2. Nada de promessa de resultado: o trabalho é apoio à decisão com os dados do cliente, sem garantia de resultado (frase no rodapé, nos pacotes e nas perguntas); nada de depoimento ou número de cliente inventado.
3. Nunca citar empregador, projetos ou clientes do trabalho do Ranye. "Sobre" fala de método de grandes projetos; pode citar os 5 setores, nunca empresas.
4. Dado de cliente só com autorização por escrito, anonimizado.
5. A ControlRR não faz contabilidade: tema fiscal é "sinalizo e encaminho ao seu contador".

## Segurança e permissões
1. Nunca faça login, crie conta ou digite senha.
2. Merge, apagar branch, publicar no Netlify ou mudar configuração do repositório só com permissão explícita.
3. O repositório é público: nada de dado pessoal, de cliente ou do empregador em arquivo versionado.

## Pendências
0. (v84 no ar em 23/12; v85 na branch, esperando aprovação) Falta: reenviar o sitemap no Search Console; trocar a bio do Instagram; atualizar proposta e contrato com os 4 pacotes e os prazos novos.
1. (v91) A política de privacidade identifica o controlador pelo nome civil, pessoa física, por decisão do Ranye em 23/12/2026; o nome continua fora da página principal (o teste confere). A retenção de 12 meses já está na política (seção 6) e é a mesma da proposta comercial (confirmada em 22/12/2026).
2. (v68) Domínio no ar pelo Netlify, sem noindex, verificado no Search Console. Falta: Perfil da Empresa no Google; apagar o Worker do Cloudflare.
3. Apagar a branch antiga `v29-nova-direcao`.

## Região (v81)
1. Atendimento online para todo o Brasil; o site não cita cidade nem região (decisão de 22/12/2026).
