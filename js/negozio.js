/* ================== PACCHETTI ==================
   Un pacchetto si apre in due modi: comprandolo (fa fede Google Play, riletto a ogni avvio)
   oppure giocando: ogni CONFIG.rispostePerPezzo risposte giuste in una materia si sblocca un pezzo,
   e con CONFIG.pezzi pezzi il pacchetto è completo. */
const _ls=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}};
const soldiVeri=()=>!!window.Nativo&&!CONFIG.finto;
const Negozio={
  mie:new Set(_ls('ds_acquisti',[])), vinti:_ls('ds_pezzi',{}), // vinti: {idPacchetto:{n:pezzi,r:risposte verso il prossimo}}
  prezzi:{}, stato:'', msg:'', occupato:'', gratis:new Set(), pezzo:new Map(), quante:{}, _pack:null,
  ids(){return CONFIG.pacchetti.map(p=>p.id).concat(CONFIG.completo.id);},
  packDi(cat){if(!this._pack){this._pack={};CONFIG.pacchetti.forEach(p=>p.cat.forEach(c=>this._pack[c]=p.id));}return this._pack[cat];},
  // parte gratuita: stesso numero per categoria, in parti uguali tra le 3 difficoltà; il resto è diviso in pezzi
  segnaGratis(BQ){
    const g={};BQ.forEach(q=>{((g[q.c]=g[q.c]||{1:[],2:[],3:[]})[q.d]).push(q.id);});
    Object.values(g).forEach(d=>[1,2,3].forEach(k=>{const L=d[k],n=Math.min(L.length,Math.round(CONFIG.gratisPerCategoria/3));for(let i=0;i<n;i++)this.gratis.add(L[Math.floor(i*L.length/n)]);}));
    BQ.forEach(q=>{if(this.gratis.has(q.id))return;const p=this.packDi(q.c);const i=this.quante[p]||0;this.pezzo.set(q.id,i%CONFIG.pezzi);this.quante[p]=i+1;});
  },
  pezzi(id){return Math.min(CONFIG.pezzi,(this.vinti[id]||{}).n||0);},
  comprato(id){return this.mie.has(CONFIG.completo.id)||this.mie.has(id);},
  ha(id){return this.comprato(id)||this.pezzi(id)>=CONFIG.pezzi;},
  // domande scritte dall'utente: solo per chi ha COMPRATO il pacchetto completo (non basta vincere o comprare i singoli)
  premium(){return this.mie.has(CONFIG.completo.id);},
  chiudi(){if(typeof view!=='undefined'&&view==='bank'&&!this.premium())go('shop');},
  tutto(){return CONFIG.pacchetti.every(p=>this.ha(p.id));},
  libera(q){if(this.gratis.has(q.id))return true;const p=this.packDi(q.c);return this.ha(p)||this.pezzo.get(q.id)<this.pezzi(p);},
  chiave(){return [...this.mie].sort().join()+JSON.stringify(this.vinti);},
  domande(id,da,a){let n=0;const T=this.quante[id]||0;for(let i=da;i<a;i++)n+=Math.floor(T/CONFIG.pezzi)+(i<T%CONFIG.pezzi?1:0);return n;},
  // risposte: {categoria: punti}. Restituisce cosa è cambiato, dal più interessante
  guadagna(risposte){
    if(CONFIG.web)return []; // nel browser non ci sono pacchetti
    const per={};Object.entries(risposte).forEach(([c,n])=>{const p=this.packDi(c);if(p&&n>0)per[p]=(per[p]||0)+n;});
    const out=[];
    Object.entries(per).forEach(([id,n])=>{
      if(this.ha(id))return;
      const v=this.vinti[id]||{n:0,r:0},da=v.n,piu=n;let r=v.r+n,k=v.n;
      while(r>=CONFIG.rispostePerPezzo-1e-6&&k<CONFIG.pezzi){k++;r-=CONFIG.rispostePerPezzo;}
      if(k>=CONFIG.pezzi)r=0;
      this.vinti[id]={n:k,r:Math.max(0,Math.round(r*100)/100)};
      out.push({id,da,a:k,nuove:this.domande(id,da,k),piu});
    });
    this.salva();
    return out.sort((x,y)=>(y.a-y.da)-(x.a-x.da)||this.vinti[y.id].r-this.vinti[x.id].r);
  },
  unisciVinti(o){let ch=false;Object.entries(o||{}).forEach(([id,v])=>{if(!v||!this.quante[id])return;const m=this.vinti[id]||{n:0,r:0},n=Math.min(CONFIG.pezzi,+v.n||0),r=+v.r||0;if(n>m.n||(n===m.n&&r>m.r)){this.vinti[id]={n,r};ch=true;}});if(ch)this.salva();return ch;},
  salva(){try{localStorage.setItem('ds_acquisti',JSON.stringify([...this.mie]));localStorage.setItem('ds_pezzi',JSON.stringify(this.vinti));}catch(e){}},
  ridisegna(){if(typeof view==='undefined')return;if(view==='shop')renderNegozio();else if(view==='home')renderHome();},
  async rileggi(){ // true se Google Play ha risposto
    if(!soldiVeri())return false;
    try{const a=await Nativo.acquisti();const n=new Set(a.filter(id=>this.ids().includes(id)));
      const ch=n.size!==this.mie.size||[...n].some(x=>!this.mie.has(x));this.mie=n;this.salva();if(ch){this.ridisegna();this.chiudi();if(this.premium())Banner.togli();}return true;}
    catch(e){return false;}
  },
  async caricaPrezzi(){
    if(!soldiVeri())return;
    this.stato='carico';
    try{const L=await Nativo.prodotti(this.ids());this.prezzi=Object.fromEntries(L.map(p=>[p.id,p.prezzo]));this.stato=L.length?'ok':'vuoto';}
    catch(e){this.stato='errore';}
    if(view==='shop')renderNegozio();
  },
  prezzo(p){return soldiVeri()?this.prezzi[p.id]||'':p.prezzoProva;},
  async compra(id){
    if(this.occupato||CONFIG.beta)return;this.occupato=id;this.msg='';renderNegozio();
    try{
      if(soldiVeri()){await Nativo.compra(id);if(!await this.rileggi()){this.mie.add(id);this.salva();}}
      else{await new Promise(r=>setTimeout(r,500));this.mie.add(id);this.salva();}
      if(this.mie.has(id)){this.msg='Fatto! Le nuove domande sono già nel gioco.';sfx('win');}
      else this.msg='Pagamento in attesa: il pacchetto si sblocca appena Google lo conferma.';
    }catch(e){
      const t=String(e&&(e.code||'')+' '+(e.message||''));
      this.msg=/cancel/i.test(t)?'':/pending/i.test(t)?'Pagamento in attesa: il pacchetto si sblocca appena Google lo conferma.':/already|owned/i.test(t)?'Lo hai già comprato: lo sto ripristinando.':'Acquisto non riuscito. Controlla la connessione e riprova.';
      if(/already|owned/i.test(t))await this.rileggi();
    }
    this.occupato='';if(view==='shop')renderNegozio();
  },
  async ripristina(){
    if(!soldiVeri())return this.mie.size?'Acquisti di prova già attivi.':'Nessun acquisto da ripristinare.';
    if(!await this.rileggi())return 'Google Play non risponde. Controlla la connessione e riprova.';
    return this.mie.size?'Acquisti ripristinati.':'Nessun acquisto trovato su questo account Google.';
  },
  avvia(){
    if(!soldiVeri()||CONFIG.soloUnisciti||CONFIG.beta)return;
    this.rileggi();this.caricaPrezzi();
    Nativo.quandoCambia(()=>this.rileggi());
  }
};
const plur=(n,a,b)=>`${fmtN(n)} ${n===1?a:b}`;
// barra a pezzi: pieni quelli presi, evidenziati quelli appena vinti
function barraPezzi(id,da){
  const n=Negozio.pezzi(id),v=Negozio.vinti[id]||{r:0},q=n<CONFIG.pezzi?v.r/CONFIG.rispostePerPezzo:0;
  return `<div class="pz" role="img" aria-label="${n} pezzi su ${CONFIG.pezzi}">${Array.from({length:CONFIG.pezzi},(_,i)=>`<i class="${i<n?(da!=null&&i>=da?'new':'on'):''}">${i===n&&q?`<b style="width:${Math.round(q*100)}%"></b>`:''}</i>`).join('')}</div>`;
}
// risposte giuste già fatte verso il prossimo pezzo (nel Vero o falso ne servono tre per farne una: si mostra il numero intero)
const fatte=id=>Math.floor(((Negozio.vinti[id]||{}).r||0)+1e-6);
function tappa(id){const n=fatte(id),T=CONFIG.rispostePerPezzo,pz=Negozio.pezzi(id);
  return `<div class="tappa"><span class="punti">${n}<small> su ${T}</small></span><div class="barra" role="img" aria-label="${n} risposte giuste su ${T}"><b style="width:${Math.round(((Negozio.vinti[id]||{}).r||0)/T*100)}%"></b></div><span class="d">risposte giuste per il pezzo ${pz+1}</span></div>`;}
// riquadro di fine partita
function premiHTML(L){
  if(!L.length)return '';const N=id=>(Negozio.vinti[id]||{r:0}).r;
  return `<div class="panel premi"><h2>I tuoi pacchetti</h2>${L.slice(0,4).map(x=>{const p=CONFIG.pacchetti.find(y=>y.id===x.id),fin=x.a>=CONFIG.pezzi;
    return `<div class="pr">${I(p.ic,28)}<div><b>${esc(p.nome)}</b><span class="piu">${x.piu>=.99?`+${Math.floor(x.piu+1e-6)} ${Math.floor(x.piu+1e-6)===1?'giusta':'giuste'}`:''}</span>${fin?'':`<div class="barra" style="margin:8px 0 6px"><b class="${x.a>x.da?'new':''}" style="width:${Math.round(N(x.id)/CONFIG.rispostePerPezzo*100)}%"></b></div>`}<small class="${x.a>x.da?'win':''}">${fin?'Pacchetto completo: è tutto tuo!':x.a>x.da?`${x.a-x.da===1?'Un pezzo nuovo':(x.a-x.da)+' pezzi nuovi'}: ${plur(x.nuove,'domanda','domande')} in più`:`${fatte(x.id)} su ${CONFIG.rispostePerPezzo} risposte giuste per il pezzo ${x.a+1}`}</small></div></div>`;}).join('')}
    ${L.length>4?`<p class="muted" style="margin:10px 0 0;font-size:14px">Hai fatto progressi anche in ${L.length-4===1?"un'altra materia":`altre ${L.length-4} materie`}.</p>`:''}</div>`;
}
function renderNegozio(){
  view='shop';
  const N=Negozio;
  const beta=CONFIG.beta;
  const btn=(p,own)=>{
    if(beta)return own?`<span class="n win">${I('ok')} Completato giocando</span>`:'';
    if(own)return `<button class="btn" disabled>${I('ok')} ${p.id===CONFIG.completo.id||N.comprato(p.id)?'Sbloccato':'Completato giocando'}</button>`;
    const pr=N.prezzo(p);
    if(N.occupato===p.id)return '<button class="btn pri" disabled>Un attimo…</button>';
    return pr?`<button class="btn pri" data-buy="${p.id}" ${N.occupato?'disabled':''}>Sblocca subito · ${esc(pr)}</button>`:`<button class="btn" disabled>${N.stato==='carico'?'Carico il prezzo…':'Non disponibile'}</button>`;
  };
  const c=CONFIG.completo, all=N.premium(), restano=BQ.filter(q=>!N.libera(q)).length;
  app().innerHTML=`<button class="back" id="bk">${I('indietro')} Opzioni</button><h2>Pacchetti di domande</h2>
    <p class="muted" style="margin-top:0">Contano le risposte giuste, non le domande viste. Ogni ${CONFIG.rispostePerPezzo} in una materia vinci un pezzo, con ${CONFIG.pezzi} pezzi il pacchetto è tuo. Nel Vero o falso ne servono tre per farne una. ${beta?'':'Se hai fretta, lo compri una volta sola. '}Basta che lo abbia chi apre la sala.</p>
    ${beta?`<button class="btn sm" id="shinfo" style="margin-bottom:14px">Cosa sarà a pagamento</button>`:''}
    ${soldiVeri()||beta?'':'<div class="sim">'+(CONFIG.finto?'Modalità sviluppatore':'Prova dal browser')+': gli acquisti sono finti e non paghi nulla. <button class="btn sm" id="simx" style="margin-left:6px">Azzera tutto</button></div>'}
    ${!beta&&(N.stato==='errore'||N.stato==='vuoto')?'<div class="sim">Google Play non ha restituito i prezzi. <button class="btn sm" id="shopre" style="margin-left:6px">Riprova</button></div>':''}
    <p class="msg info" style="margin:0 0 10px;min-height:0" role="status">${esc(N.msg)}</p>
    <div class="grid shopgrid">${CONFIG.pacchetti.map(p=>{const own=N.ha(p.id),n=N.pezzi(p.id);return `<div class="item ${own?'own':''}"><h3>${I(p.ic,30)} ${esc(p.nome)}</h3><p>${esc(p.desc)}</p>
      ${own?`<span class="n">${plur(N.quante[p.id],'domanda','domande')} in più, tutte aperte</span>`:`${tappa(p.id)}${barraPezzi(p.id)}<span class="n">${n===1?'1 pezzo vinto':n+' pezzi vinti'} su ${CONFIG.pezzi} · ${plur(N.domande(p.id,0,n),'domanda aperta','domande aperte')} su ${fmtN(N.quante[p.id])}</span>`}${btn(p,own)}</div>`;}).join('')}</div>
    ${beta?'':`<div class="item all ${all?'own':''}" style="margin-top:14px"><h3>${I('stella',30)} ${esc(c.nome)}</h3><p>${esc(c.desc)}</p>${all?'':`<span class="n">${restano?plur(restano,'domanda','domande')+' ancora da aprire':'I pacchetti li hai già tutti: così togli la pubblicità e scrivi le tue domande'}</span>`}${btn(c,all)}</div>
    <div class="actions"><button class="btn sm" id="shopres">Ripristina acquisti</button></div>`}`;
  $('bk').onclick=()=>go('settings');if($('shinfo'))$('shinfo').onclick=()=>go('info');
  app().querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>N.compra(b.dataset.buy));
  if($('shopres'))$('shopres').onclick=async()=>{N.msg=await N.ripristina();if(view==='shop')renderNegozio();};
  if($('simx'))$('simx').onclick=()=>{N.mie=new Set();N.vinti={};N.salva();N.msg='';saveMem();renderNegozio();};
  if($('shopre'))$('shopre').onclick=()=>{N.caricaPrezzi();renderNegozio();};
}
/* ================== PUBBLICITÀ ==================
   Un solo banner, in fondo alla schermata di fine partita. Mai a tutto schermo, mai durante il gioco. */
const Banner={
  on:false,
  mostra(){
    if(this.on||CONFIG.beta||CONFIG.soloUnisciti||Negozio.premium())return; // chi ha «Tutto il Sapere» non vede pubblicità
    this.on=true;
    if(soldiVeri()){Nativo.banner(CONFIG.bannerAdMob,h=>{document.body.style.setProperty('--ad',(this.on?h:0)+'px');});return;}
    const d=document.createElement('div');d.id='adprova';d.textContent='Spazio del banner pubblicitario';document.body.appendChild(d);document.body.style.setProperty('--ad','60px');
  },
  togli(){
    if(!this.on)return;this.on=false;document.body.style.setProperty('--ad','0px');
    {if(window.Nativo)Nativo.togliBanner();const d=$('adprova');if(d)d.remove();}
  }
};
