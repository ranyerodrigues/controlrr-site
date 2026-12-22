/* CONFIGURAÇÃO DE CONTATO DA CONTROLRR
   Preencha e publique. Vazio = botão escondido.
   whatsapp: só números, com DDI e DDD. Ex.: '5531900000000'
   agenda: link https completo (Calendly, Google Agenda etc.) */
/* CONFIGURAÇÃO DE CONTATO: preencha e publique. Vazio = botão escondido. */
var CRR_CONTATO={"whatsapp":"5531983298754","agenda":""};
(function(){var w=String(CRR_CONTATO.whatsapp).replace(/\D/g,''),a=String(CRR_CONTATO.agenda);
if(w){var u='https://wa.me/'+w+'?text='+encodeURIComponent('Olá! Vim pelo site da ControlRR e quero entender melhor os números do meu negócio.');['c-wa','f-wa'].forEach(function(id){var e=document.getElementById(id);if(e){e.href=u;e.hidden=false}});var g0=document.getElementById('c-ag');if(g0){g0.classList.remove('btn-v');g0.classList.add('btn-o2');g0.style.background='transparent';g0.style.borderColor='#111A15';g0.style.color='#111A15';g0.style.fontWeight='600'}}
if(/^https:\/\//.test(a)){var g=document.getElementById('c-ag');if(g){g.href=a;g.hidden=false;g.target='_blank';g.rel='noopener noreferrer';g.textContent='Agendar conversa grátis'}}
var fw=document.getElementById('f-wa'),ct=document.getElementById('contato');if(w&&fw&&ct&&'IntersectionObserver' in window){new IntersectionObserver(function(es){fw.hidden=es[0].isIntersecting}).observe(ct)}})();
