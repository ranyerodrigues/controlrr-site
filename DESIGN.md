# DESIGN.md · ControlRR (v76, padrão da marca desde 22/12/2026)

**Decisão de 22/12/2026:** esta paleta, as fontes e a geometria são o padrão visual da ControlRR em tudo: site, Instagram, LinkedIn, proposta comercial, contrato, relatórios e planilhas de Excel. Qualquer peça nova parte daqui; cor fora desta tabela só com decisão registrada.

Sistema visual do controlrr.com.br. Ponto de partida: a análise de design da Databricks publicada pelo getdesign.md (https://getdesign.md/databricks/design-md, licença getdesign.md), adaptada à ControlRR. Não é afiliado à Databricks; cor, logo, textos e exemplos são da ControlRR.

## Cores
| Papel | Valor | Uso |
|---|---|---|
| canvas | #FFFFFF | página, cabeçalho, cartões |
| papel | #F9F7F4 | faixas claras (onde vaza, perguntas) |
| pedra | #EEEDE9 | faixa de Como funciona, borda de cartão |
| linha | #DCE0DE, #D2D1CB | divisórias |
| escuro | #072B20 | faixas escuras, rodapé, pacote em destaque |
| escuro-card / escuro-linha | #0E3A2D / #1E4A3C | hover e divisórias no escuro |
| tinta / tinta-2 | #12241E / #56655E | texto principal e secundário |
| claro / sutil | #C8D6CF / #9FB5AB | texto no escuro |
| verde | #0C7A4C | ação principal, rótulos, números positivos |
| verde escuro / vivo / menta / menta claro | #083B2A / #1DA86A / #7FBF9C / #C8EDD7 | hover, marcas no escuro, selo |
| coral / coral texto / coral claro | #E8573A / #B23E22 / #FCE9E4 | desvio e perda |
| âmbar / âmbar texto | #C98A12 / #8A5A00 | atenção (prazo) |

## Tipografia
1. DM Sans (variável) em tudo; títulos em 500, h1 em clamp(36px, 5.2vw, 60px), h2 em clamp(28px, 3.4vw, 40px), corpo 16/1.6, lead 20.
2. DM Mono (400 e 500) para números, valores em R$, tabelas, rótulos de seção em maiúsculas (14px, espaçamento .04em) e numeração 01 a 04.
3. (v91) Escala fechada: rótulos e etiquetas 12 (nunca menos), texto 14 / 15 / 16 / 18, títulos pequenos 20 e 23, seção 40, topo 60. Nenhum título em 600 ou negrito; perguntas do FAQ em 500. Linha de texto com até ~65 caracteres. Títulos com `text-wrap: balance` e parágrafos com `text-wrap: pretty`, para não sobrar palavra sozinha na última linha.

## Forma e espaço
1. Cantos retos em botões, cartões e tabelas. Botões com 52px de altura.
2. Faixas com 88px de respiro (64px no celular). Contêiner de 1200px com 32px de margem (20px no celular).
3. Sombra em camadas só nos cartões principais: `--sh3`.
4. Divisórias finas em vez de caixas: uma linha em tinta no topo de cada grade e linhas claras entre colunas.

## Componentes
1. Cabeçalho fixo branco com botão verde "Falar sobre uma obra".
2. Cartão de exemplo do galpão com números em mono e barra de três cores.
3. Faixa escura de previsto x realizado com o desvio em número grande e a tabela num cartão branco.
4. Pacotes em quatro colunas; o diagnóstico é a coluna escura, com selo menta, e cada pacote tem botão com mensagem pronta.
5. Cartão branco flutuando (borda pedra, sombra --sh3, sobe 3px no hover) como padrão de bloco: folhas do método, Como funciona, formação, trajetória e perguntas.
6. Método em abas (folhas 01 a 06): produtividade, custo da hora, custo da obra, BDI, boletim de medição, acompanhamento.
7. Contato em faixa escura centralizada, com WhatsApp (verde) e e-mail (contorno).

## Gráficos
1. Receita x custo (v89): custo em âmbar #C98A12 (linha contínua), medido em verde #0C7A4C (tracejada), área entre eles em âmbar a 18%; rótulos na ponta das linhas, tabela logo abaixo. Par validado para daltonismo.

## Marca
1. Logo e monograma (símbolo RR) mantidos; só as tintas antigas passaram a #12241E e #56655E. Versão negativa (logo-controlrr-negativo.svg) sobre #072B20.
2. Mascote (v91): a Barra, barra do gráfico com óculos, único rosto da marca. Escritório (óculos e prancheta) para orçamento e análise; campo (capacete branco sem logo, faixa refletiva, trena) para obra e medição. Humor pela altura e pela cor: verde alta (deu bom), âmbar média (no limite), coral baixa (deu ruim). Contorno #12241E; sobre #072B20, contorno #C8D6CF. Avatar: rosto da Barra sobre #C8EDD7.
3. Sem foto de banco de imagem, sem emoji, sem forma decorativa.

## Aplicação fora do site
1. Instagram (1080×1350): fundo papel #F9F7F4 ou escuro #072B20; título em DM Sans 500; números em DM Mono; verde #0C7A4C para o ponto principal; coral só para perda e desvio. Rodapé com o símbolo e @controlrr.consultoria.
2. LinkedIn (página da empresa): capa escura #072B20 com o logo negativo e a frase do site; avatar com o símbolo sobre #FFFFFF.
3. Proposta, contrato e relatório (Word/PDF): títulos DM Sans 500 em tinta #12241E, rótulos em DM Mono maiúsculo verde, tabelas com cabeçalho #072B20 e texto branco, linhas alternadas #F9F7F4, total em negrito com linha superior em tinta.
4. Excel (planilhas da ControlRR):
   1. Fonte: Arial no texto e Consolas nos números (DM Sans e DM Mono não vêm no Office do cliente).
   2. Cabeçalho: preenchimento #072B20, texto #FFFFFF.
   3. Célula para o cliente preencher: preenchimento #C8EDD7, texto #12241E.
   4. Fórmula: texto #12241E, sem preenchimento; total com borda superior #12241E.
   5. Desvio acima do limite: preenchimento #FCE9E4, texto #B23E22. Atenção: texto #8A5A00.
   6. Linhas alternadas #F9F7F4; grades em #DCE0DE.

## Celular primeiro (v93)
1. A maior parte das visitas vem do celular: toda mudança é conferida em 390 px antes do computador.
2. Sem ícones genéricos de linha nos cartões; no lugar, um número ou uma conta do exemplo.
3. Listas longas recolhíveis no celular (abertas no computador e sem JavaScript).
4. Área de toque mínima de 44 px; textos de gráfico legíveis no celular (mínimo de cerca de 10 px na tela).
5. (v94) Desenho próprio no lugar de ícone de biblioteca: formas cheias, retas, no tamanho em que vai aparecer, e específicas do assunto (escavadeira, cavalo de pau, silo, guindaste, ponte, válvula; orçamento, duas obras, calendário). Nada de ícone de contorno fino.
