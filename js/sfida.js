/* ================== SFIDA ONLINE: schermate ==================
   Uno contro uno, in tutte le modalità (regole in duello.js, voce Gare), con uno sconosciuto (Rete/Firebase)
   oppure contro il robot, sempre dichiarato come tale. */
class Robot{ // stesso comportamento di una Sfida in rete, ma tutto sul telefono
  constructor(nome,M,stato){this.M=M;this.io='a';this.lui='b';this.robot=true;this.ascolta=()=>{};this.stato={a:{n:nome,s:rnd(2147483647)},b:{robot:true},r:{}};if(stato)this.stato={...stato,r:stato.r||{}};}
  ora(){return Date.now();}
  async turno(i){this.stato.turno={i,t:Date.now()};this.ascolta(this.stato);
    const d=this.dom[i],giusto=rnd(100)<({1:72,2:52,3:36})[d.d]+(d.tipo==='vf'?12:0);let k,ms;
    if(d.tipo==='vf'){k=giusto?d.giusta:1-d.giusta;ms=1800+rnd(4500);}
    else if(d.tipo==='parola'){k=giusto?rnd(3):3;ms=(giusto?9000:26000)+rnd(16000);}
    else{k=giusto?d.giusta:(d.giusta+1+rnd(3))%4;ms=3200+rnd(5200)+d.q.length*18;}
    clearTimeout(this.T);this.T=setTimeout(()=>this.segna(i,'b',k,ms/this.M.scala),ms);}
  segna(i,chi,k,ms){if(this.finita||this.stato.turno.i!==i)return;const r=this.stato.r[i]=this.stato.r[i]||{};if(!r[chi]){r[chi]={k,ms};this.ascolta(this.stato);}}
  async rispondi(i,k,ms){this.segna(i,'a',k,ms);return true;}
  assente(){return 0;}
  isolato(){return 0;}
  async chiudi(){this.finita=true;clearTimeout(this.T);}
}
const Online={
  rete:null, s:null, fermo:null, tic:null, D:null, fase:'', modo:'', M:null, gente:undefined, visto:-1, da:0, io:-1, errore:'',
  nome(){return Profilo.nick();},
  chiudi(){ // chiamata da go(): esce da qualsiasi punto
    if(this.fermo)this.fermo.si=true;this.fermo=null;clearInterval(this.tic);this.tic=null;
    if(this.s){this.s.ascolta=()=>{};this.s.chiudi(this.fase==='gioco');this.s=null;}
    this.fase='';
  },
  stanza(m){return m==='buzzer'?'d'+BO.length:m+(m==='parola'?BW.length:BO.length);}, // si incontrano solo versioni con le stesse domande
  /* ---- contatore ---- */
  entra(){if(!this.attivo())return;this.rete=this.rete||new Rete(CONFIG.firebase);if(!this.rete.presente)return;this.rete.presente(L=>{this.gente=L;this.conta();});},
  lascia(){this.gente=undefined;if(this.rete&&this.rete.assente)this.rete.assente();},
  faccio(m,c){if(this.rete&&this.rete.faccio)this.rete.faccio(m,c);},
  conta(){
    const L=this.gente,e=$('oconta');
    if(e){const n=L?L.length:0;e.classList.toggle('hidden',!L||!n);e.innerHTML=n>1?`<i></i><span><b>${fmtN(n)}</b> persone online</span>`:'<i></i><span>Ora online ci sei solo tu</span>';}
    app().querySelectorAll('[data-gente]').forEach(x=>{const P=(L||[]).filter(p=>!p.io&&p.m===x.dataset.gente),a=P.filter(p=>p.c).length,g=P.length-a;
      x.innerHTML=[a?`<b>${a===1?'1 aspetta un avversario':a+' aspettano un avversario'}</b>`:'',g?(g===1?'1 sta giocando':g+' stanno giocando'):''].filter(Boolean).join(' · ');x.classList.toggle('hidden',!P.length);});
  },
  attivo(){return !!(CONFIG.firebase&&window.Rete);},
  async cerca(){
    this.chiudi();this.errore='';const f=this.fermo={si:false};this.fase='cerca';this.da=Date.now();setInGame(true);this.schermoCerca();this.entra();this.faccio(this.modo,true);
    this.tic=setInterval(()=>{const e=$('oatt');if(e)e.textContent=Math.floor((Date.now()-this.da)/1000)+' s';const b=$('orob');if(b&&Date.now()-this.da>12000&&!b.dataset.x){b.dataset.x=1;b.classList.add('pri');$('omsg').textContent='Ora non c’è nessuno libero. Puoi continuare ad aspettare o sfidare il robot.';}},500);
    try{
      this.rete=this.rete||new Rete(CONFIG.firebase);
      const s=await this.rete.cerca({nome:this.nome(),versione:this.stanza(this.modo),fermo:f,bloccati:LS.get('ds_bloccati',[]),riserva:Nomi.nuovo()});
      if(f.si||!s){if(s)s.chiudi(true);return;}
      this.inizia(s);
    }catch(e){if(f.si)return;this.chiudi();this.errore='Non riesco a collegarmi. Controlla internet e riprova.';setInGame(false);renderOnline(this.modo);}
  },
  robot(){this.chiudi();this.inizia(new Robot(this.nome(),this.M));},
  // ripresa dopo aver chiuso l'app
  async riprendi(r){
    go('online',r.modo);Ripresa.salva(r);const f=this.fermo={si:false};this.fase='rientro';setInGame(true);
    app().innerHTML=`<div class="panel vs"><div class="cerchi">${I3(r.modo,92)}</div><h2>Rientro nella partita</h2><p class="muted">${MODES[r.modo].name}</p></div>`;
    let s=null;try{this.rete=this.rete||new Rete(CONFIG.firebase);s=await this.rete.rientra(r.p,r.io);}catch(e){s='rete';}
    if(f.si){if(s&&s!=='rete')s.chiudi(true);return;}
    if(!s||s==='rete'){go('online',r.modo);this.errore=s?'Non riesco a collegarmi per tornare nella partita.':'La partita è finita mentre eri fuori.';renderOnline(r.modo);return;}
    this.inizia(s,r);
  },
  riprendiRobot(r){go('online',r.modo);this.inizia(new Robot(this.nome(),this.M,r.stato),r);},
  segna(){const s=this.s;if(!s)return;Ripresa.salva(s.robot?{tipo:'robot',modo:this.modo,stato:s.stato,i:this.visto,aiuti:this.aiuti||0}:{tipo:'online',modo:this.modo,p:s.p,io:s.io,i:this.visto,aiuti:this.aiuti||0});},
  inizia(s,rip){
    this.rip=rip||null;
    this.faccio(s.robot?'menu':this.modo,false);clearInterval(this.tic);this.fermo=null;this.s=s;this.fase='gioco';this.visto=-1;this.io=-1;this.fine=null;setInGame(true);view='online';
    this.D=null;this.chiave='';this.rifiuti=0;Diario.partita=s.p||'robot';Diario.nota('sfida',{m:this.modo,io:s.io,p:s.p||'robot'}); // niente resti della partita precedente
    this.prep=Date.now();this.cambio=0;this.ultimo=Date.now();
    s.ascolta=()=>this.agg();this.tic=setInterval(()=>this.agg(),200);sfx('buzz');this.agg();
  },
  agg(){try{this.passo();}catch(e){Diario.nota('!errore','sfida: '+String(e&&e.message).slice(0,140));this.chiave='';}},
  passo(){
    const s=this.s;if(!s||this.fase!=='gioco'||view!=='online')return;const st=s.stato;
    if(!this.D){if(!st.a)return;this.D=this.M.domande(st.a.s,BO,BW);s.dom=this.D;if(s.robot&&this.rip&&st.turno&&!(st.r[st.turno.i]||{}).b)s.turno(st.turno.i);}
    const via=s.assente(),mia=s.isolato();
    if(via!==this.viaP||mia!==this.miaP){if(via===1)Diario.nota('!linea','avversario');if(mia===1)Diario.nota('!linea','io');if(!via&&this.viaP===1||!mia&&this.miaP===1)Diario.nota('linea tornata');if(via!==2&&this.viaP!==undefined)this.ultimo=Date.now();this.viaP=via;this.miaP=mia;}
    if(mia===2)return this.termina(s.lui,'Hai perso il collegamento per troppo tempo.');
    if(via===2)return this.termina(s.io,'Il tuo avversario ha lasciato la partita.');
    const t=st.turno;
    if(!t){ // presentazione dei giocatori, poi il primo telefono dà il via
      this.disegna('via');if(s.io==='a'&&Date.now()-this.prep>2200&&!this.cambio){this.cambio=1;s.turno(0).catch(()=>{this.cambio=0;});}
      if(Date.now()-this.prep>20000)this.termina(s.io,'Il tuo avversario non risponde.');return;}
    if(t.i!==this.visto){Diario.nota('domanda',t.i);this.visto=t.i;this.mostrata=performance.now();this.io=-1;this.cambio=0;this.chiusaDa=0;this.aiuti=0;this.provate=[];this.errata='';this.ultimo=Date.now();
      if(this.rip){const v=this.rip;this.rip=null;if(!s.robot)this.mostrata-=Math.max(0,Math.min(60000,s.ora()-t.t));if(v.i===t.i)this.aiuti=Math.min(2,v.aiuti||0);const x=((st.r||{})[t.i]||{})[s.io];if(x)this.io=x.k;} // il tempo della domanda è passato anche mentre l'app era chiusa
      this.segna();}
    const M=this.M,i=t.i,d=this.D[i],r=(st.r||{})[i],pass=performance.now()-this.mostrata;
    if(!this.chiusaDa&&M.chiusa(d,r,pass)){this.chiusaDa=Date.now();Diario.nota('chiusa',{i,r:r||0,io:this.io});sfx(M.guadagni(d,r)[s.io]>0?'ok':'ko');}
    if(this.chiusaDa&&Date.now()-this.chiusaDa>=M.PAUSA){
      const e=M.esito(this.D,st.r,i+1);
      if(e)return this.termina(e,'');
      if(s.io==='a'&&!this.cambio){this.cambio=1;s.turno(i+1).catch(()=>{Diario.nota('!rifiutata','turno '+(i+1));this.cambio=0;});}
    }
    if(!via&&!mia&&Date.now()-this.ultimo>M.TEMPO*1000+45000)return this.termina(s.io,'Il tuo avversario non risponde.');
    this.disegna('q'+i+(this.chiusaDa?'c':'')+JSON.stringify(r||0)+this.io+'|'+this.aiuti+this.errata+(this.provate||[]).length+'|'+via+mia+(this.lungo=via===1&&Date.now()-s.luiDa>15000?'z':''));
    // sorveglianza: domanda aperta, tocca a me, ma non c'è niente da toccare
    if(!this.chiusaDa&&this.io<0&&!(r&&r[s.io])&&pass>400&&pass<M.TEMPO*1000&&!app().querySelector('[data-k]:not([disabled]),#ogs')){Diario.nota('!blocco',{i,chiave:this.chiave});this.chiave='';}
    const el=$('otmr');if(el){const l=Math.max(0,Math.ceil(M.TEMPO-pass/1000));el.textContent=this.chiusaDa?'':l+' s';el.classList.toggle('low',l<=5);}
    if(!this.chiusaDa&&pass>M.TEMPO*1000&&this.io<0){this.io=9;}
  },
  chi(k){const st=this.s.stato;return k==='b'&&st.b&&st.b.robot?'Robot':this.leggi((st[k]||{}).n);},
  // un nome arrivato dalla rete si ricontrolla qui: se non è a posto si mostra un soprannome neutro
  leggi(n){if(typeof n==='string'){const s=Profilo.pulito(n);return Profilo.errore(s)?'Avversario':s;}return Nomi.testo(n);},
  tabella(p){const s=this.s,c=(k,col)=>`<div class="pl on" style="--c:${col}"><div class="n">${I(k===s.lui&&s.robot?'robot':'solo')}<span>${esc(this.chi(k))}</span></div><div class="pts">${p[k]}</div><div class="sub">${k===s.io?'Tu':s.robot?'avversario automatico':'avversario'}</div></div>`;return `<div class="score">${c(s.io,'#38bdf8')}${c(s.lui,'#f472b6')}</div>`;},
  disegna(chiave){
    if(this.chiave===chiave||Dito.premuto()&&this.chiave&&chiave!=='via')return;this.chiave=chiave;const s=this.s,st=s.stato;
    if(chiave==='via'){app().innerHTML=`<div class="panel vs"><p class="muted">Sfida trovata</p><h2>${esc(this.chi(s.io))}</h2><b>contro</b><h2>${esc(this.chi(s.lui))}</h2>${s.robot?'<p class="muted">È un avversario automatico, non una persona.</p>':''}<p class="tag">${MODES[this.modo].name}</p><p class="muted">${this.M.regola}</p></div>`;return;}
    const attesa=s.isolato()?'Collegamento perso. Riprovo…':s.assente()===1?`${esc(this.chi(s.lui))} si è scollegato. Lo aspetto per un minuto…`:'';
    const M=this.M,i=st.turno.i,d=this.D[i],r=(st.r||{})[i]||{},ch=!!this.chiusaDa,g=ch?M.guadagni(d,r):null,mia=r[s.io]?r[s.io].k:this.io,sua=r[s.lui],lui=esc(this.chi(s.lui)),corsa=this.modo==='buzzer',risposto=mia>=0;
    const bozza=$('ogs')?$('ogs').value:'',fuoco=document.activeElement&&document.activeElement.id==='ogs';
    let msg='',cl='info';
    if(ch){
      const io=g[s.io],su=g[s.lui];cl=io>su?'ok':io<su?'ko':'info';
      if(corsa)msg=io?'Punto tuo!':su?`Punto a ${lui}`:'Nessun punto: si va avanti.';
      else if(this.modo==='scalata')msg=io&&su?'Gradino superato da tutti e due!':io?`Superato! ${lui} è caduto.`:su?`Sei caduto. ${lui} ha superato il gradino.`:'Sbagliato da entrambi: si continua.';
      else{const f=n=>(n>0?'+':'')+n;msg=`Tu ${f(io)} · ${lui} ${f(su)}${d.tipo==='vf'&&!d.giusta?` · era: ${esc(d.corretta)}`:''}`;}
    }else if(corsa)msg=mia>=0&&mia<4?(mia===d.giusta?'':'Sbagliato. Ora può rispondere solo l’altro.'):sua?'L’avversario ha sbagliato: tocca a te, con calma!':'';
    else if(d.tipo==='parola'&&risposto&&mia<9)msg=(mia<3?`Esatto! ${100-15*mia} punti${sua?'':', più 20 perché sei primo'}.`:'Hai passato.')+(sua?'':` Aspetta ${lui}.`);
    else if(risposto&&mia<9)msg=sua?'':`Risposta data. Aspetta ${lui}.`;
    else if(this.errata)msg=this.errata;
    else if(sua)msg=d.tipo==='parola'?(sua.k<3?`${lui} ha indovinato: puoi ancora farcela!`:`${lui} ha passato.`):`${lui} ha già risposto.`;
    const testa=this.modo==='scalata'?`<div class="ladder gradini">${this.D.map((_,k)=>`<span class="${k<i?'done':k===i?'cur':''}">${k+1}</span>`).join('')}</div>`:'';
    const barra=`${this.tabella(M.punti(this.D,st.r,ch?i+1:i))}${testa}<div class="bar"><span>${this.modo==='scalata'?`Gradino ${i+1}`:`${d.tipo==='parola'?'Parola':d.tipo==='vf'?'Affermazione':'Domanda'} ${i+1}${corsa?'':'/'+M.MASSIMO}`} · ${esc(d.c)} · ${DLAB[d.d]}</span><span class="timer" id="otmr"></span></div>`;
    let corpo;
    if(d.tipo==='parola'){
      const vis=[0,...d.aiuti.slice(0,this.aiuti)],mio=mia>=0&&mia<3;
      corpo=`<div class="qbox clue">${esc(d.q)}</div><div class="tiles">${[...d.parola].map((l,k)=>`<div class="tile ${mio?'win':ch?(vis.includes(k)?'rev':'lose'):vis.includes(k)?'rev':''}">${mio||ch||vis.includes(k)?l:''}</div>`).join('')}</div>`+
        (ch||risposto?'':`<div class="guess"><input id="ogs" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Scrivi la parola" aria-label="Scrivi la parola"><button class="btn pri" id="otry">Prova</button></div><div class="actions"><button class="btn" id="ohint" ${this.aiuti>=d.aiuti.length?'disabled':''}>${I('lente')} Scopri una lettera (−15)</button><button class="btn" id="opass">Passo</button></div>`);
    }else if(d.tipo==='vf')corpo=`<div class="qbox ${ch?(g[s.io]>0?'flash-ok':g[s.io]<0?'flash-ko':''):''}" style="flex-direction:column"><div>${esc(d.q)}</div><div class="vfans">→ ${esc(d.mostrata)}</div></div><div class="vfbtns"><button class="f ${mia===0?'scelto':''}" data-k="0" ${ch||risposto?'disabled':''}>${I('chiudi')} Falso</button><button class="v ${mia===1?'scelto':''}" data-k="1" ${ch||risposto?'disabled':''}>${I('ok')} Vero</button></div>`;
    else corpo=`<div class="qbox">${esc(d.q)}</div><div class="answers">${d.opts.map((o,k)=>`<button class="ans ${ch&&k===d.giusta?'ok':''} ${k===mia&&k!==d.giusta&&(ch||corsa)?'ko':''} ${k===mia&&!ch&&(k===d.giusta||!corsa)?'sel':''}" data-k="${k}" ${ch||risposto?'disabled':''}><span class="L">${LET[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
    app().innerHTML=`${barra}${corpo}<div class="msg ${attesa?'ko':cl}" role="status">${attesa||msg}</div>${this.lungo&&attesa?'<div class="actions"><button class="btn" id="onow">Non aspettare più</button></div>':''}${Diario.link()}`;
    if($('onow'))$('onow').onclick=()=>this.termina(s.io,'Il tuo avversario non è tornato.');
    const invia=k=>{if(this.io>=0||this.chiusaDa)return;this.io=k;Diario.nota('rispondo',{i,k});
      s.rispondi(i,k,(performance.now()-this.mostrata)/M.scala).then(ok=>{if(s.robot&&this.s===s)this.segna();if(ok!==false||this.s!==s||this.visto!==i)return;Diario.nota('!rifiutata',{i,k});
        if(!this.chiusaDa&&!((s.stato.r||{})[i]||{})[s.io]&&++this.rifiuti<6){this.io=-1;this.errata='Risposta non arrivata: riprova.';this.agg();}});
      this.agg();};
    app().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>invia(+b.dataset.k));
    const c=$('ogs');if(c){
      c.value=this.errata?'':bozza;if(fuoco||!bozza&&matchMedia('(hover:hover)').matches)c.focus();
      const prova=()=>{const v=norm(c.value);if(!v)return;this.provate.push(v);if(v===d.parola)return invia(this.aiuti);this.errata=v.length!==d.parola.length?`No: la parola ha ${d.parola.length} lettere.`:`«${v}» non è giusta, riprova!`;c.focus();this.agg();};
      c.oninput=()=>{this.errata='';this.chiave=this.chiave.replace(/\|.*$/,'|'+this.aiuti+this.provate.length);};c.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();prova();}};$('otry').onclick=prova;
      $('ohint').onclick=()=>{if(this.aiuti<d.aiuti.length){this.aiuti++;this.errata='';this.segna();this.agg();}};$('opass').onclick=()=>invia(3);
    }
  },
  termina(e,nota){
    const s=this.s,st=s.stato,M=this.M,modo=this.modo,fatte=Math.min(M.MASSIMO,this.visto+(this.chiusaDa?1:0)),p=M.punti(this.D||[],st.r,fatte),vinto=e===s.io;
    Diario.nota('fine',{e,io:s.io,nota:nota?1:0,p});clearInterval(this.tic);this.tic=null;this.fase='fine';this.chiave='';this.viaP=this.miaP=undefined;sfx(vinto?'win':'ko');
    const H=[];for(let i=0;i<fatte;i++){const d=this.D[i],r=((st.r||{})[i]||{}),g=M.guadagni(d,r);markSeen(d.id);
      if(d.tipo==='vf'){[s.io,s.lui].forEach((x,p)=>H.push({n:i+1,type:'vf',p,q:d.q,shown:d.mostrata,truth:!!d.giusta,correct:d.corretta,ans:r[x]?!!r[x].k:null,ok:!!r[x]&&r[x].k===d.giusta,cat:d.c}));continue;}
      if(d.tipo==='parola'){[s.io,s.lui].forEach((x,p)=>{const ok=M.ok(d,r,x);H.push({n:i+1,type:'word',p,clue:d.q,word:d.parola,cat:d.c,d:d.d,guesses:ok?[d.parola]:[],hints:ok?r[x].k:0,gain:g[x],ok,end:ok?'win':r[x]?'pass':'time'});});continue;}
      H.push({n:i+1,type:'mc',q:d.q,opts:d.opts,correct:d.giusta,cat:d.c,d:d.d,turn:-1,lifes:[],gone:[],att:[s.io,s.lui].map((k,p)=>r[k]?{p,k:r[k].k,role:'',ok:r[k].k===d.giusta,gain:modo==='quiz'?g[k]:0,res:''}:null).filter(Boolean)});}
    const nomi=[{name:this.chi(s.io),color:'#38bdf8'},{name:this.chi(s.lui),color:'#f472b6'}];
    const h=LS.get('ds_hist',[]),ora=Date.now();Storia.salva(ora,nomi,H);h.unshift({t:ora,mode:`${s.robot?'Robot':'Online'} · ${MODES[modo].name}`,p:[[nomi[0].name,p[s.io]],[nomi[1].name,p[s.lui]]],w:e==='pari'?-1:vinto?0:1});LS.set('ds_hist',h.slice(0,60));
    const suoId=!s.robot&&st[s.lui]&&st[s.lui].u,suoNome=(st[s.lui]||{}).n,rete=this.rete;const premi=Negozio.guadagna(giuste(H,0));saveMem();const tab=this.tabella(p),rob=s.robot;s.ascolta=()=>{};s.chiudi(!!nota);Ripresa.togli();this.s=null;this.D=null;this.faccio('menu',false);
    app().innerHTML=`<div class="panel" style="text-align:center"><p class="tag" style="margin:0">${MODES[modo].name}</p><h2>${e==='pari'?'Pareggio!':vinto?COPPA+' Hai vinto!':'Hai perso'}</h2>${nota?`<p class="muted" style="margin:0 0 10px">${nota}</p>`:''}${tab}
      <div class="actions"><button class="btn pri" id="oanc">${rob?'Sfida ancora il robot':'Nuovo avversario'}</button><button class="btn" id="oesc">Esci</button></div>${suoId?`<div class="actions modera"><button class="btn sm" id="oseg">Segnala nickname</button><button class="btn sm" id="oblo">Blocca giocatore</button></div><p class="msg info" id="omod" role="status" style="margin:0"></p>`:''}</div>${premiHTML(premi)}${H.length?recapBlock(H,nomi,'rcp'):''}`;
    if(vinto)coriandoli();if(H.length)wireRecap(H,nomi,'rcp');window.scrollTo(0,0);
    $('oanc').onclick=()=>{Banner.togli();rob?this.robot():this.cerca();};$('oesc').onclick=()=>go('online');
    if(suoId){
      $('oseg').onclick=async()=>{$('oseg').disabled=true;try{await rete.segnala(suoId,suoNome);$('omod').textContent='Segnalazione inviata. Grazie.';}catch(e){$('oseg').disabled=false;$('omod').textContent='Segnalazione non inviata. Riprova.';}};
      $('oblo').onclick=()=>{const L=LS.get('ds_bloccati',[]);if(!L.includes(suoId))L.push(suoId);LS.set('ds_bloccati',L.slice(-200));$('oblo').disabled=true;$('omod').textContent='Bloccato: non vi incontrerete più.';};
    }
    Banner.mostra();
  },
  schermoCerca(){
    app().innerHTML=`<div class="panel vs"><div class="cerchi" style="color:${TINTE[this.modo][0]};background:${TINTE[this.modo][1]}">${I3(this.modo,92)}</div><h2>Cerco un avversario</h2><p class="tag">${MODES[this.modo].name}</p><p class="muted">Tu sei <b style="color:var(--txt)">${esc(this.nome())}</b> · <span id="oatt">0 s</span></p><p class="conta hidden" id="oconta"></p><p id="omsg" role="status"></p>
      <div class="actions"><button class="btn" id="orob">${I('robot')} Sfida il robot</button><button class="btn" id="oann">Annulla</button></div></div>`;
    $('orob').onclick=()=>this.robot();$('oann').onclick=()=>go('online',this.modo);this.conta();
  }
};
// senza argomento: elenco delle modalità; con la modalità: la sua pagina
function renderOnline(m){
  view='online';const O=Online,ok=O.attivo();m=MODES[m]?m:'';O.modo=m;O.M=m?Gare[m]:null;
  const conta='<p class="conta hidden" id="oconta" role="status"></p>',io=`<div class="setrow"><div class="t"><small>Giochi come</small><b style="font-size:19px">${esc(O.nome())}</b></div><button class="btn sm" id="onick">Cambia</button></div>`;
  if(!m){
    app().innerHTML=`<div class="panel" style="max-width:560px;margin:0 auto"><h2>${I('mondo',28)} Uno contro uno</h2>${conta}
      <p class="muted" style="margin-top:0">Scegli una modalità e sfida un altro giocatore. ${ok?'':'Per ora puoi giocare contro il robot.'}</p>${io}
      <div class="olista">${Object.keys(MODES).map(k=>`<button data-om="${k}" style="--m:${TINTE[k][0]};--mb:${TINTE[k][1]}"><span class="oic">${I3(k,54)}</span><span class="ot"><b>${MODES[k].name}</b><small class="hidden" data-gente="${k}"></small></span>${I('avanti')}</button>`).join('')}</div></div>`;
    app().querySelectorAll('[data-om]').forEach(b=>b.onclick=()=>go('online',b.dataset.om));
  }else{
    app().innerHTML=`<button class="back" id="bk">${I('indietro')} Uno contro uno</button><div class="panel" style="max-width:520px;margin:0 auto">
      <h2 style="color:${TINTE[m][0]}">${I3(m,54)} ${MODES[m].name}</h2>${conta}<p class="muted" style="margin-top:0">${O.M.regola}</p>${io}
      ${O.errore?`<p class="msg ko">${esc(O.errore)}</p>`:''}<p class="info2 hidden" data-gente="${m}"></p>
      <div class="actions" style="flex-direction:column"><button class="btn pri big" id="ocer" ${ok?'':'disabled'}>${I('mondo')} ${ok?'Cerca un avversario':'Avversari online: in arrivo'}</button><button class="btn big" id="orob">${I('robot')} Sfida il robot</button></div>
      <p class="muted" style="font-size:14px;margin-bottom:0">Nessuna registrazione: l’altro giocatore vede solo il tuo nickname.</p></div>`;
    O.errore='';$('bk').onclick=()=>go('online');$('ocer').onclick=()=>O.cerca();$('orob').onclick=()=>O.robot();
  }
  O.daNick=false;$('onick').onclick=()=>{O.daNick=true;go('nick');};O.entra();O.faccio('menu',false);O.conta();
}
// app in secondo piano: si esce dal contatore, a meno che si stia cercando o giocando
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!Online.fase||Online.fase==='fine')Online.lascia();}else if(view==='online')Online.entra();});
