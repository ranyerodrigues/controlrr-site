/* CONFIGURAÇÃO DE CONTATO DA CONTROLRR
   Preencha e publique. Vazio = botão escondido.
   whatsapp: só números, com DDI e DDD. Ex.: '5531900000000'
   agenda: link https completo (Calendly, Google Agenda etc.) */
/* CONFIGURAÇÃO DE CONTATO: preencha e publique. Vazio = botão escondido. */
var CRR_CONTATO={"whatsapp":"5531983298754","agenda":""};
(function(){var w=String(CRR_CONTATO.whatsapp).replace(/\D/g,''),a=String(CRR_CONTATO.agenda);
if(w){var u='https://wa.me/'+w+'?text='+encodeURIComponent('Olá! Vim pelo site da ControlRR e quero entender melhor os números do meu negócio.');['c-wa','f-wa'].forEach(function(id){var e=document.getElementById(id);if(e){e.href=u;e.hidden=false}});var g0=document.getElementById('c-ag');if(g0){g0.classList.remove('btn-v');g0.classList.add('btn-o2');g0.style.background='transparent';g0.style.borderColor='#111A15';g0.style.color='#111A15';g0.style.fontWeight='600'}}
if(/^https:\/\//.test(a)){var g=document.getElementById('c-ag');if(g){g.href=a;g.hidden=false;g.target='_blank';g.rel='noopener noreferrer';g.textContent='Agendar conversa grátis'}}
// O GitHub Pages não recebe formulário (só o Netlify). Lá, o envio vira mensagem de WhatsApp ou um aviso com outro canal.
var fm=document.getElementById('form-contato');if(fm&&/(^|\.)github\.io$/.test(location.hostname)){fm.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(fm);
if(w){var t='Olá! Vim pelo site da ControlRR.\nNome: '+d.get('nome')+(d.get('empresa')?'\nEmpresa: '+d.get('empresa'):'')+(d.get('mensagem')?'\nO que mais preocupa: '+d.get('mensagem'):'');window.open('https://wa.me/'+w+'?text='+encodeURIComponent(t),'_blank','noopener');return}
var av=document.getElementById('form-aviso');if(!av){av=document.createElement('p');av.id='form-aviso';av.setAttribute('role','status');av.style.cssText='margin:0;padding:14px 16px;border-radius:12px;background:#FAF0DC;color:#101914;font-size:15px;line-height:1.5;border:1px solid #C98A12';
av.appendChild(document.createTextNode('O envio por este formulário ainda não está ativo. Enquanto isso, fale comigo pelo Instagram: '));var l=document.createElement('a');l.href='https://www.instagram.com/controlrr.consultoria/';l.target='_blank';l.rel='noopener noreferrer';l.textContent='@controlrr.consultoria';l.style.color='#083B2A';l.style.fontWeight='700';av.appendChild(l);fm.appendChild(av)}av.scrollIntoView({block:'nearest'})})}
var fw=document.getElementById('f-wa'),ct=document.getElementById('contato');if(w&&fw&&ct&&'IntersectionObserver' in window){new IntersectionObserver(function(es){fw.hidden=es[0].isIntersecting}).observe(ct)}})();
