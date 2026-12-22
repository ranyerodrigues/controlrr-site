# DESIGN.md · ControlRR (v76)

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

## Forma e espaço
1. Cantos retos em botões, cartões e tabelas. Botões com 52px de altura.
2. Faixas com 88px de respiro (64px no celular). Contêiner de 1200px com 32px de margem (20px no celular).
3. Sombra em camadas só nos cartões principais: `--sh3`.
4. Divisórias finas em vez de caixas: uma linha em tinta no topo de cada grade e linhas claras entre colunas.

## Componentes
1. Cabeçalho fixo branco com botão verde "Falar sobre uma obra".
2. Cartão de exemplo do galpão com números em mono e barra de três cores.
3. Faixa escura de previsto x realizado com o desvio em número grande e a tabela num cartão branco.
4. Pacotes em três colunas; o diagnóstico é a coluna escura do meio, com selo menta.
5. Perguntas em linhas com + e −.
6. Contato em faixa escura centralizada, com WhatsApp (verde) e e-mail (contorno).
