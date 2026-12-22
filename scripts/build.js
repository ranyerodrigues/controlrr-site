// v75: gera site/index.html a partir de source/inicio.html.
// Preenche a política de segurança (do site/_headers), o WhatsApp (de config/contato.json),
// o endereço oficial e os dados estruturados para o Google. Saída determinística: o CI confere.
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const ler = (...p) => fs.readFileSync(path.join(RAIZ, ...p), 'utf8');

// Endereço oficial: controlrr.com.br (Netlify). O GitHub Pages é cópia, com canonical para cá.
const SITE_URL = 'https://controlrr.com.br/';

// A política do _headers só vale no Netlify; no GitHub Pages ela entra por <meta>.
// frame-ancestors não funciona em <meta>; upgrade-insecure-requests atrapalharia o teste local.
const CSP = ler('site', '_headers').match(/Content-Security-Policy: (.*)/)[1]
  .split(';').map(x => x.trim())
  .filter(x => x && !/^(frame-ancestors|upgrade-insecure-requests)/.test(x)).join('; ');

const contato = JSON.parse(ler('config', 'contato.json'));
const WA = String(contato.whatsapp || '').replace(/\D/g, '');
if (!/^55\d{10,11}$/.test(WA)) throw new Error('config/contato.json: whatsapp precisa ter DDI 55, DDD e número');
const WA_TEXTO = encodeURIComponent('Olá! Quero conversar sobre a margem de uma obra.');
// v80: LinkedIn só aparece quando config/contato.json tiver o endereço; até lá, os blocos <!--li-->...<!--/li--> saem da página.
const LINKEDIN = String(contato.linkedin || '').trim();
if (LINKEDIN && !/^https:\/\/(www\.)?linkedin\.com\//.test(LINKEDIN)) throw new Error('config/contato.json: linkedin precisa ser um endereço https://www.linkedin.com/...');
// v80: e-mail já abre com o roteiro de contato (empresa, WhatsApp, mensagem). Nada passa por servidor.
const MAILTO = 'mailto:controlrr.consultoria@gmail.com?subject=' + encodeURIComponent('Conversa sobre uma obra') + '&body=' + encodeURIComponent('Empresa:\nCidade:\nWhatsApp para retorno:\nTipo de obra:\nMensagem:\n');

const LDJSON = `<script type="application/ld+json">
${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'ControlRR',
  url: SITE_URL,
  logo: SITE_URL + 'assets/apple-touch-icon.png',
  image: SITE_URL + 'assets/og-image.png',
  description: 'Consultoria de custo e margem por obra para empresas de construção, reforma, instalação e manutenção: previsto x realizado, diagnóstico e acompanhamento mensal.',
  email: 'controlrr.consultoria@gmail.com',
  areaServed: [
    { '@type': 'AdministrativeArea', name: 'Vale do Aço, Minas Gerais' },
    { '@type': 'City', name: 'Belo Horizonte' },
    { '@type': 'Country', name: 'Brasil' }
  ],
  serviceType: ['Revisão de orçamento de obra', 'Diagnóstico de margem por obra', 'Previsto x realizado de obras', 'Acompanhamento mensal de custos de obra'],
  sameAs: ['https://www.instagram.com/controlrr.consultoria/'].concat(LINKEDIN ? [LINKEDIN] : []),
  inLanguage: 'pt-BR'
}, null, 2)}
</script>`;

let html = ler('source', 'inicio.html')
  .replace(/<!--li-->([\s\S]*?)<!--\/li-->/g, (_, x) => LINKEDIN ? x : '')
  .split('{{LINKEDIN}}').join(LINKEDIN)
  .split('{{MAILTO}}').join(MAILTO)
  .replace('{{CSP}}', CSP)
  .replace('{{LDJSON}}', LDJSON)
  .split('{{SITE_URL}}').join(SITE_URL)
  .split('{{WA}}').join(WA)
  .split('{{WA_TEXTO}}').join(WA_TEXTO)
  // v77: mensagem pronta por pacote: {{WA_MSG:texto}} vira o texto codificado para o link do WhatsApp.
  .replace(/\{\{WA_MSG:([^}]+)\}\}/g, (_, t) => encodeURIComponent(t));

const sobra = html.match(/\{\{[A-Z_]+\}\}/);
if (sobra) throw new Error('campo sem preencher: ' + sobra[0]);

// Nada de fora é carregado: scripts, estilos, fontes e imagens só do próprio site.
if (/<(script|link|img)[^>]+(src|href)="https?:\/\/(?![^"]*\b(controlrr\.com\.br)\/)[^"]*"[^>]*>/i.test(html.replace(/<a [^>]*>/g, '')))
  throw new Error('recurso externo carregado na página');

fs.writeFileSync(path.join(RAIZ, 'site', 'index.html'), html);
console.log('ok', html.length);
