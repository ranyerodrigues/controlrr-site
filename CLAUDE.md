# ControlRR · site

Site de uma página da ControlRR, consultoria de gestão de custos para pequenas e médias empresas, conduzida só pelo Ranye. Responda em português, direto, sem emojis, listas numeradas (nunca hífen como marcador).

## Fluxo (versão única)
1. Endereço oficial: https://controlrr.com.br (Netlify, publicação manual: o Ranye arrasta a pasta `site/` em Deploys; o Netlify não está ligado ao repositório). O GitHub Pages (https://ranyerodrigues.github.io/controlrr-site/) é cópia, com canonical para o domínio. Mudança aprovada vai para `main`; para chegar ao domínio, entregue a pasta `site/` em zip. Nunca edite o site direto no Netlify: toda mudança passa pelo repositório antes do zip (em 22/12 o ar estava à frente do repositório e foi preciso sincronizar na v74). Antes de gerar zip, compare o build com https://controlrr.com.br. O DNS fica no Netlify; o registro TXT google-site-verification (Search Console) nunca pode ser apagado.
2. Fonte: `source/inicio.html` (v75, página única para empresas de obra; CSS dentro do próprio arquivo, mudança marcada com `/* vNN: descrição */`). O site de loja e comércio (v46 a v74: calculadoras, potes, escada, efeitos) está guardado em `arquivo/v74-loja/`, fora do ar.
3. Build: `npm run build` gera `site/index.html` a partir de `source/inicio.html`: preenche `{{CSP}}` (do `_headers`), `{{WA}}` e `{{WA_TEXTO}}` (do `config/contato.json`), `{{SITE_URL}}` e `{{LDJSON}}`. Recusa campo sem preencher e recurso externo carregado.
4. Testes: `npm test` (Playwright). Nunca faça commit com falha: rode os testes e só faça commit se não houver nenhum `FALHOU`.
5. CI: `testes.yml` roda a cada push; `publicar.yml` publica `site/` no GitHub Pages quando os testes passam. O Pages leva até 10 minutos; peça Ctrl+Shift+R.
6. Antes de publicar mudança visual, mostre imagem ou vídeo de antes e depois e espere aprovação.
7. Toda decisão final vai para o vault do Obsidian do Ranye (Registro de decisões e Site ControlRR). Se o vault não estiver acessível nesta sessão, entregue o texto da decisão pronto para colar.

## Técnico
1. CSP só permite scripts do próprio site: se um dia entrar biblioteca de terceiros, ela fica em `site/assets`. Hoje não há nenhuma. O GitHub Pages ignora `site/_headers`; por isso cada página leva a mesma política num `<meta>` (sem `frame-ancestors`).
2. `site/assets/origem.js` (v75): único script da página. Lê `?origem=` e `?utm_content=` e acrescenta `[Origem: ig/reel-x]` na mensagem dos botões de WhatsApp (`a[data-wa]`). Sem cookie, sem pixel, nada guardado.
3. Contato em `config/contato.json` (WhatsApp; a agenda não é usada na v75). Sem formulário: WhatsApp, e-mail controlrr.consultoria@gmail.com e Instagram (@controlrr.consultoria). A proposta vai por e-mail.
4. `site/obras.html` e `site/simulador.html` redirecionam para a página principal (noindex). O sitemap tem só a raiz.

## Estrutura da página (v75)
1. Topo (pergunta da margem orçada, botão de WhatsApp, cartão do galpão) · Onde a margem vaza (aditivo, prazo, compras) · O sinal aparece no 1º mês (previsto x realizado) · Pacotes (piloto, diagnóstico, acompanhamento; sem preço, "Valor sob consulta") · Como funciona (4 passos) · Quem conduz (mascote com capacete, 11+ anos / 4 setores / 2 países) · Perguntas · Contato.
2. Preço nunca aparece no site (decisão de 22/12/2026). O escopo dos pacotes precisa bater com a proposta comercial: piloto = 1 obra encerrada, 10 dias, relatório de 2 páginas, reunião de 45 min, 3 recomendações, vira a 1ª etapa do diagnóstico; diagnóstico = 3 obras encerradas + 1 em andamento, 4 semanas; acompanhamento = até 3 obras, mínimo de 3 meses.

## Exemplo (os números precisam bater em todo o site; o teste confere)
1. Reforma de galpão, contrato R$ 300.000. Orçado: material 120.000, mão de obra 75.000, terceiros 30.000, equipamentos 12.000, despesas 9.000 = 246.000; margem 54.000 (18%).
2. Realizado: 133.000 / 86.000 / 34.000 / 16.000 / 13.000 = 282.000; margem 18.000 (6%). Perda de 36.000 = 14.000 sem aditivo + 12.000 de prazo + 10.000 de compras.
3. Mês 1, avanço físico 22%: previsto (orçado × 22%) 26.400 / 16.500 / 6.600 / 2.640 / 1.980 = 54.120; realizado 40.000 / 18.000 / 0 / 3.000 / 2.000 = 63.000; desvio +8.880. Marcados os desvios acima de 5%.
4. Os números da loja (faturamento R$ 50.000, ponto de equilíbrio R$ 39.024, produtos A, B e C) ficam no histórico até a v74 e em `arquivo/v74-loja/`.

## Visual
1. Paleta verde e clara (fechada): fundo #F2F5F3, cartão #FFF, verdes #083B2A #0C7A4C #1DA86A #7FBF9C #C8EDD7 #E8F7EE; coral #E8573A para ruim; âmbar #C98A12 para atenção; texto #101914 e #5B6760. Manrope nos títulos, Inter no texto.
2. Derivadas permitidas (contraste e linhas): linha #DDE4E0, coral claro #FCE9E4, âmbar claro #FAF0DC, coral para texto #B23E22, âmbar para texto #8A5A00, cinza de gráfico #BFC9C4. O teste reprova qualquer outra cor no `index.html`.
3. Escala de fonte: 13 (rótulos), 14, 16, 18, 24, 32 e os títulos grandes em clamp. Textos dentro de SVG seguem a medida do desenho.
4. Profundidade: sem 3D na v75. Painéis suspensos com as sombras em camadas `--sh1` e `--sh2`; luz suave no fundo (branco e #E8F7EE). Sem esferas, sem formas abstratas, sem 3D decorativo.
5. Sem fotos de banco de imagem, sem emojis, sem copiar design de outras empresas.
6. Sem sinais de modelo pronto (v53): sem rótulo em maiúsculas acima de título, ênfase em verde só nos títulos do topo e de Quem conduz (v54, escolha do Ranye), sem cartão dentro de cartão, sem setas.

## Regras de conteúdo
1. Sempre no singular e em primeira pessoa (Ranye atende sozinho: "Eu levo...", "Tenho formação...", "Combino com você"; v74, vinda do site no ar de 20/12), mas sem citar o nome nem mostrar foto (v67). Setores: mineração, petróleo e gás, energia e fertilizantes (4 setores; siderurgia saiu em 20/12). Desde a v72 o único rosto é o mascote: o pote do método com rosto de analista (óculos, prancheta), sem nenhum traço do Ranye. Padrão sem capacete (`site/assets/mascote-controlrr.svg`: perfil e conteúdo); com capacete branco sem logo quando o assunto é obra ou método de grandes projetos (`site/assets/mascote-engenheiro.svg`: Quem conduz). Sem bochecha, sem aceno, sem joinha, nada apontando para cima com a mão.
2. Nada de promessa de resultado; nada de depoimento ou número de cliente inventado.
3. Nunca citar empregador, projetos ou clientes do trabalho do Ranye. "Sobre" fala de método de grandes projetos; pode citar os 4 setores, nunca empresas.
4. Dado de cliente só com autorização por escrito, anonimizado.
5. A ControlRR não faz contabilidade: tema fiscal é "sinalizo e encaminho ao seu contador".

## Segurança e permissões
1. Nunca faça login, crie conta ou digite senha.
2. Merge, apagar branch, publicar no Netlify ou mudar configuração do repositório só com permissão explícita.
3. O repositório é público: nada de dado pessoal, de cliente ou do empregador em arquivo versionado.

## Pendências
0. (v75) Página principal para empresas de obra. Falta: Ranye aprovar, merge na main e arrastar o zip no Netlify; reenviar o sitemap no Search Console; trocar a bio do Instagram.
1. Responsável (nome ou CNPJ) na política de privacidade. A retenção de 12 meses já está na política (seção 6) e é a mesma da proposta comercial (confirmada em 22/12/2026).
2. (v68) Domínio no ar pelo Netlify, sem noindex, verificado no Search Console. Falta: Perfil da Empresa no Google; apagar o Worker do Cloudflare.
3. Apagar a branch antiga `v29-nova-direcao`.
