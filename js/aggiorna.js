/* ================== C'È UNA VERSIONE NUOVA? ==================
   App del Play Store: lo dice Google Play, che sa quale versione è pronta per questo account, e l'aggiornamento parte da qui.
   App di prova (APK): si confronta con versione.json pubblicato insieme alla pagina per unirsi. */
const Aggiorna={
  c:null, ultimo:0, // c: {id} quando c'è qualcosa di nuovo
  piuNuova(a,b){const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0);return false;},
  async controlla(){
    if(!window.Nativo||Date.now()-this.ultimo<10*60000)return;this.ultimo=Date.now();
    try{
      if(window.renderDev){const r=await fetch(CONFIG.paginaUnisciti+'versione.json?'+Date.now(),{cache:'no-store'}),v=(await r.json()).versione;this.c=this.piuNuova(v,CONFIG.versione)?{id:v,prova:true}:null;}
      else{const s=await Nativo.aggiorna.stato();this.c=s.disponibile?{id:s.codice}:null;}
    }catch(e){return;}
    if(this.c)Diario.nota('versione nuova',this.c.id);
    if(view==='home')renderHome();else if(view==='settings')renderSettings();this.avvisa();
  },
  // la finestra compare una volta per versione, mai durante una partita; la fascia in alto resta finché non si aggiorna
  avvisa(){
    if(!this.c||view!=='home'||ovOpen()||LS.get('ds_agg','')===this.c.id)return;LS.set('ds_agg',this.c.id);
    overlay(`<h2>C’è una versione nuova</h2><p class="muted">Aggiorna per avere le ultime correzioni. Per le sfide online conviene che tutti abbiano la stessa versione. Punteggi e pacchetti restano.</p><div class="actions"><button class="btn pri big" data-aggiorna>Aggiorna</button><button class="btn big" id="agno">Più tardi</button></div>`);
    $('agno').onclick=closeOv;
  },
  fascia(){return this.c?`<button class="nuova" data-aggiorna>${I('stella',22)}<span><b>C’è una versione nuova</b><small>Tocca per aggiornare</small></span>${I('avanti')}</button>`:'';},
  async fai(){closeOv();if(this.c&&this.c.prova){window.open('https://github.com/leonardocolpo01-hue/duello-del-sapere-app/actions','_blank');return;}
    try{await Nativo.aggiorna.avvia();}catch(e){Diario.nota('!errore','aggiornamento');overlay('<h2>Aggiornamento non partito</h2><p class="muted">Apri il Play Store, cerca Duello del Sapere tra le tue app e premi Aggiorna.</p><div class="actions"><button class="btn pri" id="agok">Ho capito</button></div>');$('agok').onclick=closeOv;}}
};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-aggiorna]'))Aggiorna.fai();});
addEventListener('load',()=>setTimeout(()=>Aggiorna.controlla(),1200));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)Aggiorna.controlla();});
