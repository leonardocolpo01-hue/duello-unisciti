/* ================== VERSIONE DI PROVA: cosa è gratis oggi e cosa sarà a pagamento ==================
   Si apre da sola una volta (finché CONFIG.beta è true) e resta raggiungibile da Opzioni e dai Pacchetti. */
const Alfa={
  daVedere(){return CONFIG.beta&&!CONFIG.web&&LS.get('ds_alfa',0)<1;},
  mail(){const t=`Ciao! Ho provato Duello del Sapere (${CONFIG.versione}).\n\nCosa mi è piaciuto:\n\nCosa cambierei o non funziona:\n\nPacchetti che comprerei, e quanto li pagherei:\n\n`;return `mailto:${CONFIG.email}?subject=${encodeURIComponent('Duello del Sapere: il mio parere')}&body=${encodeURIComponent(t)}`;}
};
function renderInfo(){
  view='info';const prima=Alfa.daVedere(),g=fmtN(Negozio.gratis.size),tot=fmtN(BQ.length-Negozio.gratis.size);
  app().innerHTML=`${prima?'':`<button class="back" id="bk">${I('indietro')} Opzioni</button>`}<div class="panel info" style="max-width:620px;margin:0 auto">
    <h2>Stai provando la versione alfa</h2>
    <p>È una delle prime versioni del gioco: può avere errori e cambierà ancora. Durante la prova è tutto gratis: non ci sono acquisti né pubblicità.</p>
    <h3>Cosa resterà gratis</h3>
    <p>Scaricare l’app, tutte le modalità, le sfide online e ${g} domande. Anche i pacchetti si potranno sempre vincere giocando: ogni ${CONFIG.rispostePerPezzo} risposte giuste in una materia vale un pezzo.</p>
    <h3>Cosa sarà a pagamento</h3>
    <ul class="prem"><li>${I('pacchetti',30)}<span><b>Pacchetti di una materia</b>Per avere subito tutte le domande di quella materia, senza vincerle un pezzo alla volta. Sono ${CONFIG.pacchetti.length}.</span></li>
      <li>${I('stella',30)}<span><b>Tutto il Sapere</b>Tutti i pacchetti insieme, ${tot} domande in più. Toglie la pubblicità e ti fa aggiungere domande scritte da te.</span></li></ul>
    <p style="margin-top:12px">Si pagherà una volta sola, senza abbonamenti. Basta che i pacchetti li abbia chi apre la sala. Chi non compra vedrà un piccolo banner a fine partita, mai durante il gioco.</p>
    <h3>I prezzi li decidiamo anche con te</h3>
    <p>Non sono ancora fissati. Dipenderanno da quanto il gioco piace e da cosa ci dice chi lo prova.</p>
    <div class="actions" style="flex-direction:column;margin-top:18px">${prima?'<button class="btn pri big" id="iok">Ho capito, gioca</button>':''}<a class="btn ${prima?'':'pri'} big" style="text-decoration:none;color:inherit;text-align:center" href="${esc(Alfa.mail())}">Scrivi cosa ne pensi</a></div></div>`;
  if($('bk'))$('bk').onclick=()=>go('settings');if($('iok'))$('iok').onclick=()=>{LS.set('ds_alfa',1);go('home');Aggiorna.avvisa();};
}
// coriandoli per chi vince: pochi, una volta sola
function coriandoli(){
  const d=document.createElement('div');d.className='cor';d.setAttribute('aria-hidden','true');
  d.innerHTML=Array.from({length:36},(_,i)=>`<i style="left:${rnd(100)}%;background:${['#a797ff','#ffb020','#4fd8f0','#ff5d83','#2fd072'][i%5]};--t:${1600+rnd(1400)}ms;--d:${rnd(500)}ms;--x:${rnd(120)-60}px;--g:${rnd(900)-450}deg"></i>`).join('');
  document.body.appendChild(d);setTimeout(()=>d.remove(),3800);
}
