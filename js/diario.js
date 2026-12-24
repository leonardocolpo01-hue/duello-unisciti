/* ================== DIARIO: per capire i blocchi ==================
   Annota sul telefono gli ultimi passaggi (risposte inviate, turni, collegamento, errori). Mai nickname né testi scritti.
   Non parte niente da solo: si invia soltanto con «Segnala un problema». Le voci che iniziano con ! sono anomalie. */
const Diario={
  L:_ls('ds_diario',[]), t:0, partita:'', ultima:0,
  nota(k,d){
    const v=[Date.now(),k];if(d!==undefined)v.push(d);const u=this.L[this.L.length-1];
    if(u&&u[1]===k&&JSON.stringify(u[2])===JSON.stringify(v[2])&&v[0]-u[0]<3000)return; // ripetizioni ravvicinate
    this.L.push(v);if(this.L.length>500)this.L.splice(0,this.L.length-500);
    if(k[0]==='!')this.salva();else if(!this.t)this.t=setTimeout(()=>this.salva(),1500);
  },
  salva(){clearTimeout(this.t);this.t=0;try{localStorage.setItem('ds_diario',JSON.stringify(this.L));}catch(e){}},
  anomalie(){const da=Date.now()-3600e3,c={};this.L.forEach(x=>{if(x[1][0]==='!'&&x[0]>da)c[x[1]]=(c[x[1]]||0)+1;});return c;},
  testo(nota){
    const w=window;return JSON.stringify({app:'duello-diario',v:CONFIG.versione,ora:Date.now(),partita:this.partita,vista:typeof view==='undefined'?'':view,nativa:!!w.Nativo,schermo:innerWidth+'x'+innerHeight,ua:navigator.userAgent.slice(0,180),
      nota:String(nota||'').slice(0,500),pulsanti:[...document.querySelectorAll('#app button')].slice(0,24).map(b=>(b.id||b.dataset.k||b.dataset.i||b.className.split(' ')[0])+(b.disabled?'-':'+')).join(' '),anomalie:this.anomalie(),righe:this.L.slice(-220)});
  },
  apri(){
    overlay(`<h2>Segnala un problema</h2><p class="muted" style="margin-top:0">Racconta in poche parole cosa è successo. La partita non si interrompe.</p>
      <textarea id="dgt" maxlength="500" rows="3" placeholder="Per esempio: non riuscivo più a toccare le risposte" aria-label="Cosa è successo"></textarea>
      <p class="muted" style="font-size:14px">Insieme parte il diario tecnico: gli ultimi passaggi della partita, gli errori e il modello del telefono. Non contiene il nickname.</p>
      <p class="msg info" id="dgm" role="status"></p><div class="actions"><button class="btn pri" id="dgi">Invia</button><button class="btn" id="dgc">Chiudi</button></div>`);
    $('dgc').onclick=closeOv;$('dgi').onclick=async()=>{
      $('dgi').disabled=true;$('dgm').textContent='Invio…';const t=this.testo($('dgt').value);
      let ok=false;try{ok=await this.manda(t);}catch(e){}
      if(!$('dgm'))return;
      if(ok){$('dgm').textContent='Inviata, grazie. Ora puoi chiudere.';$('dgi').remove();return;}
      $('dgi').disabled=false;$('dgm').innerHTML='Invio non riuscito. <button class="btn sm" id="dgf">Condividi il file</button>';
      $('dgf').onclick=()=>this.file(t);
    };
  },
  async manda(t){
    if(!CONFIG.firebase||!window.Rete||typeof Online==='undefined')return false;
    Online.rete=Online.rete||new Rete(CONFIG.firebase);
    const r=await Promise.race([Online.rete.diagnosi(CONFIG.versione,this.partita,t).then(()=>true),new Promise(o=>setTimeout(()=>o(false),9000))]);
    if(view!=='online')Online.rete.riposa();return r;
  },
  async file(t){
    const n=`diario-${CONFIG.versione}-${new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')}.json`;
    if(window.Nativo){try{await Nativo.condividiFile(n,t);}catch(e){}return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=n;document.body.appendChild(a);a.click();a.remove();
  },
  link(){return '<button class="problema" data-problema>Qualcosa non va? Segnalalo</button>';}
};
addEventListener('error',e=>Diario.nota('!errore',String(e.message||'').slice(0,160)+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno));
addEventListener('unhandledrejection',e=>Diario.nota('!errore',String(e.reason&&(e.reason.message||e.reason)||'').slice(0,160)));
addEventListener('online',()=>Diario.nota('rete',1));addEventListener('offline',()=>Diario.nota('!linea','telefono senza rete'));
document.addEventListener('visibilitychange',()=>{Diario.nota('schermo',document.hidden?0:1);if(document.hidden)Diario.salva();});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-problema]');if(b)Diario.apri();});
/* Finché il dito è sullo schermo non si ridisegna: se il pulsante viene sostituito a metà tocco, il tocco va perso */
const Dito={giu:0,su(){this.giu=0;},premuto(){return this.giu&&Date.now()-this.giu<700;}};
addEventListener('pointerdown',()=>{Dito.giu=Date.now();},true);['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>setTimeout(()=>Dito.su(),30),true));
