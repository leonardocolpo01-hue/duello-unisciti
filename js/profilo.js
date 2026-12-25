/* ================== PROFILO: nickname, cambi e Google Play Giochi ================== */
const Profilo={
  d:Object.assign({nick:'',cambi:0,crediti:0},_ls('ds_profilo',{})), // cambi: quanti ne ha fatti; crediti: cambi pagati e non ancora usati
  gg:{attivo:false,entrato:false,nome:''}, occupato:false, prezzo:'',
  MIN:3, MAX:14,
  nick(){return this.d.nick;},
  salva(){LS.set('ds_profilo',this.d);},
  gratis(){return CONFIG.beta?1:Math.max(0,CONFIG.cambiNomeGratis-this.d.cambi);},
  pulito(s){return String(s||'').normalize('NFC').replace(/\s+/g,' ').trim();},
  // parole vietate, cercate anche se scritte con numeri, spazi o lettere ripetute
  VIET:/cazz|minchi|stronz|vaffan|coglion|puttan|troi[ae]$|zoccol|frocio|froci$|ricchion|finocchi[oa]$|negr[oi]$|nigg|bastard|merd|pompin|bocchin|scopami|sborr|porcodio|diocan|diopor|porcamad|madonnaput|fuck|bitch|cunt|dick|penis|vagina|porn|hitler|nazis|mussolin|stupr|pedofil|terron|mongoloid|handicap/,
  vietato(s){const b=s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/0/g,'o').replace(/[1!|]/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/[^a-z]/g,'');return this.VIET.test(b)||this.VIET.test(b.replace(/(.)\1+/g,'$1$1'))||this.VIET.test(b.replace(/(.)\1+/g,'$1'));},
  errore(s){ // '' se va bene
    if(s.length<this.MIN)return `Servono almeno ${this.MIN} caratteri.`;
    if(s.length>this.MAX)return `Al massimo ${this.MAX} caratteri.`;
    if(!/^[A-Za-zÀÈÉÌÒÙàèéìòù0-9][A-Za-zÀÈÉÌÒÙàèéìòù0-9 _.-]*$/.test(s))return 'Usa solo lettere, numeri, spazi, punto e trattino.';
    if(this.vietato(s))return 'Questo nickname non si può usare. Scegline un altro.';
    return '';
  },
  proposta(){const n=Nomi.testo(Nomi.nuovo()).split(' ');const s=n[0]+' '+n[2];return s.length<=this.MAX?s:n[0].slice(0,11)+n[2];},
  imposta(s,conta){
    this.d.nick=s;if(conta&&!CONFIG.beta){if(this.gratis()>0)this.d.cambi++;else this.d.crediti--;}
    this.salva();
    for(const k of['ds_locals','ds_names']){const L=LS.get(k,null);if(Array.isArray(L)&&L.length&&(conta||/^(Giocatore 1|Tu)$/.test(L[0]))){if(k==='ds_locals'||/^(Giocatore 1|Tu)$/.test(L[0])||conta)L[0]=s;LS.set(k,L);}}
    const p=LS.get('ds_pad',null);if(p){p.name=s;LS.set('ds_pad',p);}
    ROOM=null;this.nuvola();
  },
  // --- cambio pagato: prima si paga, poi il credito resta finché non viene usato
  async caricaPrezzo(){if(!soldiVeri()){this.prezzo=CONFIG.cambioNome.prezzoProva;return;}try{const L=await Nativo.prodotti([CONFIG.cambioNome.id]);this.prezzo=L[0]?L[0].prezzo:'';}catch(e){this.prezzo='';}},
  async riscuoti(){if(!soldiVeri()||!Nativo.riscuoti)return;try{const n=await Nativo.riscuoti(CONFIG.cambioNome.id);if(n>0){this.d.crediti+=n;this.salva();}}catch(e){}},
  async paga(){
    if(soldiVeri()){await Nativo.compraCambio(CONFIG.cambioNome.id);await this.riscuoti();}
    else{await new Promise(r=>setTimeout(r,500));this.d.crediti++;this.salva();}
    return this.d.crediti>0;
  },
  // --- Google Play Giochi: accesso e copia dei progressi nell'account del giocatore
  async giochi(entra){
    if(!window.Nativo||!Nativo.giochi)return;
    try{this.gg=await(entra?Nativo.giochi.entra():Nativo.giochi.stato());if(this.gg.entrato)await this.scarica();}catch(e){if(entra)throw e;}
  },
  dati(){return {v:1,nick:this.d.nick,cambi:this.d.cambi,pezzi:Negozio.vinti};},
  async scarica(){
    const t=await Nativo.giochi.carica();let o=null;try{o=t?JSON.parse(t):null;}catch(e){}
    if(o){Negozio.unisciVinti(o.pezzi);this.d.cambi=Math.max(this.d.cambi,+o.cambi||0);const n=this.pulito(o.nick);if(!this.d.nick&&!this.errore(n))this.d.nick=n;this.salva();}
    await Nativo.giochi.salva(JSON.stringify(this.dati()));
  },
  nuvola(){if(!this.gg.entrato||CONFIG.finto)return;clearTimeout(this._t);this._t=setTimeout(()=>Nativo.giochi.salva(JSON.stringify(this.dati())).catch(()=>{}),1500);},
  async avvia(){
    if(CONFIG.soloUnisciti)return;
    if(!CONFIG.beta){this.caricaPrezzo();this.riscuoti();}const prima=this.d.nick;await this.giochi(false);
    if(view==='benvenuto'){if(this.d.nick)go('home');else if(this.gg.attivo&&!$('bnick').value)renderBenvenuto();}
    else if(view==='home'){if(this.gg.entrato||this.d.nick!==prima)renderHome();}else if(view==='settings')renderSettings();
  }
};
const REGOLE='<details class="regole"><summary>Regole del nickname</summary><p>Online il tuo nickname lo vedono gli altri. Niente insulti, parolacce, contenuti sessuali o d’odio, nomi e dati di altre persone. Chi non le rispetta può essere segnalato, bloccato ed escluso dalle sfide online.</p></details>';
function renderBenvenuto(){
  view='benvenuto';document.body.classList.add('primo');const P=Profilo,sug=P.gg.nome&&!P.errore(P.pulito(P.gg.nome))?P.pulito(P.gg.nome):'';
  app().innerHTML=`<div class="panel benv"><div class="art">${arte('quiz')}</div><h2>Come ti chiami?</h2><p class="muted">Scegli il nickname con cui giocare. Potrai cambiarlo dalle Opzioni.</p>
    <form id="bf"><div class="f"><label for="bnick">Nickname</label><input id="bnick" maxlength="${P.MAX}" autocomplete="off" autocapitalize="words" placeholder="Per esempio ${esc(P.proposta())}" value="${esc(sug)}"></div>
    <p class="msg ko" id="bmsg" role="alert" style="min-height:22px;margin:0 0 8px"></p><button class="btn pri big" type="submit" style="width:100%">Inizia a giocare</button></form>
    ${P.gg.attivo&&!P.gg.entrato?`<button class="btn" id="bgg" style="width:100%;margin-top:10px">${I('gioca')} Accedi con Play Giochi</button><p class="muted" style="font-size:14px">Facoltativo: ritrovi i progressi se cambi telefono.</p>`:''}
    <p class="muted" style="font-size:14px;margin-bottom:0">Continuando accetti le regole qui sotto.</p>${REGOLE}</div>`;
  $('bf').onsubmit=e=>{e.preventDefault();const s=P.pulito($('bnick').value),er=P.errore(s);if(er){$('bmsg').textContent=er;$('bnick').focus();return;}P.imposta(s,false);go('home');};
  if($('bgg'))$('bgg').onclick=async()=>{$('bmsg').textContent='';try{await P.giochi(true);}catch(e){$('bmsg').textContent='Accesso a Play Giochi non riuscito.';return;}if(P.nick())go('home');else renderBenvenuto();};
}
function renderNick(){
  view='nick';const da=Online.daNick?'online':'settings',P=Profilo,g=P.gratis(),pag=g===0&&P.d.crediti<=0;
  app().innerHTML=`<button class="back" id="bk">${I('indietro')} ${Online.daNick?'Uno contro uno':'Opzioni'}</button><div class="panel" style="max-width:480px;margin:0 auto"><h2>${I('solo',28)} Cambia nickname</h2>
    <p class="muted" style="margin-top:0">${CONFIG.beta?'Durante la prova puoi cambiarlo quando vuoi.':g?(g===1?'Ti resta <b>un cambio gratuito</b>.':`Ti restano <b>${g} cambi gratuiti</b>.`):pag?`Hai usato i ${CONFIG.cambiNomeGratis} cambi gratuiti. ${P.prezzo?`Ogni altro cambio costa <b>${esc(P.prezzo)}</b>.`:'Gli altri sono a pagamento, ma ora Google Play non mostra il prezzo.'}`:'Hai già pagato questo cambio.'}</p>
    ${pag&&!soldiVeri()?'<div class="sim">Prova: il pagamento è finto.</div>':''}
    <form id="nf"><div class="f"><label for="nn">Nuovo nickname</label><input id="nn" maxlength="${P.MAX}" autocomplete="off" value="${esc(P.nick())}"></div><p class="msg ko" id="nmsg" role="alert" style="min-height:22px;margin:0 0 8px"></p>
    <button class="btn pri big" id="nok" type="submit" style="width:100%" ${pag&&!P.prezzo?'disabled':''}>${pag&&P.prezzo?`Cambia per ${esc(P.prezzo)}`:'Cambia'}</button></form>${REGOLE}</div>`;
  $('bk').onclick=()=>go(da,Online.modo);
  $('nf').onsubmit=async e=>{e.preventDefault();if(P.occupato)return;const s=P.pulito($('nn').value),er=s===P.nick()?'È già il tuo nickname.':P.errore(s);if(er){$('nmsg').textContent=er;return;}
    if(pag){P.occupato=true;$('nok').disabled=true;let ok=false,pend=false,ann=false;try{ok=await P.paga();}catch(x){const t=String((x.code||'')+' '+(x.message||''));ann=/cancel/i.test(t);pend=/pending/i.test(t);}P.occupato=false;
      if(!ok){if(view!=='nick')return;$('nok').disabled=false;$('nmsg').textContent=ann?'':pend?'Pagamento in attesa: potrai cambiare nickname appena Google lo conferma.':'Pagamento non riuscito. Riprova più tardi.';return;}}
    P.imposta(s,true);if(view==='nick')go(da,Online.modo);};
}
