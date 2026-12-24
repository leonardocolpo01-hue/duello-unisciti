/* ================== SCHERMO: TV, computer, browser ==================
   Il gioco si apre anche dal browser (iPhone, computer, smart TV). Sulla TV compaiono QR, domande e punteggi;
   ognuno risponde dal suo telefono e il primo che entra fa partire la partita. */
const Schermo={
  _tv:false, blocco:null, vuole:false,
  grande(){return innerWidth>=900&&innerHeight>=500;},
  indirizzo(){return CONFIG.paginaUnisciti.replace(/^https:\/\//,'').replace(/\/$/,'');},
  // sulla TV tutto si ingrandisce quanto basta per leggere dal divano senza dover scorrere
  tv(on){this._tv=!!on;document.body.classList.toggle('tv',this._tv);this.misura();if(this._tv)this.acceso(true);},
  misura(){const w=document.querySelector('.wrap'),o=$('ovc'),z=this.grande()?Math.max(1,this._tv?Math.min(3,innerWidth/1060,innerHeight/670):Math.min(1.7,innerWidth/1060,innerHeight/800)):1;w.style.zoom=z===1?'':z;o.style.zoom=z===1?'':z;},
  // schermo sempre acceso mentre si gioca
  acceso(on){
    if(window.Nativo){Nativo.schermoAcceso(on||this._tv);return;}
    this.vuole=on||this._tv;
    if(!navigator.wakeLock)return;
    if(this.vuole&&!this.blocco)navigator.wakeLock.request('screen').then(b=>{this.blocco=b;b.addEventListener('release',()=>{if(this.blocco===b)this.blocco=null;});if(!this.vuole)b.release();}).catch(()=>{});
    else if(!this.vuole&&this.blocco)this.blocco.release().catch(()=>{});
  },
  async manda(b){
    const url=CONFIG.paginaUnisciti;
    if(navigator.share&&!window.Nativo){try{await navigator.share({title:'Duello del Sapere',text:'Gioca con me a Duello del Sapere, si apre dal browser:',url});}catch(e){}return;}
    try{await navigator.clipboard.writeText(url);b.textContent='Link copiato';}catch(e){overlay(`<h2>Il link del gioco</h2><p style="word-break:break-all">${esc(url)}</p><div class="actions"><button class="btn pri" id="lkok">Ok</button></div>`);$('lkok').onclick=closeOv;}
  },
  // iPhone: Safari può cancellare i progressi dei siti poco usati, dalla schermata Home no
  consiglio(){
    const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(!CONFIG.web||!ios||navigator.standalone||LS.get('ds_casa',0))return '';
    return `<div class="nuova casa">${I('telefono',26)}<span><b>Mettilo tra le tue app</b><small>Tocca Condividi e poi «Aggiungi alla schermata Home»: si apre a schermo intero e tiene i tuoi progressi</small></span><button class="x" data-casa aria-label="Chiudi il consiglio">${I('chiudi',22)}</button></div>`;
  }
};
addEventListener('resize',()=>Schermo.misura());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Schermo.vuole)Schermo.acceso(true);});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-casa],[data-pieno]');if(!t)return;
  if(t.dataset.casa!==undefined){LS.set('ds_casa',1);t.closest('.casa').remove();return;}
  const d=document,h=d.documentElement;if(d.fullscreenElement)d.exitFullscreen();else (h.requestFullscreen||h.webkitRequestFullscreen||(()=>{})).call(h);});
// iPhone e TV fanno partire l'audio solo dopo un tocco
document.addEventListener('pointerdown',function f(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){}document.removeEventListener('pointerdown',f);});

// cosa si vede dove, gioco per gioco
const TVGIOCO={
  quiz:'La domanda è sulla TV e sul telefono di chi è di turno. Se sbaglia, sugli altri telefoni compare il pulsante per rubarla.',
  scalata:'Sulla TV si vede la scala di tutti. Chi è di turno risponde dal telefono e decide se fermarsi.',
  parola:'Indizio e caselle sono sulla TV. Chi è di turno scrive la parola dal telefono.',
  buzzer:'Tutti leggono la domanda sulla TV. Il telefono diventa il pulsante: il primo che preme risponde.',
  vf:'Ognuno gioca sul suo telefono, tutti insieme. La classifica si aggiorna sulla TV.'
};
function renderTV(m){
  view='tv';if(m)tinta(m);const pieno=Schermo.grande();
  app().innerHTML=`<button class="back" id="bk">${I('indietro')} ${m?'Modalità':'Opzioni'}</button><div class="panel guidatv" style="max-width:640px;margin:0 auto">
    <h2>${I('tv',30)} Gioca sulla TV</h2><p class="muted" style="margin-top:0">Le domande stanno sullo schermo grande, ognuno risponde dal suo telefono. Da 2 a ${MAXP} giocatori, iPhone e Android insieme.</p>
    ${m?`<p class="info2"><b>${MODES[m].name}.</b> ${TVGIOCO[m]}</p>`:''}
    <ol>
      <li><b>Apri il gioco sullo schermo grande</b>
        <p><b>Con un computer</b> collegato alla TV, o sul suo monitor: apri il browser e vai a</p><p class="indir">${esc(Schermo.indirizzo())}</p><button class="btn sm" id="tlink">Manda il link</button>
        <p><b>Con una smart TV:</b> prova lo stesso indirizzo nel suo browser. Su quelle vecchie può non funzionare.</p>
        <p><b>Senza computer:</b> trasmetti lo schermo del telefono. Su Android si chiama Trasmetti o Smart View, su iPhone Duplica schermo. Poi premi il pulsante qui sotto e tieni il telefono in orizzontale.</p></li>
      <li><b>Scegli un gioco e premi «Sulla TV con i telefoni»</b><p>Compare un codice QR.</p></li>
      <li><b>Ognuno inquadra il QR con la fotocamera</b><p>Si apre il browser: non serve installare nulla. Serve solo internet.</p></li>
      <li><b>Il primo che entra fa partire la partita</b><p>Sceglie il gioco e preme Inizia dal suo telefono.</p></li>
    </ol>
    <button class="btn pri big" id="tvqui" style="width:100%">${pieno?'Inizia su questo schermo':'Usa questo telefono come schermo'}</button></div>`;
  $('bk').onclick=()=>go(m?'home':'settings');$('tlink').onclick=()=>Schermo.manda($('tlink'));$('tvqui').onclick=()=>go('setup',{m:m||LS.get('ds_mode','quiz'),tv:true});
}
// sala d'attesa mostrata sulla TV
function salaTV(P,N,url,min){
  const c=guida(),primo=P[c];
  const stato=!N||N.state==='connecting'?'<p class="muted">Preparo il codice…</p>':N.state==='err'?`<p class="msg ko">${esc(N.err)}</p><button class="btn" id="netRetry">Riprova</button>`:'';
  return `<div class="satv"><div class="sqr">${stato||(url?`<div class="qr">${qrSVG(url,216)}</div>`:'')}</div><div class="sinfo">
    <h2>Inquadra il QR per giocare</h2><p class="muted" style="margin:0">Con la fotocamera del telefono, iPhone o Android. Non serve installare nulla.</p>
    ${stato?'':`<p class="scod">Oppure apri il gioco, premi Unisciti e scrivi <b>${N.code}</b></p>`}
    <p class="muted" style="margin:0 0 12px">${TVGIOCO[ROOM.mode]}</p>
    <div class="spl">${P.map((p,i)=>`<span style="--c:${p.color}">${esc(p.name)}${p.online===false?' (scollegato)':''}<button data-rm="${i}" aria-label="Togli ${esc(p.name)}">${I('chiudi',16)}</button></span>`).join('')||'<em>Ancora nessuno</em>'}</div>
    <p style="margin:12px 0 0"><b>${!P.length?'Il primo che entra guida la partita dal suo telefono.':P.length<min?'Ne serve almeno un altro.':primo?`${esc(primo.name)} può far partire la partita dal suo telefono.`:'Premete «Inizia la partita» qui sotto.'}</b></p></div></div>`;
}
