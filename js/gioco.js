/* ================== UTIL ================== */
const $=id=>document.getElementById(id);
const app=()=>$('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtN=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function rnd(n){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;}catch(e){return Math.floor(Math.random()*n);}}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z]/g,'');
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const LET='ABCD';
const DLAB={1:'Facile',2:'Media',3:'Difficile'};
function overlay(h){$('ovc').innerHTML=h;$('ov').classList.remove('hidden');}
function closeOv(){$('ov').classList.add('hidden');}
const ovOpen=()=>!$('ov').classList.contains('hidden');

/* ================== BANCA DOMANDE ================== */
const BQ=RAWQ.map((r,i)=>({id:'b'+(r[7]==null?i:r[7]),d:r[0],c:r[1],q:r[2],a:[r[3],r[4],r[5],r[6]]}));
Negozio.segnaGratis(BQ);
const BO=BQ.filter(q=>Negozio.gratis.has(q.id)); // sfide online: solo le gratuite, così app e browser pescano dallo stesso elenco
const BW=RAWW.map((r,i)=>({id:'w'+i,d:r[0],c:r[1],w:r[2],clue:r[3]}));
let packs=LS.get('ds_packs',[]); // {id,name,type:'q'|'w',active,created,items}
// nickname scelto nel profilo (la pagina web per unirsi non ha profilo)
const mioNome=()=>typeof Profilo!=='undefined'?Profilo.nick():'';
const tocca=p=>G.P.length===1?'Tocca a te':`Tocca a ${p.name}`;
const miei=()=>Negozio.premium()?packs:[]; // i pacchetti scritti dall'utente contano solo con «Tutto il Sapere»
function packCat(p){return '★ '+p.name;}
// domande giocabili: base gratuita + pacchetti acquistati
let _bq=null,_bqK='';
function playQ(){const k=Negozio.chiave();if(!_bq||k!==_bqK){_bqK=k;_bq=BQ.filter(x=>Negozio.libera(x));}return _bq;}
function allQ(){return playQ().concat(miei().filter(p=>p.active&&p.type==='q').flatMap(p=>p.items.map((it,k)=>({id:p.id+':'+k,d:it.d,c:packCat(p),q:it.q,a:it.a}))));}
function allW(){return BW.concat(miei().filter(p=>p.active&&p.type==='w').flatMap(p=>p.items.map((it,k)=>({id:p.id+':'+k,d:it.d,c:packCat(p),w:it.w,clue:it.clue}))));}
function catsOf(list){return [...new Set(list.map(x=>x.c))];}
function savePacksLocal(){LS.set('ds_packs',packs);}
async function savePack(p){savePacksLocal();}
async function deletePack(p){packs=packs.filter(x=>x.id!==p.id);savePacksLocal();}

/* ---------- suoni ---------- */
let AC=null;
function sfx(kind){
  if((kind==='ok'||kind==='ko')&&typeof Vivo!=='undefined')Vivo.esito(kind);
  if(!LS.get('ds_sound',true))return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    const seq={ok:[[660,.09],[880,.14]],ko:[[220,.18],[160,.25]],buzz:[[520,.12]],tick:[[1000,.03]],win:[[523,.12],[659,.12],[784,.12],[1047,.3]]}[kind]||[];
    let t0=AC.currentTime;
    seq.forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=kind==='ko'?'sawtooth':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.18,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+d);t0+=d*.9;});
  }catch(e){}
}

// storico domande già viste (per non ripeterle)
// Memoria: localStorage (salvata a ogni domanda) + copia in IndexedDB + sincronizzazione online facoltativa (codice)
let seen=new Set(LS.get('ds_seen',[]));
const IDB={p:null,open(){return this.p||(this.p=new Promise((ok,ko)=>{try{const r=indexedDB.open('duello-del-sapere',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);}catch(e){ko(e);}}));},
  async get(k){try{const db=await this.open();return await new Promise(ok=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(undefined);});}catch(e){return undefined;}},
  async set(k,v){try{const db=await this.open();db.transaction('kv','readwrite').objectStore('kv').put(v,k);}catch(e){}}};
let _svT=0;
function saveMem(nosync){if(typeof Profilo!=='undefined')Profilo.nuvola();clearTimeout(_svT);_svT=0;const a=[...seen];LS.set('ds_seen',a);IDB.set('mem',{seen:a,hist:LS.get('ds_hist',[]),rst:LS.get('ds_rst',0),hrst:LS.get('ds_hrst',0),pezzi:Negozio.vinti});}
function markSeen(id){seen.add(id);if(!_svT)_svT=setTimeout(saveMem,300);}
addEventListener('pagehide',()=>{if(_svT)saveMem();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&_svT)saveMem();});
function mergeHist(a,b){const m=new Map();(a||[]).concat(b||[]).forEach(x=>{if(x&&x.t&&!m.has(x.t))m.set(x.t,x);});return [...m.values()].sort((x,y)=>y.t-x.t).slice(0,60);}
// unisce dati arrivati da fuori (IndexedDB o server); restituisce true se qualcosa è cambiato qui
function mergeMem(o){
  let ch=Negozio.unisciVinti(o.pezzi);const lr=LS.get('ds_rst',0),rr=+o.rst||0;
  if(rr>lr){seen=new Set(o.seen||[]);LS.set('ds_rst',rr);ch=true;}
  else if(rr===lr){const n=seen.size;(o.seen||[]).forEach(id=>seen.add(id));if(seen.size!==n)ch=true;}
  const lh=LS.get('ds_hrst',0),rh=+o.hrst||0;let h=LS.get('ds_hist',[]);
  if(rh>lh){h=(o.hist||[]).filter(x=>x.t>rh);LS.set('ds_hrst',rh);ch=true;}
  else if(rh===lh){const m=mergeHist(h,o.hist);if(m.length!==h.length||m.some((x,i)=>x.t!==h[i].t))ch=true;h=m;}
  if(ch){LS.set('ds_hist',h);saveMem(true);}
  return ch;
}
async function restoreMem(){
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}
  const m=await IDB.get('mem');
  if(m&&mergeMem(m))Negozio.ridisegna();
  saveMem(true);
}
function pickFrom(list,filter,used){
  if(G&&G._ri){const r=list.find(x=>x.id===G._ri);G._ri=null;if(r){used.add(r.id);Ripresa.scelta(r.id);return r;}} // partita ripresa: stessa domanda di prima
  let pool=list.filter(x=>filter(x)&&!used.has(x.id));
  if(!pool.length) pool=list.filter(x=>!used.has(x.id));
  if(!pool.length) return null;
  let fresh=pool.filter(x=>!seen.has(x.id));
  if(!fresh.length){pool.forEach(x=>seen.delete(x.id));fresh=pool;}
  const x=fresh[rnd(fresh.length)]; used.add(x.id); markSeen(x.id); if(G)Ripresa.scelta(x.id); return x;
}

/* ================== MODALITÀ ================== */
const MODES={
  quiz:{ic:'quiz',name:'Quiz a punti',tag:'Classico · non a eliminazione',desc:'Domande a turno, 4 risposte, 10/20/30 punti in base alla difficoltà. Se sbagli non sei fuori: gli altri possono prenotarsi e rubare la domanda per metà punti.'},
  scalata:{ic:'scalata',name:'La Scalata',tag:'A eliminazione',desc:'15 gradini sempre più difficili. Al primo errore cadi all\'ultimo gradino sicuro (5 o 10). Puoi fermarti quando vuoi. Vince chi sale più in alto.'},
  parola:{ic:'parola',name:'Completa la parola',tag:'Indizio + lettere',desc:'Ricevi una definizione e le caselle della parola. Scrivi la risposta: puoi scoprire lettere, ma ognuna costa punti. Gli errori tolgono pochi punti.'},
  buzzer:{ic:'buzzer',name:'Testa a testa',tag:'Prenotazione veloce',desc:'Stessa domanda per tutti: chi si prenota per primo risponde. Se sbaglia, gli altri possono prenotarsi. Vince chi arriva prima al traguardo.'},
  vf:{ic:'vf',name:'Vero o falso lampo',tag:'A tempo',desc:'Una risposta proposta: è giusta o no? +1 se indovini, −1 se sbagli, contro il tempo. Chi ha il telefono gioca in contemporanea con gli altri.'},
};

const SOLO=['quiz','scalata','parola','vf']; // modalità che hanno senso anche da soli
const TINTE={quiz:['#a797ff','#2a2063'],scalata:['#f5a623','#46300a'],parola:['#22b8cf','#0b3a47'],buzzer:['#ff5d83','#4b172e'],vf:['#22c55e','#103d29']};

/* ================== NAVIGAZIONE ================== */
let view='home', G=null;
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('logo').onclick=()=>{if(!document.body.classList.contains('ingame'))go('home');};
$('exitBtn').onclick=()=>{
  if($('exitBtn').dataset.sure){delete $('exitBtn').dataset.sure;if(view==='game'&&ROOM){tStop();if(G)clearTimeout(G.autoT);closeOv();Ripresa.togli();renderRoom(ROOM.mode);return;}go('home');return;}
  $('exitBtn').dataset.sure=1;$('exitBtn').textContent='Confermi? Tocca di nuovo';
  setTimeout(()=>{delete $('exitBtn').dataset.sure;$('exitBtn').textContent='Esci dalla partita';},3000);
};
function setInGame(on){Schermo.acceso(on);document.body.classList.toggle('ingame',on);$('exitBtn').classList.toggle('hidden',!on);}
// colori della modalità per tutta la partita
function tinta(k){const co=document.querySelector('.cor');if(co)co.remove();const s=document.body.style,t=TINTE[k];if(t){s.setProperty('--m',t[0]);s.setProperty('--mb',t[1]);}else{s.removeProperty('--m');s.removeProperty('--mb');}}
function go(v,arg){Schermo.tv(false);if(typeof Ripresa!=='undefined')Ripresa.togli();document.body.classList.remove('primo');Banner.togli();if(typeof Online!=='undefined'){Online.chiudi();if(v!=='online')Online.lascia();if(v!=='nick')Online.daNick=false;}if(CONFIG.soloUnisciti)v='join';if(v==='bank'&&!Negozio.premium())v='shop';cleanupOnline();setInGame(false);view=v;tinta(v==='setup'?arg&&arg.m||arg:v==='online'?arg:'');stopTimer();closeOv();window.onkeydown=null;
  const tab=v==='setup'?'home':v==='bank'||v==='shop'||v==='nick'||v==='dev'||v==='info'?'settings':v==='join'?'home':v==='partita'?'history':v;
  document.querySelectorAll('#tabbar button').forEach(b=>b.classList.toggle('on',b.dataset.go===tab));
  if(v==='home')renderHome(); else if(v==='setup')renderSetup(arg); else if(v==='bank')renderBank(arg); else if(v==='history')renderHistory(); else if(v==='join')renderJoin(arg); else if(v==='settings')renderSettings(); else if(v==='tv')renderTV(arg); else if(v==='shop')renderNegozio(); else if(v==='online')renderOnline(arg); else if(v==='nick')renderNick(); else if(v==='info')renderInfo(); else if(v==='partita')renderPartita(arg); else if(v==='dev')renderDev();
  window.scrollTo(0,0);
}

/* ================== HOME: una modalità per scheda, si scorre a destra e a sinistra ================== */
function renderHome(){
  if(!CONFIG.soloUnisciti&&!mioNome())return renderBenvenuto();
  if(typeof Alfa!=='undefined'&&Alfa.daVedere())return renderInfo();
  const K=Object.keys(MODES);let cur=Math.max(0,K.indexOf(LS.get('ds_mode','quiz')));
  app().innerHTML=`${typeof Aggiorna!=='undefined'?Aggiorna.fascia():''}${Schermo.consiglio()}
  <div class="caro" id="caro" tabindex="0" aria-label="Modalità di gioco">${K.map(k=>{const m=MODES[k],s=SOLO.includes(k);return `<article class="mcard" data-m="${k}" style="--m:${TINTE[k][0]};--mb:${TINTE[k][1]}">
    <div class="art">${arte(k)}<small class="taptap">Tocca due volte la figura</small></div><h2>${m.name}</h2><span class="tag">${m.tag}</span><p>${m.desc}</p>
    <div class="mbtn">${s?`<button class="btn big" data-a="solo">${I('solo')} Da solo</button><button class="btn big" data-a="gruppo">${I('gruppo')} In gruppo</button><button class="btn big" data-a="online">${I('mondo')} Online</button><button class="btn" data-a="unisciti">${I('entra')} Unisciti</button>`:`<button class="btn big" data-a="online">${I('mondo')} Online</button><button class="btn big" data-a="gruppo">${I('gruppo')} In gruppo</button><button class="btn largo" data-a="unisciti">${I('entra')} Unisciti</button>`}<button class="tvb" data-a="tv">${I('tv',24)}<span><b>Sulla TV con i telefoni</b></span>${I('avanti')}</button></div></article>`;}).join('')}</div>
  <div class="caronav"><button class="btn sm" id="cp" aria-label="Modalità precedente">${I('indietro')}</button><div class="dots">${K.map((k,i)=>`<button data-d="${i}" aria-label="${MODES[k].name}"></button>`).join('')}</div><button class="btn sm" id="cn" aria-label="Modalità successiva">${I('avanti')}</button></div>
  <p class="stat" style="text-align:center">${fmtN(allQ().length)} domande e ${fmtN(allW().length)} parole aperte</p>`;
  const C=$('caro'),cards=[...C.children];
  const pos=i=>cards[i].offsetLeft-(C.clientWidth-cards[i].offsetWidth)/2;
  const segna=i=>{cur=i;LS.set('ds_mode',K[i]);app().querySelectorAll('.dots button').forEach((b,k)=>b.classList.toggle('on',k===i));cards.forEach((c,k)=>c.classList.toggle('on',k===i));if(typeof Vivo!=='undefined')Vivo.guarda(180);$('cp').disabled=i===0;$('cn').disabled=i===K.length-1;};
  const vai=i=>{i=Math.max(0,Math.min(K.length-1,i));C.scrollTo({left:pos(i),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});};
  C.scrollLeft=pos(cur);segna(cur);
  C.onscroll=()=>{if(!C.isConnected)return;let b=0,d=1e9;cards.forEach((c,i)=>{const x=Math.abs(pos(i)-C.scrollLeft);if(x<d){d=x;b=i;}});if(b!==cur)segna(b);};
  C.onkeydown=e=>{if(e.target!==C)return;if(e.key==='ArrowRight'){e.preventDefault();vai(cur+1);}if(e.key==='ArrowLeft'){e.preventDefault();vai(cur-1);}};
  $('cp').onclick=()=>vai(cur-1);$('cn').onclick=()=>vai(cur+1);
  app().querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>vai(+b.dataset.d));
  cards.forEach((c,i)=>c.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{segna(i);const a=b.dataset.a;if(a==='unisciti')go('join');else if(a==='online')go('online',c.dataset.m);else if(a==='tv')Schermo.grande()?go('setup',{m:c.dataset.m,tv:true}):go('tv',c.dataset.m);else go('setup',{m:c.dataset.m,solo:a==='solo'});}));
}

/* ================== TRASPORTO MESSAGGI (MQTT su WebSocket, più server pubblici) ================== */
const BROKERS=CONFIG.server;
const TOPIC_BASE='duellosapere/v4/';
const _te=new TextEncoder(),_td=new TextDecoder();
function _mqStr(s){const b=_te.encode(s);return [b.length>>8,b.length&255,...b];}
function _mqLen(n){const o=[];do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d);}while(n>0);return o;}
function _mqPkt(type,body){return new Uint8Array([type,..._mqLen(body.length),...body]);}
class MqConn{
  constructor(srv,onMsg,onState){this.url=srv.url;this.user=srv.utente||'';this.pass=srv.password||'';this.onMsg=onMsg;this.onState=onState||(()=>{});this.subs=new Set();this.ok=false;this.closed=false;this.buf=new Uint8Array(0);this.pid=1;this.open();}
  open(){
    if(this.closed)return;
    let ws;try{ws=new WebSocket(this.url,['mqtt']);}catch(e){this.fail();return;}
    this.ws=ws;ws.binaryType='arraybuffer';
    this.to=setTimeout(()=>{if(!this.ok){try{ws.close();}catch(e){}}},7000);
    ws.onopen=()=>{const id='ds'+Math.random().toString(36).slice(2,12);
      const body=[..._mqStr('MQTT'),4,2|(this.user?0xC0:0),0,60,..._mqStr(id),...(this.user?[..._mqStr(this.user),..._mqStr(this.pass)]:[])];ws.send(_mqPkt(0x10,body));};
    ws.onmessage=e=>this.data(new Uint8Array(e.data));
    ws.onclose=()=>{clearTimeout(this.to);clearInterval(this.ping);const was=this.ok;this.ok=false;this.onState(false,was);if(!this.closed)setTimeout(()=>this.open(),was?1000:4000);};
    ws.onerror=()=>{};
  }
  fail(){this.onState(false,false);if(!this.closed)setTimeout(()=>this.open(),4000);}
  data(chunk){
    const b=new Uint8Array(this.buf.length+chunk.length);b.set(this.buf);b.set(chunk,this.buf.length);this.buf=b;
    while(this.buf.length>=2){
      let mul=1,len=0,i=1,byte;
      do{if(i>=this.buf.length)return;byte=this.buf[i++];len+=(byte&127)*mul;mul*=128;}while(byte&128);
      if(this.buf.length<i+len)return;
      const type=this.buf[0]>>4,p=this.buf.slice(i,i+len);this.buf=this.buf.slice(i+len);
      if(type===2){clearTimeout(this.to);if(p[1]===0){this.ok=true;this.subs.forEach(t=>this.sendSub(t));
        this.ping=setInterval(()=>{try{this.ws.send(new Uint8Array([0xC0,0]));}catch(e){}},25000);this.onState(true);}}
      else if(type===3){const tl=(p[0]<<8)|p[1];const topic=_td.decode(p.slice(2,2+tl));
        let off=2+tl;const payload=_td.decode(p.slice(off));let obj=null;try{obj=JSON.parse(payload);}catch(e){}if(obj)this.onMsg(topic,obj,this);}
    }
  }
  sendSub(t){if(!this.ok)return;const id=this.pid++&65535||1;try{this.ws.send(_mqPkt(0x82,[id>>8,id&255,..._mqStr(t),0]));}catch(e){}}
  subscribe(t){this.subs.add(t);this.sendSub(t);}
  publish(t,obj,retain){if(!this.ok)return false;try{this.ws.send(_mqPkt(retain?0x31:0x30,[..._mqStr(t),..._te.encode(JSON.stringify(obj))]));return true;}catch(e){return false;}}
  close(){this.closed=true;clearTimeout(this.to);clearInterval(this.ping);try{this.ws&&this.ws.close();}catch(e){}}
}
/* Bus: si collega a tutti i server; pubblica su tutti quelli attivi; scarta i doppioni */
class Bus{
  constructor(onMsg,onState){
    this.onMsg=onMsg;this.onState=onState||(()=>{});this.seen=new Map();
    this.conns=BROKERS.map(u=>new MqConn(u,(t,o)=>this.recv(t,o),()=>this.onState(this.ready())));
  }
  ready(){return this.conns.some(c=>c.ok);}
  recv(t,o){if(o._m){if(this.seen.has(o._m))return;this.seen.set(o._m,Date.now());if(this.seen.size>400){const cut=Date.now()-60000;for(const[k,v]of this.seen)if(v<cut)this.seen.delete(k);}}this.onMsg(t,o);}
  subscribe(t){this.conns.forEach(c=>c.subscribe(t));}
  publish(t,obj,retain){obj._m=Math.random().toString(36).slice(2,11);let any=false;this.conns.forEach(c=>{if(c.publish(t,obj,retain))any=true;});return any;}
  close(){this.conns.forEach(c=>c.close());}
}

/* ================== GIOCATORI E SALA ================== */
const MAXP=10;
const COLORS=['#38bdf8','#f472b6','#a3e635','#fbbf24','#c084fc','#fb7185','#34d399','#f97316','#60a5fa','#e879f9'];
const minP=()=>ROOM&&ROOM.solo?1:2;
let ROOM=null; // {mode, players:[], net:{...}|null}
function newPlayer(name,remote){return{name:String(name).slice(0,16),remote:!!remote,pid:'',seen:0,online:!remote,color:'#888'};}
function recolor(){ROOM.players.forEach((p,i)=>p.color=COLORS[i%COLORS.length]);}
function resetStats(p){Object.assign(p,{score:0,ok:0,ko:0,vflog:[],life:{f:true,a:true,s:true},level:0,out:false,status:'',done:0,vfDone:false});}
function ensureRoom(mode,solo,tv){
  if(!ROOM&&tv)ROOM={mode,players:[],net:null,tv:true};
  if(!ROOM&&solo){ROOM={mode,players:[newPlayer(mioNome()||'Tu',false)],net:null,solo:true};recolor();}
  if(!ROOM){ROOM={mode,players:[],net:null};LS.get('ds_locals',LS.get('ds_names',[mioNome()||'Giocatore 1','Giocatore 2'])).slice(0,MAXP).forEach(n=>ROOM.players.push(newPlayer(n,false)));recolor();}
  ROOM.mode=mode;
}
function saveLocals(){if(ROOM.solo)return;LS.set('ds_locals',ROOM.players.filter(p=>!p.remote).map(p=>p.name));}
const dot=p=>`<i style="width:10px;height:10px;border-radius:50%;background:${p.color};display:inline-block;flex:none"></i>`;

/* ---------- timer ---------- */
const T={end:0,id:null,cb:null};
function tStop(){if(T.id)clearInterval(T.id);T.id=null;T.end=0;T.cb=null;}
const stopTimer=tStop;
function tLeft(){return T.end?Math.max(0,Math.ceil((T.end-Date.now())/1000)):0;}
function tTick(){const el=$('tmr');const l=tLeft();document.querySelectorAll('.rdc').forEach(e=>e.textContent=l);if(el){el.textContent=T.end?l+' s':'';el.classList.toggle('low',T.end&&l<=5);}
  if(T.end&&Date.now()>=T.end){const cb=T.cb;tStop();if(cb)cb();}}
function tStart(sec,cb){tStop();if(!sec){tTick();return;}T.end=Date.now()+sec*1000;T.cb=cb;T.id=setInterval(tTick,250);tTick();}

/* ================== SALA (impostazioni + giocatori + telefoni) ================== */
function renderSetup(a){renderRoom(a&&a.m||ROOM&&ROOM.mode||'quiz',a&&a.solo,a&&a.tv);if(ROOM.tv&&!ROOM.net)netOpen();}
function renderRoom(mode,solo,tv){tinta(mode);
  Banner.togli();ensureRoom(mode,solo,tv);Schermo.tv(ROOM.tv);LS.set('ds_mode',mode); view='setup'; setInGame(false); G=null; window.onkeydown=null;
  const m=MODES[mode], isWord=mode==='parola', cats=catsOf(isWord?allW():allQ());
  const S=Object.assign({n:mode==='parola'?8:10,diff:mode==='quiz'||mode==='parola'?'prog':'mix',time:mode==='parola'?60:mode==='vf'?60:30,steal:true,target:7,read:'auto',cats:[]},LS.get('ds_setup_'+mode,{}));
  S.cats=S.cats.filter(c=>cats.includes(c));
  ROOM.S=S;
  const seg=(key,opts)=>`<div class="seg" data-k="${key}">${opts.map(([v,l])=>`<button data-v="${v}" class="${String(S[key])===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
  const O={
    quiz:`<div class="f"><label>Domande per giocatore</label>${seg('n',[[3,'3'],[5,'5'],[10,'10'],[15,'15']])}</div>
      <div class="f"><label>Difficoltà</label>${seg('diff',[['prog','Crescente'],['mix','Mista'],[1,'Facile'],[2,'Media'],[3,'Difficile']])}</div>
      <div class="f"><label>Tempo per risposta</label>${seg('time',[[0,'Nessuno'],[20,'20 s'],[30,'30 s'],[45,'45 s']])}</div>
      ${ROOM.solo?'':`<div class="f"><label>Se uno sbaglia, gli altri possono rubare la domanda</label>${seg('steal',[[true,'Sì'],[false,'No']])}</div>`}`,
    scalata:`<div class="f"><label>Tempo per risposta</label>${seg('time',[[0,'Nessuno'],[30,'30 s'],[45,'45 s'],[60,'60 s']])}</div>`,
    parola:`<div class="f"><label>Parole per giocatore</label>${seg('n',[[3,'3'],[5,'5'],[8,'8'],[10,'10']])}</div>
      <div class="f"><label>Difficoltà</label>${seg('diff',[['prog','Crescente'],['mix','Mista'],[1,'Facile'],[2,'Media'],[3,'Difficile']])}</div>
      <div class="f"><label>Tempo per parola</label>${seg('time',[[0,'Nessuno'],[45,'45 s'],[60,'60 s'],[90,'90 s']])}</div>`,
    buzzer:`<div class="f"><label>Si vince a</label>${seg('target',[[5,'5 punti'],[7,'7 punti'],[10,'10 punti'],[15,'15 punti']])}</div>
      <div class="f"><label>Difficoltà</label>${seg('diff',[['mix','Mista'],[1,'Facile'],[2,'Media'],[3,'Difficile']])}</div>
      <div class="f"><label>Tempo per leggere prima di potersi prenotare</label>${seg('read',[['auto','In base alla domanda'],[3,'3 s'],[5,'5 s'],[8,'8 s'],[0,'Nessuno']])}</div>`,
    vf:`<div class="f"><label>Durata del turno</label>${seg('time',[[45,'45 s'],[60,'60 s'],[90,'90 s']])}</div>
      <div class="f"><label>Difficoltà</label>${seg('diff',[['mix','Mista'],[1,'Facile'],[2,'Media'],[3,'Difficile']])}</div>`,
  }[mode];
  app().innerHTML=`
  <button class="back" id="bk">${I('indietro')} Modalità</button>
  <div class="tabs roombar" style="margin-bottom:12px">${Object.entries(MODES).filter(([k])=>!ROOM.solo||SOLO.includes(k)).map(([k,x])=>`<button data-mode="${k}" class="${k===mode?'on':''}">${I(x.ic)} ${x.name}</button>`).join('')}</div>
  <div class="grid roomgrid ${ROOM.tv?'tvroom':''}">
    ${ROOM.tv?'<div class="panel" id="roomPlayers"></div><details class="panel"><summary>Impostazioni di '+esc(m.name)+'</summary>':`<div class="panel">
      <h2>${I(m.ic,28)} ${m.name}</h2><p class="muted" style="margin-top:0">${m.desc}</p>`}
      ${O}
      <div class="f"><label>Categorie <span class="muted">(nessuna = tutte)</span></label>
        <div class="chips" id="cats">${cats.map(c=>`<button class="chip ${S.cats.includes(c)?'on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
    ${ROOM.tv?'</details>':`</div>
    <div class="panel ${ROOM.solo?'hidden':''}" id="roomPlayers"></div>`}
  </div>
  <div class="actions"><button class="btn pri big" id="go">Inizia la partita</button>${ROOM.tv&&document.fullscreenEnabled&&!window.Nativo?'<button class="btn big" data-pieno>Schermo intero</button>':''}</div>`;
  app().querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>renderRoom(b.dataset.mode));
  app().querySelectorAll('.seg').forEach(sg=>sg.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    sg.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
    let v=b.dataset.v; v=v==='true'?true:v==='false'?false:isNaN(+v)?v:+v; S[sg.dataset.k]=v; LS.set('ds_setup_'+mode,S);
  }));
  app().querySelectorAll('#cats .chip').forEach(b=>b.onclick=()=>{b.classList.toggle('on');const c=b.dataset.c;S.cats=S.cats.includes(c)?S.cats.filter(x=>x!==c):S.cats.concat(c);LS.set('ds_setup_'+mode,S);});
  $('bk').onclick=()=>go('home');
  $('go').onclick=()=>{const n=ROOM.players.length;if(n<minP())return;LS.set('ds_setup_'+mode,S);saveLocals();startGame(mode,S);};
  {const b=app().querySelector('.roombar'),o=b&&b.querySelector('.on');if(o)b.scrollLeft=o.offsetLeft-b.offsetLeft-16;}
  renderRoomPlayers(); netPublish();
}
function renderRoomPlayers(){
  const el=$('roomPlayers'); if(!el||!ROOM)return;
  const P=ROOM.players, N=ROOM.net, url=N&&N.code?joinURL(N.code):'';
  const min=minP();
  if(ROOM.tv)el.innerHTML=salaTV(P,N,url,min);else el.innerHTML=`<h2>${I('gruppo',28)} Giocatori <span class="muted" style="font-size:16px">${P.length}/${MAXP}</span></h2>
    <div class="packs" style="margin:10px 0">${P.map((p,i)=>`<div class="pack">${dot(p)}<div class="grow"><b>${esc(p.name)}</b><small>${p.remote?(p.online?'col suo telefono':'telefono disconnesso'):'su questo dispositivo'}</small></div><button class="btn sm danger" data-rm="${i}">Togli</button></div>`).join('')||'<p class="muted">Nessun giocatore.</p>'}</div>
    ${P.length<MAXP?`<div class="guess" style="justify-content:flex-start"><input id="addn" maxlength="16" placeholder="Nome di chi gioca da qui" style="text-transform:none;letter-spacing:0;font-size:16px;flex:1;min-width:160px"><button class="btn" id="addb">Aggiungi</button></div>`:''}
    <div style="border-top:1px solid var(--line);margin-top:16px;padding-top:14px">
    ${!N?`<p class="muted" style="margin-top:0">Chi ha un telefono, iPhone o Android, può giocare dal proprio: inquadra un QR e risponde da lì, senza installare nulla.</p><button class="btn" id="netOpen">${I('collega')} Collega i telefoni</button>`
      :N.state==='ok'?`<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">${url?`<div class="qr">${qrSVG(url,132)}</div>`:''}<div><div class="muted" style="font-size:13px">${url?'Inquadra il QR oppure apri':'Apri'} il gioco sul telefono, scegli una modalità, poi <b>Unisciti</b> e scrivi il codice</div><div style="font-size:42px;font-weight:900;letter-spacing:9px;color:var(--acc2)">${N.code}</div></div></div>`
      :N.state==='err'?`<p class="msg ko" style="text-align:left">${esc(N.err)}</p><button class="btn" id="netRetry">Riprova</button>`
      :'<p class="muted">Apertura del collegamento…</p>'}
    </div>
    <p class="muted" style="font-size:13px;margin-bottom:0">${P.length<min?`Servono almeno ${min} giocatori.`:'Fino a 10 giocatori, misti tra questo dispositivo e telefoni.'}</p>
    <button class="linkbtn" id="unisc">${I('entra')} Hai già un codice? Unisciti</button>`;
  if($('unisc'))$('unisc').onclick=()=>go('join');
  el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const p=P[+b.dataset.rm];if(p.remote)netSend(p,{t:'reject',why:'Sei stato tolto dalla sala.'});P.splice(+b.dataset.rm,1);recolor();saveLocals();renderRoomPlayers();netPublish();});
  const add=()=>{const v=$('addn').value.trim();if(!v||P.length>=MAXP)return;P.push(newPlayer(v,false));recolor();saveLocals();renderRoomPlayers();netPublish();setTimeout(()=>$('addn')&&$('addn').focus(),0);};
  if($('addb')){$('addb').onclick=add;$('addn').onkeydown=e=>{if(e.key==='Enter')add();};}
  if($('netOpen'))$('netOpen').onclick=netOpen;
  if($('netRetry'))$('netRetry').onclick=()=>{netClose();netOpen();};
  const g=$('go'); if(g)g.disabled=P.length<min;
}

/* ================== COLLEGAMENTO TELEFONI (tavolo) ================== */
const genCode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let s='';for(let i=0;i<4;i++)s+=A[rnd(A.length)];return s;};
const joinURL=code=>CONFIG.paginaUnisciti?CONFIG.paginaUnisciti+'?join='+code:'';
function qrSVG(text,size){
  try{const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),c=size/n;let r='';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))r+=`<rect x="${(x*c).toFixed(2)}" y="${(y*c).toFixed(2)}" width="${(c+.3).toFixed(2)}" height="${(c+.3).toFixed(2)}"/>`;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="#000">${r}</svg>`;}catch(e){return '';}
}
function netOpen(codice){
  const N=ROOM.net={state:'connecting',code:typeof codice==='string'?codice:genCode()};
  N.base=TOPIC_BASE+N.code;
  renderRoomPlayers();
  N.bus=new Bus((t,o)=>{if(ROOM&&ROOM.net===N&&t===N.base+'/up')netMsg(o);},ok=>{
    if(!ROOM||ROOM.net!==N)return;
    if(ok&&N.state!=='ok'){N.state='ok';clearTimeout(N.failT);renderRoomPlayers();netPublish();}
  });
  N.bus.subscribe(N.base+'/up');
  N.failT=setTimeout(()=>{if(ROOM&&ROOM.net===N&&!N.bus.ready()){N.state='err';N.err='Impossibile raggiungere i server di collegamento: controlla la connessione a internet.';renderRoomPlayers();}},10000);
  N.tick=setInterval(()=>{if(!ROOM||ROOM.net!==N)return;let ch=false;const now=Date.now();
    ROOM.players.forEach(p=>{if(p.remote&&p.online&&now-(p.seen||0)>13000){p.online=false;ch=true;}});
    if(ch)refreshAny();else netPublish();},3000);
}
function netClose(){if(ROOM&&ROOM.net){const N=ROOM.net;clearTimeout(N.failT);clearInterval(N.tick);try{N.bus&&N.bus.close();}catch(e){}ROOM.net=null;}}
function netSend(p,obj){const N=ROOM&&ROOM.net;if(!N||!N.bus||!p.pid)return;N.bus.publish(N.base+'/p/'+p.pid,obj);}
function cleanupOnline(){netClose();ROOM=null;padStop();}
function refreshAny(){if(view==='setup')renderRoomPlayers();else if(view==='game'&&G)G.render();netPublish();}
function netMsg(d){
  if(!d||typeof d!=='object'||!d.pid)return;
  const P=ROOM.players, pid=String(d.pid);
  let p=P.find(p=>p.remote&&p.pid===pid);
  if(d.t==='hello'||(d.t==='ping'&&!p)){
    const name=String(d.name||'Giocatore').slice(0,16);
    if(!p)p=P.find(p=>p.remote&&!p.online&&p.name===name);
    if(!p){
      if(view!=='setup'){netSend({pid},{t:'reject',why:'La partita è già iniziata: aspetta la prossima.'});return;}
      if(P.length>=MAXP){netSend({pid},{t:'reject',why:'La sala è piena (10 giocatori).'});return;}
      p=newPlayer(name,true);P.push(p);recolor();sfx('tick');
    }
    const wasOn=p.online;p.pid=pid;p.gu=!!d.g; // le versioni prima della 1.7 non hanno i pulsanti per guidare
    p.online=true;p.seen=Date.now();if(view==='setup')p.name=name;
    if(!wasOn||d.t==='hello')refreshAny(); return;
  }
  if(!p)return;
  p.seen=Date.now();
  if(!p.online){p.online=true;refreshAny();}
  if(d.t==='ping')return;
  const i=P.indexOf(p);if(d.t==='cmd'){comandoTV(i,d);return;} if(view!=='game'||!G)return;
  // il telefono ripete il comando finché non vede la conferma: ognuno vale una volta sola
  if(d.id){const L=p.fatti=p.fatti||[];if(L.includes(d.id)){netSend(p,{t:'st',st:stateFor(i)});return;}if(d.bw!==G.bw){Diario.nota('comando vecchio',{g:i,t:d.t,bw:d.bw,ora:G.bw});netSend(p,{t:'st',st:stateFor(i)});return;}L.push(d.id);if(L.length>30)L.shift();p.ack=d.id;}
  if(d.bw!==G.bw)return;
  Diario.nota('ricevo',{g:i,t:d.t,bw:d.bw,f:G.phase});
  G.input(i,d);if(d.id&&G&&view==='game')netSend(p,{t:'st',st:stateFor(i)});
}
// partita sulla TV: il primo telefono collegato sceglie il gioco e fa partire la partita, così non serve il telecomando
const guida=()=>ROOM&&ROOM.tv?ROOM.players.findIndex(p=>p.remote&&p.online&&p.gu):-1;
function comandoTV(i,d){
  const p=ROOM.players[i];p.ack=d.id||'';const L=p.fatti=p.fatti||[];
  if(i===guida()&&!(d.id&&L.includes(d.id))){
    if(d.id){L.push(d.id);if(L.length>30)L.shift();}
    if(view==='setup'){
      if(d.c==='gioco'&&MODES[d.m]&&d.m!==ROOM.mode)renderRoom(d.m);
      else if(d.c==='via'&&ROOM.players.length>=minP()){$('go').click();return;}
    }else if(view==='game'&&G&&G.phase==='end'){
      if(d.c==='via'){startGame(G.mode,G.S);return;}
      if(d.c==='sala'){renderRoom(G.mode);netPublish();return;}
    }
  }
  netPublish();
}
let _nst=0;const nst=()=>_nst=Math.max(_nst+1,Date.now()); // numero d'ordine: gli stati in ritardo si scartano
function stateFor(i){
  const base={n:nst(),ack:ROOM.players[i].ack||'',me:i,mode:ROOM.mode,title:MODES[ROOM.mode].name,players:ROOM.players.map(p=>({name:p.name,color:p.color,score:p.score||0,out:!!p.out,sub:G&&G.sub?G.sub(p):''}))};
  if(ROOM.tv)base.guida=guida()===i?{via:ROOM.players.length>=minP()}:{nome:(ROOM.players[guida()]||{}).name||''};
  if(view!=='game'||!G)return Object.assign(base,{phase:'lobby',bw:-1,ui:{kind:'wait',text:'Sei dentro! Aspetta che la partita inizi.'}});
  return Object.assign(base,{phase:G.phase,bw:G.bw,active:G.active!=null?G.active:-1,q:G.qText||'',cat:G.cat||'',msg:G.msg||'',msgc:G.msgc||'',tl:tLeft(),ui:G.ui(i)});
}
function netPublish(){
  if(!ROOM||!ROOM.net)return;
  if(!ROOM.net.bus||!ROOM.net.bus.ready())return;
  ROOM.players.forEach((p,i)=>{if(p.remote)netSend(p,{t:'st',st:stateFor(i)});});
}

/* ================== MOTORE DI GIOCO ================== */
function startGame(mode,S){Diario.partita=ROOM.net?ROOM.net.code:'';Diario.nota('partita',{m:mode,g:ROOM.players.length,tel:ROOM.players.filter(p=>p.remote).length,tempo:S.time});Banner.togli();tinta(mode);
  setInGame(true); view='game';
  ROOM.players.forEach(resetStats);
  G={mode,S,P:ROOM.players,used:new Set(),hist:[],bw:0,phase:'',active:null,msg:'',msgc:'',catF:x=>!S.cats.length||S.cats.includes(x.c)};
  Object.assign(G,MODEDEF[mode]());Ripresa.aggancia();
  G.start();
}
const remotes=()=>G.P.some(p=>p.remote);
function bump(){G.bw++;}
function upd(){if(!G||view!=='game')return;if(G.phase==='done'&&Ripresa.d&&Ripresa.d.poi!=='next')Ripresa.foto('next');G.render();netPublish();}
function setMsg(t,c){G.msg=t;G.msgc=c||'';if(c==='ok'||c==='ko')sfx(c);}
function diffForStep(k,n,diff){if(diff==='prog')return k<Math.ceil(n/3)?1:k<Math.ceil(2*n/3)?2:3; if(diff==='mix')return 1+rnd(3); return +diff;}
function pickQ(d){
  const q=pickFrom(allQ(),x=>G.catF(x)&&(!d||x.d===d),G.used);
  const order=shuffle([0,1,2,3]);
  return (window.__cur={q,opts:order.map(k=>q.a[k]),correct:order.indexOf(0)});
}
function nextAlive(from){const n=G.P.length;for(let k=1;k<=n;k++){const j=(from+k)%n;if(!G.P[j].out)return j;}return -1;}
function autoNext(fn,sec){clearTimeout(G.autoT);if(remotes()){G.autoAt=Date.now()+sec*1000;G.autoT=setTimeout(()=>{if(G&&G.phase==='done')fn();},sec*1000);}}

/* ---------- scoreboard ---------- */
function boardHTML(){
  return `<div class="board">${G.P.map((p,i)=>`<div class="pl ${G.active===i||(Array.isArray(G.active)&&G.active.includes(i))?'on':''} ${p.out?'outp':''}" style="--c:${p.color}"><div class="n">${dot(p)}<span>${esc(p.name)}</span>${p.remote?(p.online?I('telefono'):'<span title="disconnesso" class="ko">'+I('avviso')+'</span>'):''}</div><div class="pts">${fmtN(p.score)}</div><div class="sub">${esc(G.sub?G.sub(p):'')}</div></div>`).join('')}</div>`;
}
function barHTML(t){return `<div class="bar"><span>${t}</span><span class="timer" id="tmr"></span></div>`;}
function msgHTML(){return `<div class="msg ${G.msgc}" id="msg">${esc(G.msg)}</div>`;}
const pname=i=>`<b style="color:${G.P[i].color}">${esc(G.P[i].name)}</b>`;
function paint(html,after){
  const gs=$('gs'),val=gs?gs.value:null,foc=gs&&document.activeElement===gs;
  app().innerHTML=html; if(after)after();
  const g2=$('gs'); if(g2&&val!=null){g2.value=val;} if(g2&&(foc||G.focusGs)){g2.focus();G.focusGs=false;}
  tTick();
}

/* ---------- domande a scelta multipla ---------- */
function hLog(x){x.n=G.hist.length+1;G.hist.push(x);return x;}
function mcNew(d){const c=pickQ(d);G.qText=c.q.q;G.cat=c.q.c+' · '+DLAB[c.q.d];
  const E=hLog({type:'mc',mode:G.mode,q:c.q.q,opts:c.opts,correct:c.correct,cat:c.q.c,d:c.q.d,att:[],lifes:[],gone:[],turn:-1});
  return {cur:c,sel:-1,gone:[],wrong:[],aud:null,reveal:false,E};}
function att(mc,i,k,role,gain,res){mc.E.att.push({p:i,k,role,ok:k===mc.cur.correct,gain:gain||0,res:res||''});}
function mcHTML(mc,clickable){
  const c=mc.cur;
  return `<div class="qbox">${esc(c.q.q)}</div>
  <div class="answers" id="answers">${c.opts.map((t,k)=>{
    const cls=[mc.gone.includes(k)?'gone':'',mc.wrong.includes(k)?'ko':'',mc.reveal&&k===c.correct?'ok':'',!mc.reveal&&clickable&&mc.sel===k?'sel':''].join(' ');
    const dis=!clickable||mc.reveal||mc.gone.includes(k)||mc.wrong.includes(k);
    return `<button class="ans ${cls}" data-i="${k}" ${dis?'disabled':''}><span class="L">${LET[k]}</span><span>${esc(t)}</span></button>`;}).join('')}</div>
  ${mc.aud?audHTML(mc):''}`;
}
function audHTML(mc){return `<div class="aud">${[0,1,2,3].map(k=>`<div>${mc.gone.includes(k)?'':(mc.aud[k]||0)+'%'}<span class="f" style="height:${(mc.gone.includes(k)?0:(mc.aud[k]||0))*.8}%"></span><b>${LET[k]}</b></div>`).join('')}</div>`;}
function mcUI(mc,can,extra){return Object.assign({kind:'mc',opts:mc.cur.opts,gone:mc.gone,wrong:mc.wrong,correct:mc.reveal?mc.cur.correct:-1,can:!!can&&!mc.reveal,aud:mc.aud},extra||{});}
function wireMC(mc,i,onConfirm){ // i = giocatore locale che risponde
  document.querySelectorAll('#answers .ans').forEach(b=>b.onclick=()=>{const k=+b.dataset.i;if(mc.reveal)return;if(mc.sel===k){onConfirm(k);return;}mc.sel=k;G.render();});
  const ok=$('okb'); if(ok)ok.onclick=()=>{if(mc.sel>=0)onConfirm(mc.sel);};
}
function applyLife(p,mc,k,onSwap){
  if(!p.life[k]||mc.reveal)return false;
  p.life[k]=false;mc.E.lifes.push({p:G.P.indexOf(p),k});
  if(k==='f'){shuffle([0,1,2,3].filter(x=>x!==mc.cur.correct&&!mc.wrong.includes(x))).slice(0,2).forEach(x=>{mc.gone.push(x);mc.E.gone.push(x);});if(mc.gone.includes(mc.sel))mc.sel=-1;}
  if(k==='a'){const live=[0,1,2,3].filter(x=>!mc.gone.includes(x)),d=mc.cur.q.d,c=mc.cur.correct;const base=d===1?[55,85]:d===2?[38,68]:[24,52];let tg=c;
    if(d===3&&rnd(100)<15&&live.length>1){const w=live.filter(x=>x!==c);tg=w[rnd(w.length)];}
    const v={};v[tg]=base[0]+rnd(base[1]-base[0]);let rest=100-v[tg];const o=live.filter(x=>x!==tg);o.forEach((x,j)=>{const y=j===o.length-1?rest:rnd(rest+1);v[x]=y;rest-=y;});mc.aud=v;mc.E.aud=v;}
  if(k==='s'){mc.E.swapped=true;onSwap();return true;}
  Ripresa.scelta(mc.cur.q.id);
  upd(); return true;
}
function lifeBar(p,mc,active){
  return `<div class="tools">${[['f',I('forbici')+' 50:50'],['a',I('pubblico')+' Pubblico'],['s',I('cambia')+' Cambia domanda']].map(([k,l])=>`<button class="btn sm" data-life="${k}" ${p.life[k]&&active&&!mc.reveal?'':'disabled'}>${l}</button>`).join('')}</div>`;
}

/* ---------- prenotazione (più giocatori) ---------- */
function buzzOpen(eligible,win){if(G.bz&&G.bz.T)clearTimeout(G.bz.T);G.bz={el:new Set(eligible),list:[],t0:performance.now(),win,T:null};}
function buzzHit(i,rt){
  const B=G.bz; if(!B||!B.el.has(i)||B.list.some(x=>x.i===i))return;
  B.list.push({i,rt:Math.max(0,+rt||0)});
  if(B.list.length===1)B.T=setTimeout(()=>{if(G.bz!==B)return;const w=B.list.slice().sort((a,b)=>a.rt-b.rt)[0];G.bz=null;sfx('buzz');B.win(w.i,w.rt);},450);
  upd();
}
const localBuzz=i=>buzzHit(i,performance.now()-(G.bz?G.bz.t0:0));
const buzzed=i=>G.bz&&G.bz.list.some(x=>x.i===i);
function localBuzzHTML(label){ // pulsanti per chi gioca sul tavolo
  if(!G.bz)return '';
  const loc=G.P.map((p,i)=>({p,i})).filter(x=>!x.p.remote&&G.bz.el.has(x.i));
  if(!loc.length)return '';
  return `<div class="buzzgrid">${loc.map((x,j)=>`<button class="buzz" data-bz="${x.i}" style="--c:${x.p.color}" ${buzzed(x.i)?'disabled':''}>${label} · ${esc(x.p.name)}<small>tasto ${j<9?j+1:0}</small></button>`).join('')}</div>`;
}
function readBuzzHTML(){ // pulsanti bloccati durante il tempo di lettura
  const loc=G.P.map((p,i)=>({p,i})).filter(x=>!x.p.remote);
  if(!loc.length)return '<div class="readcd">Prenotazioni tra <b class="rdc">'+tLeft()+'</b> s</div>';
  return `<div class="buzzgrid">${loc.map(x=>`<button class="buzz" style="--c:${x.p.color}" disabled>${I('clessidra')} <span class="rdc">${tLeft()}</span> · ${esc(x.p.name)}<small>leggi la domanda</small></button>`).join('')}</div>`;
}
function wireLocalBuzz(){
  document.querySelectorAll('[data-bz]').forEach(b=>b.onclick=()=>localBuzz(+b.dataset.bz));
}
function buzzKey(e){
  if(!G.bz||!/^[0-9]$/.test(e.key))return false;
  const loc=G.P.map((p,i)=>({p,i})).filter(x=>!x.p.remote&&G.bz.el.has(x.i));
  const j=e.key==='0'?9:(+e.key-1); if(loc[j])localBuzz(loc[j].i); return true;
}
function mcKeys(e,mc,canLocal,confirm){
  if(!canLocal||mc.reveal)return false;
  const k=e.key.toUpperCase();
  if(LET.includes(k)&&k.length===1){const x=LET.indexOf(k);if(!mc.gone.includes(x)&&!mc.wrong.includes(x)){mc.sel=x;G.render();}return true;}
  if(e.key==='Enter'&&mc.sel>=0){e.preventDefault();confirm(mc.sel);return true;}
  return false;
}
function nextBtnHTML(){return G.phase==='done'?`<button class="btn pri" id="nx">Avanti ▶</button>`:'';}
function wireNext(fn){const b=$('nx');if(b){b.onclick=fn;}}
function keysCommon(e,fn){if(e.key==='Enter'&&G.phase==='done'){e.preventDefault();fn();return true;}return false;}

/* ================== MODALITÀ ================== */
const MODEDEF={
/* ---------- QUIZ A PUNTI ---------- */
quiz:()=>({
  start(){G.k=0;G.total=G.S.n*G.P.length;G.turn=rnd(G.P.length);this.ask();},
  sub:p=>`${Math.min(p.done,G.S.n)}/${G.S.n} · ${p.ok} giuste`,
  ask(){
    const p=G.P[G.turn];clearTimeout(G.autoT);
    G.mc=mcNew(diffForStep(p.done,G.S.n,G.S.diff));G.pts=G.mc.cur.q.d*10;G.mc.E.turn=G.turn;G.mc.E.pts=G.pts;G.phase='answer';G.active=G.turn;G.stealer=-1;bump();
    setMsg(`${tocca(p)}${p.remote?' (risponde dal telefono)':''}`,'info');
    tStart(G.S.time,()=>this.answer(-1));upd();
  },
  input(i,a){
    const mc=G.mc;
    if(G.phase==='answer'&&i===G.turn){if(a.t==='ans')this.answer(+a.i);if(a.t==='life')applyLife(G.P[i],mc,a.k,()=>{tStop();this.swap();});}
    else if(G.phase==='steal'&&a.t==='buzz')buzzHit(i,a.rt);
    else if(G.phase==='stealAns'&&i===G.stealer&&a.t==='ans')this.stealAns(+a.i);
  },
  swap(){const p=G.P[G.turn];G.mc=mcNew(diffForStep(p.done,G.S.n,G.S.diff));G.pts=G.mc.cur.q.d*10;G.mc.E.turn=G.turn;G.mc.E.pts=G.pts;bump();tStart(G.S.time,()=>this.answer(-1));upd();},
  answer(k){
    const mc=G.mc,c=mc.cur,p=G.P[G.turn];if(G.phase!=='answer')return;tStop();mc.sel=-1;
    att(mc,G.turn,k,'turno',k===c.correct?G.pts:0);
    if(k===c.correct){p.score+=G.pts;p.ok++;setMsg(`Esatto! +${G.pts} punti a ${p.name}.`,'ok');return this.reveal();}
    p.ko++;if(k>=0)mc.wrong.push(k);
    const others=G.P.map((_,j)=>j).filter(j=>j!==G.turn);
    if(G.S.steal&&others.length&&k>=0){
      G.phase='steal';G.active=null;bump();
      setMsg(`Sbagliato! Chi vuole rubare la domanda per ${Math.round(G.pts/2)} punti? Prenotatevi!`,'ko');
      buzzOpen(others,(w)=>{G.stealer=w;G.active=w;G.phase='stealAns';bump();setMsg(`${G.P[w].name} prova a rubare!`,'info');tStart(12,()=>this.stealAns(-1));upd();});
      tStart(10,()=>{G.bz=null;mc.E.note='Nessuno ha provato a rubare la domanda.';setMsg(`Nessuno ruba. Era la ${LET[c.correct]}: ${c.opts[c.correct]}.`,'ko');this.reveal();});
      return upd();
    }
    setMsg(`${k<0?'Tempo scaduto!':'Sbagliato.'} Era la ${LET[c.correct]}: ${c.opts[c.correct]}.`,'ko');this.reveal();
  },
  stealAns(k){
    const mc=G.mc,c=mc.cur,s=G.P[G.stealer];if(G.phase!=='stealAns')return;tStop();mc.sel=-1;
    att(mc,G.stealer,k,'ruba',k===c.correct?Math.round(G.pts/2):0);
    if(k===c.correct){const h=Math.round(G.pts/2);s.score+=h;setMsg(`Rubata! +${h} punti a ${s.name}.`,'ok');}
    else{if(k>=0)mc.wrong.push(k);setMsg(`Niente da fare. Era la ${LET[c.correct]}: ${c.opts[c.correct]}.`,'ko');}
    this.reveal();
  },
  reveal(){G.mc.reveal=true;G.phase='done';G.bz=null;G.active=G.turn;G.P[G.turn].done++;G.k++;bump();tStop();autoNext(()=>this.next(),5);upd();},
  next(){clearTimeout(G.autoT);if(G.k>=G.total)return endGame();G.turn=(G.turn+1)%G.P.length;this.ask();},
  answerer(){return G.phase==='answer'?G.turn:G.phase==='stealAns'?G.stealer:-1;},
  ui(i){
    const mc=G.mc;
    if(G.phase==='steal')return {kind:'buzz',opts:mc.cur.opts,wrong:mc.wrong,can:!!(G.bz&&G.bz.el.has(i)&&!buzzed(i)),label:'RUBA',done:buzzed(i)};
    const can=this.answerer()===i;
    return mcUI(mc,can,{life:G.phase==='answer'&&can?G.P[i].life:null});
  },
  render(){
    const mc=G.mc,a=this.answerer(),loc=a>=0&&!G.P[a].remote,p=G.P[G.turn];
    paint(`${boardHTML()}<div class="progress"><div style="width:${G.k/G.total*100}%"></div></div>
      ${G.phase==='answer'&&loc?lifeBar(p,mc,true):''}
      ${barHTML(`${pname(G.turn)} · ${esc(G.cat)} · <b style="color:var(--txt)">${G.pts} pt</b>`)}
      ${mcHTML(mc,loc)}${msgHTML()}
      ${G.phase==='steal'?localBuzzHTML('RUBA'):''}
      <div class="actions">${loc&&!mc.reveal?`<button class="btn pri" id="okb" ${mc.sel<0?'disabled':''}>Conferma</button>`:''}${nextBtnHTML()}</div>`,()=>{
      if(loc)wireMC(mc,a,k=>G.phase==='answer'?this.answer(k):this.stealAns(k));
      document.querySelectorAll('[data-life]').forEach(b=>b.onclick=()=>applyLife(p,mc,b.dataset.life,()=>{tStop();this.swap();}));
      wireLocalBuzz();wireNext(()=>this.next());
    });
  },
  keys(e){const a=this.answerer();if(keysCommon(e,()=>this.next()))return;if(buzzKey(e))return;mcKeys(e,G.mc,a>=0&&!G.P[a].remote,k=>G.phase==='answer'?this.answer(k):this.stealAns(k));},
}),

/* ---------- LA SCALATA ---------- */
scalata:()=>({
  start(){G.turn=rnd(G.P.length);this.ask();},
  sub:p=>p.out?p.status:`Gradino ${p.level+1}/15`,
  ask(){
    const p=G.P[G.turn];clearTimeout(G.autoT);
    G.mc=mcNew(p.level<5?1:p.level<10?2:3);Object.assign(G.mc.E,{turn:G.turn,level:p.level+1,pts:STEPS[p.level]});G.phase='answer';G.active=G.turn;bump();
    setMsg(`${tocca(p)} · gradino ${p.level+1} per ${fmtN(STEPS[p.level])} punti`,'info');
    tStart(G.S.time,()=>this.answer(-1));upd();
  },
  input(i,a){if(G.phase!=='answer'||i!==G.turn)return;
    if(a.t==='ans')this.answer(+a.i);if(a.t==='stop')this.stop();
    if(a.t==='life')applyLife(G.P[i],G.mc,a.k,()=>{tStop();this.ask();});},
  answer(k){
    if(G.phase!=='answer')return;tStop();const p=G.P[G.turn],c=G.mc.cur;
    const safe0=p.level>9?STEPS[9]:p.level>4?STEPS[4]:0;
    att(G.mc,G.turn,k,'turno',0,k===c.correct?`sale a ${fmtN(STEPS[p.level])} punti`:`scende a ${fmtN(safe0)} punti ed è fuori`);
    if(k===c.correct){p.ok++;p.score=STEPS[p.level];p.level++;
      if(p.level>=15){p.out=true;p.status='In cima!';setMsg(`${p.name} ha completato la scalata!`,'ok');}
      else setMsg(`Esatto! ${p.name} sale a ${fmtN(p.score)} punti.`,'ok');}
    else{p.ko++;if(k>=0)G.mc.wrong.push(k);
      const safe=p.level>9?STEPS[9]:p.level>4?STEPS[4]:0;p.score=safe;p.out=true;p.status=(k<0?'Tempo scaduto':'Caduto')+' · '+fmtN(safe);
      setMsg(`${k<0?'Tempo scaduto!':'Sbagliato.'} Era la ${LET[c.correct]}: ${c.opts[c.correct]}. ${p.name} scende a ${fmtN(safe)} punti.`,'ko');}
    this.reveal();
  },
  stop(){if(G.phase!=='answer'||!G.P[G.turn].level)return;tStop();const p=G.P[G.turn];p.out=true;p.status='Fermo a '+fmtN(p.score);G.mc.E.note=`${p.name} si è fermato qui con ${fmtN(p.score)} punti, senza rispondere.`;setMsg(`${p.name} si ferma con ${fmtN(p.score)} punti.`,'info');this.reveal();},
  reveal(){G.mc.reveal=true;G.phase='done';bump();autoNext(()=>this.next(),5);upd();},
  next(){clearTimeout(G.autoT);if(G.P.every(p=>p.out))return endGame();G.turn=nextAlive(G.turn);this.ask();},
  ui(i){const can=G.phase==='answer'&&i===G.turn;return mcUI(G.mc,can,{life:can?G.P[i].life:null,stop:can&&G.P[i].level>0});},
  render(){
    const p=G.P[G.turn],mc=G.mc,loc=G.phase==='answer'&&!p.remote;
    paint(`${boardHTML()}
      <div class="ladder">${STEPS.map((v,i)=>`<span class="${i<p.level?'done':''} ${i===p.level?'cur':''} ${SAFE.includes(i)?'safe':''}">${i+1}·${fmtN(v)}</span>`).join('')}</div>
      ${loc?lifeBar(p,mc,true):''}
      ${barHTML(`${pname(G.turn)} · gradino ${Math.min(p.level+1,15)} · ${esc(G.cat)}`)}
      ${mcHTML(mc,loc)}${msgHTML()}
      <div class="actions">${loc&&!mc.reveal?`<button class="btn pri" id="okb" ${mc.sel<0?'disabled':''}>Conferma</button><button class="btn" id="stopb" ${p.level?'':'disabled'}>Mi fermo qui</button>`:''}${nextBtnHTML()}</div>`,()=>{
      if(loc){wireMC(mc,G.turn,k=>this.answer(k));$('stopb').onclick=()=>this.stop();}
      document.querySelectorAll('[data-life]').forEach(b=>b.onclick=()=>applyLife(p,mc,b.dataset.life,()=>{tStop();this.ask();}));
      wireNext(()=>this.next());
    });
  },
  keys(e){if(keysCommon(e,()=>this.next()))return;mcKeys(e,G.mc,G.phase==='answer'&&!G.P[G.turn].remote,k=>this.answer(k));},
}),

/* ---------- COMPLETA LA PAROLA ---------- */
parola:()=>({
  start(){G.k=0;G.total=G.S.n*G.P.length;G.turn=rnd(G.P.length);this.ask();},
  sub:p=>`${Math.min(p.done,G.S.n)}/${G.S.n} · ${p.ok} indovinate`,
  ask(){
    const p=G.P[G.turn];clearTimeout(G.autoT);
    const d=diffForStep(p.done,G.S.n,G.S.diff);
    const it=pickFrom(allW(),x=>G.catF(x)&&(!d||x.d===d),G.used);
    G.w={it,W:norm(it.w),rev:[0],pot:100,state:''};window.__word=G.w.W;
    G.w.E=hLog({type:'word',p:G.turn,clue:it.clue,word:G.w.W,cat:it.c,d:it.d,guesses:[],hints:0,gain:0,end:''});
    G.qText=it.clue;G.cat=it.c+' · '+DLAB[it.d];G.phase='guess';G.active=G.turn;bump();G.focusGs=true;
    setMsg(`${tocca(p)}${p.remote?' (scrive dal telefono)':''}`,'info');
    tStart(G.S.time,()=>this.finish(false,`Tempo scaduto! Era: ${G.w.W}.`));upd();
  },
  input(i,a){if(G.phase!=='guess'||i!==G.turn)return;if(a.t==='guess')this.guess(a.text);if(a.t==='hint')this.hint();if(a.t==='pass')this.finish(false,`Passo. Era: ${G.w.W}.`);},
  guess(txt){
    const w=G.w,g=norm(txt);if(!g||G.phase!=='guess')return;
    w.E.guesses.push(g);
    if(g===w.W)return this.finish(true,`Esatto! ${w.W} · +${w.pot} punti.`);
    w.pot=Math.max(10,w.pot-10);G.focusGs=true;setMsg(g.length!==w.W.length?`No: la parola ha ${w.W.length} lettere.`:`"${g}" non è giusta, riprova!`,'ko');
    const gs=$('gs');if(gs)gs.value='';upd();
  },
  hint(){const w=G.w;if(G.phase!=='guess')return;const hid=[...w.W].map((_,k)=>k).filter(k=>!w.rev.includes(k));if(hid.length<=1||w.pot<=25)return;w.rev.push(hid[rnd(hid.length)]);w.pot=Math.max(10,w.pot-15);w.E.hints++;G.focusGs=true;upd();},
  finish(win,txt){
    if(G.phase!=='guess')return;tStop();const p=G.P[G.turn],w=G.w;
    if(win){p.score+=w.pot;p.ok++;}else{p.ko++;}
    w.E.ok=win;w.E.gain=win?w.pot:0;w.E.end=win?'win':/^Passo/.test(txt)?'pass':'time';
    w.state=win?'win':'lose';p.done++;G.k++;G.phase='done';bump();setMsg(txt,win?'ok':'ko');autoNext(()=>this.next(),5);upd();
  },
  next(){clearTimeout(G.autoT);if(G.k>=G.total)return endGame();G.turn=(G.turn+1)%G.P.length;this.ask();},
  tiles(){const w=G.w;return [...w.W].map((ch,k)=>(w.state||w.rev.includes(k))?ch:'');},
  ui(i){const w=G.w;return {kind:'word',clue:w.it.clue,tiles:this.tiles(),rev:w.rev,state:w.state,pot:w.pot,can:G.phase==='guess'&&i===G.turn,canHint:w.rev.length<w.W.length-1&&w.pot>25};},
  render(){
    const w=G.w,p=G.P[G.turn],loc=G.phase==='guess'&&!p.remote,t=this.tiles();
    paint(`${boardHTML()}<div class="progress"><div style="width:${G.k/G.total*100}%"></div></div>
      ${barHTML(`${pname(G.turn)} · ${esc(G.cat)} · ${w.W.length} lettere`)}
      <div class="qbox clue">${esc(w.it.clue)}</div>
      <div class="tiles">${t.map((ch,k)=>`<div class="tile ${w.state==='win'?'win':w.state==='lose'?(w.rev.includes(k)?'rev':'lose'):(w.rev.includes(k)?'rev':'')}">${ch}</div>`).join('')}</div>
      ${loc?`<div class="guess"><input id="gs" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Scrivi la parola"><button class="btn pri" id="try">Prova</button></div>`:''}
      <div class="potential">${G.phase==='guess'?`Punti in palio: ${w.pot}`:''}</div>${msgHTML()}
      <div class="actions">${loc?`<button class="btn" id="hint" ${w.rev.length>=w.W.length-1||w.pot<=25?'disabled':''}>${I('lente')} Scopri una lettera (−15)</button><button class="btn" id="pass">Passo</button>`:''}${nextBtnHTML()}</div>`,()=>{
      if(loc){$('try').onclick=()=>this.guess($('gs').value);$('gs').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();this.guess($('gs').value);}};
        $('hint').onclick=()=>this.hint();$('pass').onclick=()=>this.finish(false,`Passo. Era: ${w.W}.`);}
      wireNext(()=>this.next());
    });
  },
  keys(e){keysCommon(e,()=>this.next());},
}),

/* ---------- TESTA A TESTA ---------- */
buzzer:()=>({
  start(){G.round=0;this.ask();},
  sub:p=>`${p.ok} giuste · ${p.ko} errori`,
  ask(){
    clearTimeout(G.autoT);G.round++;G.mc=mcNew(G.S.diff==='mix'?0:+G.S.diff);G.mc.E.round=G.round;G.tried=[];G.who=-1;G.active=null;
    const c=G.mc.cur,r=G.S.read,len=String(c.q.q||'').length+c.opts.join('').length;
    const sec=r==='auto'||r==null?Math.max(3,Math.min(8,Math.round(2+len/30))):+r;
    if(!sec){this.go();return;}
    G.phase='read';G.bz=null;bump();setMsg('Leggi bene la domanda: le prenotazioni si aprono allo scadere del conto alla rovescia.','info');
    tStart(sec,()=>this.go());upd();
  },
  go(){if(!G||G.mode!=='buzzer'||(G.phase!=='read'&&G.phase!=='done'&&G.round>1))return;sfx('tick');this.openBuzz(G.P.map((_,i)=>i),25);setMsg('Via! Chi lo sa si prenoti!','info');upd();},
  openBuzz(el,sec){G.phase='buzz';G.active=null;bump();buzzOpen(el,(w)=>this.win(w));
    tStart(sec,()=>{G.bz=null;const c=G.mc.cur;if(!G.mc.E.att.length)G.mc.E.note='Nessuno si è prenotato.';else G.mc.E.note='Nessun altro si è prenotato.';setMsg(`Tempo! Era la ${LET[c.correct]}: ${c.opts[c.correct]}.`,'info');this.reveal();});},
  win(i){G.who=i;G.active=i;G.phase='answer';bump();setMsg(`${G.P[i].name} si è prenotato e risponde!`,'info');tStart(12,()=>this.answer(-1));upd();},
  input(i,a){if(G.phase==='buzz'&&a.t==='buzz')buzzHit(i,a.rt);else if(G.phase==='answer'&&i===G.who&&a.t==='ans')this.answer(+a.i);},
  answer(k){
    if(G.phase!=='answer')return;tStop();const mc=G.mc,c=mc.cur,p=G.P[G.who];mc.sel=-1;
    att(mc,G.who,k,'prenotato',k===c.correct?1:0);
    if(k===c.correct){p.score++;p.ok++;setMsg(`Esatto! Punto a ${p.name}.`,'ok');return this.reveal();}
    p.ko++;G.tried.push(G.who);if(k>=0)mc.wrong.push(k);
    const rest=G.P.map((_,j)=>j).filter(j=>!G.tried.includes(j));
    if(rest.length&&mc.wrong.length<3){setMsg(`${k<0?'Tempo scaduto':'Sbagliato'}! Gli altri possono prenotarsi.`,'ko');this.openBuzz(rest,10);return upd();}
    setMsg(`Nessun punto. Era la ${LET[c.correct]}: ${c.opts[c.correct]}.`,'ko');this.reveal();
  },
  reveal(){G.mc.reveal=true;G.phase='done';G.bz=null;bump();tStop();autoNext(()=>this.next(),4);upd();},
  next(){clearTimeout(G.autoT);if(G.P.some(p=>p.score>=G.S.target))return endGame();this.ask();},
  ui(i){const mc=G.mc;
    if(G.phase==='read')return {kind:'buzz',opts:mc.cur.opts,wrong:[],can:false,read:true,label:'PRONTI…'};
    if(G.phase==='buzz')return {kind:'buzz',opts:mc.cur.opts,wrong:mc.wrong,can:!!(G.bz&&G.bz.el.has(i)&&!buzzed(i)),label:'PRENOTA',done:buzzed(i),tried:G.tried.includes(i)};
    return mcUI(mc,G.phase==='answer'&&i===G.who);},
  render(){
    const mc=G.mc,loc=G.phase==='answer'&&!G.P[G.who].remote;
    paint(`${boardHTML()}${barHTML(`Domanda ${G.round} · ${esc(G.cat)} · si vince a ${G.S.target}`)}
      ${mcHTML(mc,loc)}${msgHTML()}
      ${G.phase==='buzz'?localBuzzHTML('PRENOTA'):G.phase==='read'?readBuzzHTML():''}
      <div class="actions">${loc&&!mc.reveal?`<button class="btn pri" id="okb" ${mc.sel<0?'disabled':''}>Conferma</button>`:''}${G.phase==='buzz'?'<button class="btn" id="skip">Nessuno la sa · salta</button>':''}${nextBtnHTML()}</div>`,()=>{
      if(loc)wireMC(mc,G.who,k=>this.answer(k));
      wireLocalBuzz();wireNext(()=>this.next());
      const s=$('skip');if(s)s.onclick=()=>{G.bz=null;tStop();const c=mc.cur;mc.E.note=mc.E.att.length?'Domanda saltata.':'Nessuno la sapeva: domanda saltata.';setMsg(`Era la ${LET[c.correct]}: ${c.opts[c.correct]}.`,'info');this.reveal();};
    });
  },
  keys(e){if(keysCommon(e,()=>this.next()))return;if(G.phase==='buzz'&&e.key===' '){const l=G.P.map((p,i)=>({p,i})).filter(x=>!x.p.remote&&G.bz&&G.bz.el.has(x.i));if(l.length===1){e.preventDefault();localBuzz(l[0].i);}return;}
    if(buzzKey(e))return;mcKeys(e,G.mc,G.phase==='answer'&&!G.P[G.who].remote,k=>this.answer(k));},
}),

/* ---------- VERO O FALSO LAMPO ---------- */
vf:()=>({
  start(){
    G.rem=G.P.map((p,i)=>i).filter(i=>G.P[i].remote);G.loc=shuffle(G.P.map((p,i)=>i).filter(i=>!G.P[i].remote));G.li=0;
    if(G.rem.length)this.remoteRun();else this.localIntro();
  },
  sub:p=>p.remote?(p.vfDone?`finito · ${p.ok}✓ ${p.ko}✗`:G.phase==='remote'?`gioca… ${p.ok}✓ ${p.ko}✗`:'in attesa'):`${p.ok}✓ ${p.ko}✗`,
  remoteRun(){
    G.phase='remote';G.active=G.rem.slice();bump();G.qText='';G.cat='';
    {const d=G.S.diff==='mix'?0:+G.S.diff;let pool=allQ().filter(x=>G.catF(x)&&(!d||x.d===d)&&!G.used.has(x.id));let fr=pool.filter(x=>!seen.has(x.id));if(fr.length<60)fr=pool;G.vfIds=shuffle(fr.slice()).slice(0,Math.min(220,G.S.time*2+40)).map(x=>x.id);}
    setMsg(`Giocano insieme dal telefono: ${G.rem.map(i=>G.P[i].name).join(', ')}`,'info');
    tStart(G.S.time+4,()=>this.remoteEnd());upd();
  },
  remoteEnd(){if(G.phase!=='remote')return;tStop();G.rem.forEach(i=>{const p=G.P[i];p.vfDone=true;(p.vflog||[]).forEach(x=>{if(x.id){markSeen(String(x.id));G.used.add(String(x.id));}});(p.vflog||[]).forEach(x=>hLog({type:'vf',p:i,q:String(x.q||''),shown:String(x.shown||''),truth:!!x.truth,correct:String(x.correct||''),ans:x.ans==null?null:!!x.ans,ok:!!x.ok,cat:String(x.cat||'')}));});if(G.loc.length)this.localIntro();else endGame();},
  localIntro(){
    if(G.li>=G.loc.length)return endGame();
    const i=G.loc[G.li];G.phase='intro';G.active=i;bump();G.qText='';setMsg('','');upd();
    overlay(`<h2>${I('vf',28)} ${esc(tocca(G.P[i]))}</h2><p class="muted">${G.S.time} secondi sul dispositivo principale.<br><span class="kbd">←</span>/<span class="kbd">F</span> falso · <span class="kbd">→</span>/<span class="kbd">V</span> vero</p><div class="actions"><button class="btn pri big" id="spgo">Via!</button></div>`);
    $('spgo').onclick=()=>{closeOv();this.localRun(i);};
  },
  localRun(i){
    G.phase='local';G.active=i;G.vfBusy=false;bump();this.nextStmt();
    tStart(G.S.time,()=>{G.phase='between';G.li++;this.localIntro();});upd();
  },
  nextStmt(){const d=G.S.diff==='mix'?0:+G.S.diff;const q=pickFrom(allQ(),x=>G.catF(x)&&(!d||x.d===d),G.used);const truth=rnd(2)===1;G.vf={q,truth,shown:truth?q.a[0]:q.a[1+rnd(3)]};G.qText=q.q;},
  localAnswer(v){
    if(G.phase!=='local'||G.vfBusy)return;const p=G.P[G.active],good=v===G.vf.truth;G.vfBusy=true;
    if(good){p.score++;p.ok++;}else{p.score--;p.ko++;}
    hLog({type:'vf',p:G.active,q:G.vf.q.q,shown:G.vf.shown,truth:G.vf.truth,correct:G.vf.q.a[0],ans:v,ok:good,cat:G.vf.q.c});
    setMsg(good?'Giusto! +1':`Sbagliato −1 · era: ${G.vf.q.a[0]}`,good?'ok':'ko');G.flash=good?'flash-ok':'flash-ko';upd();
    setTimeout(()=>{if(G&&G.phase==='local'){G.vfBusy=false;G.flash='';this.nextStmt();upd();}},good?250:900);
  },
  input(i,a){
    if(a.t==='vfq'&&G.phase==='remote'&&G.rem.includes(i)){const m=new Map(allQ().map(x=>[x.id,x]));netSend(G.P[i],{t:'vfq',token:G.bw,items:(G.vfIds||[]).slice(0,140).map(id=>m.get(id)).filter(Boolean).map(x=>[x.id,x.d,x.c,x.q,...x.a])});return;}
    if(a.t!=='vf'||G.phase!=='remote'||!G.rem.includes(i))return;
    const p=G.P[i];p.score=+a.score||0;p.ok=+a.ok||0;p.ko=+a.ko||0;if(Array.isArray(a.log))p.vflog=a.log.slice(-120);if(a.done)p.vfDone=true;
    if(G.rem.every(j=>G.P[j].vfDone))return this.remoteEnd();upd();
  },
  ui(i){
    if(G.phase==='remote'&&G.rem.includes(i))return {kind:'vf',dur:G.S.time,diff:G.S.diff,cats:G.S.cats,token:G.bw,ids:G.vfIds||[]};
    if(G.phase==='local')return {kind:'wait',text:`Ora gioca ${G.P[G.active].name} sul dispositivo principale.`};
    return {kind:'wait',text:G.P[i].vfDone?'Hai finito! Aspetta gli altri.':'Aspetta il tuo turno…'};
  },
  render(){
    if(G.phase==='local'){
      paint(`${boardHTML()}${barHTML(`${pname(G.active)} sta giocando`)}
        <div class="qbox ${G.flash||''}" style="flex-direction:column"><div>${esc(G.vf.q.q)}</div><div class="vfans">→ ${esc(G.vf.shown)}</div></div>
        <div class="vfbtns"><button class="f" id="vff">${I('chiudi')} Falso</button><button class="v" id="vfv">${I('ok')} Vero</button></div>${msgHTML()}`,()=>{
        $('vff').onclick=()=>this.localAnswer(false);$('vfv').onclick=()=>this.localAnswer(true);});
      return;
    }
    paint(`${boardHTML()}${barHTML(G.phase==='remote'?'Partita in corso sui telefoni':'Vero o falso lampo')}${msgHTML()}
      ${G.phase==='remote'?`<div class="actions"><button class="btn" id="vfend">Chiudi il turno dei telefoni</button></div>`:''}`,()=>{const b=$('vfend');if(b)b.onclick=()=>this.remoteEnd();});
  },
  keys(e){if(G.phase!=='local')return;if(e.key==='ArrowLeft'||e.key.toUpperCase()==='F'){e.preventDefault();this.localAnswer(false);}if(e.key==='ArrowRight'||e.key.toUpperCase()==='V'){e.preventDefault();this.localAnswer(true);}},
}),
};
const STEPS=[1,2,3,5,10,20,40,80,160,320,640,1250,2500,5000,10000];
const SAFE=[4,9];
window.addEventListener('keydown',e=>{if(view==='game'&&G&&!ovOpen()&&G.keys)G.keys(e);});

/* ================== FINE PARTITA ================== */
function ranking(){return G.P.map((p,i)=>({p,i})).sort((a,b)=>b.p.score-a.p.score);}
/* ---------- riepilogo completo ---------- */
const LIFEN={f:'50:50',a:'Pubblico',s:'Cambia domanda'};
const ROLEN={turno:'nel suo turno',ruba:'per rubare',prenotato:'dopo essersi prenotato'};
function involves(e,i){return e.p===i||e.turn===i||(e.att||[]).some(a=>a.p===i)||(e.lifes||[]).some(l=>l.p===i);}
function recapHTML(hist,players,unitPts){
  const nm=i=>i>=0&&players[i]?`<b style="color:${players[i].color}">${esc(players[i].name)}</b>`:'';
  const tag=(t,cls)=>`<span class="tg ${cls||''}">${t}</span>`;
  return hist.map(e=>{
    if(e.type==='mc'){
      const head=[`#${e.n}`,e.round?`Domanda ${e.round}`:'',players.length<2?'':e.turn>=0?`tocca a ${nm(e.turn)}`:'per tutti',esc(e.cat),DLAB[e.d],e.level?`gradino ${e.level} (${fmtN(e.pts)} pt)`:e.pts?`${e.pts} pt`:''].filter(Boolean).join(' · ');
      const opts=e.opts.map((t,k)=>{
        const who=(e.att||[]).filter(a=>a.k===k).map(a=>`${tag((a.ok?'✓ ':'✗ ')+esc(players[a.p]?players[a.p].name:'?'),a.ok?'okt':'kot')}`).join('');
        const aud=e.aud&&e.aud[k]!=null&&!(e.gone||[]).includes(k)?tag(I('pubblico')+' '+e.aud[k]+'%','mut'):'';
        return `<li class="${k===e.correct?'rc':''} ${(e.gone||[]).includes(k)?'rg':''}"><span class="L">${LET[k]}</span><span class="tx">${esc(t)}</span>${k===e.correct?tag('risposta giusta','okt'):''}${(e.gone||[]).includes(k)?tag('tolta dal 50:50','mut'):''}${aud}${who}</li>`;
      }).join('');
      const lines=(e.att||[]).map(a=>`<div>${nm(a.p)} ${ROLEN[a.role]||''}: ${a.k<0?'<span class="ko">tempo scaduto, nessuna risposta</span>':`ha scelto <b>${LET[a.k]}</b> «${esc(e.opts[a.k])}» ${a.ok?'<span class="ok">✓ giusta</span>':'<span class="ko">✗ sbagliata</span>'}`}${a.gain?` · <b>+${a.gain}${a.role==='prenotato'?' punto':' punti'}</b>`:''}${a.res?` · ${esc(a.res)}`:''}</div>`).join('');
      const lif=(e.lifes||[]).length?`<div class="mut">Aiuti usati: ${e.lifes.map(l=>`${LIFEN[l.k]} (${esc(players[l.p]?players[l.p].name:'')})`).join(', ')}</div>`:'';
      const extra=(e.swapped?`<div class="mut">Domanda cambiata con l'aiuto: è stata sostituita da quella successiva.</div>`:'')+(e.note?`<div class="mut">${esc(e.note)}</div>`:'')+(!(e.att||[]).length&&!e.note&&!e.swapped?'<div class="mut">Nessuna risposta data.</div>':'');
      return `<div class="rc-card"><div class="rc-h">${head}</div><div class="rc-q">${esc(e.q)}</div><ul class="rc-o">${opts}</ul><div class="rc-l">${lines}${lif}${extra}</div></div>`;
    }
    if(e.type==='word'){
      const end=e.end==='win'?`<span class="ok">✓ Indovinata</span> · <b>+${e.gain} punti</b>`:e.end==='pass'?'<span class="ko">Ha passato</span>':'<span class="ko">Tempo scaduto</span>';
      return `<div class="rc-card"><div class="rc-h">#${e.n} · Completa la parola${players.length<2?'':` · tocca a ${nm(e.p)}`} · ${esc(e.cat)} · ${DLAB[e.d]}</div>
        <div class="rc-q">Indizio: «${esc(e.clue)}»</div>
        <div class="rc-l"><div>Parola giusta: <b class="ok">${esc(e.word)}</b> (${e.word.length} lettere)</div>
        <div>Tentativi: ${e.guesses.length?e.guesses.map(g=>`<span class="tg ${g===e.word?'okt':'kot'}">${esc(g)}</span>`).join(' '):'<span class="mut">nessuno</span>'}</div>
        <div>Lettere fatte scoprire: ${e.hints}</div><div>Esito: ${end}</div></div></div>`;
    }
    if(e.type==='vf'){
      const said=e.ans==null?'<span class="mut">non ha risposto</span>':`ha detto <b>${e.ans?'VERO':'FALSO'}</b> ${e.ok?'<span class="ok">✓ giusto · +1</span>':'<span class="ko">✗ sbagliato · −1</span>'}`;
      return `<div class="rc-card"><div class="rc-h">#${e.n} · Vero o falso · ${nm(e.p)}${e.cat?' · '+esc(e.cat):''}</div>
        <div class="rc-q">${esc(e.q)}</div>
        <div class="rc-l"><div>Risposta mostrata: <b>«${esc(e.shown)}»</b> → era <b class="${e.truth?'ok':'ko'}">${e.truth?'VERA':'FALSA'}</b></div>
        ${e.truth?'':`<div>Risposta corretta: <b class="ok">«${esc(e.correct)}»</b></div>`}
        <div>${nm(e.p)} ${said}</div></div></div>`;
    }
    return '';
  }).join('');
}
function recapBlock(hist,players,id){
  const chips=players.length>1?`<div class="chips" id="${id}f"><button class="chip on" data-rf="-1">Tutti (${hist.length})</button>${players.map((p,i)=>`<button class="chip" data-rf="${i}">${esc(p.name)} (${hist.filter(e=>involves(e,i)).length})</button>`).join('')}</div>`:'';
  return `<div class="panel" style="margin-top:14px"><h2>${I('elenco',26)} Riepilogo completo</h2><p class="muted" style="margin-top:0">Tutte le domande della partita, con le risposte date da ciascuno e quella giusta.</p>${chips}<div id="${id}" style="margin-top:12px">${recapHTML(hist,players)||'<p class="muted">Nessuna domanda giocata.</p>'}</div></div>`;
}
function wireRecap(hist,players,id){
  document.querySelectorAll(`#${id}f [data-rf]`).forEach(b=>b.onclick=()=>{
    document.querySelectorAll(`#${id}f .chip`).forEach(x=>x.classList.remove('on'));b.classList.add('on');
    const f=+b.dataset.rf;$(id).innerHTML=recapHTML(f<0?hist:hist.filter(e=>involves(e,f)),players)||'<p class="muted">Nessuna domanda per questo giocatore.</p>';
  });
}
const listIt=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
// risposte giuste per categoria: una domanda vale una volta sola; nel Vero o falso si indovina più facilmente, vale meno
function giuste(H,solo){const o={};H.forEach(e=>{let n=0;
  if(e.type==='mc')n=(e.att||[]).some(a=>a.ok&&(solo==null||a.p===solo))?1:0;
  else if(e.type==='word')n=e.end==='win'&&(solo==null||e.p===solo)?1:0;
  else if(e.type==='vf')n=e.ok&&(solo==null||e.p===solo)?1/3:0;
  if(n)o[e.cat]=(o[e.cat]||0)+n;});return o;}
function endGame(){
  if(!G)return;Ripresa.togli(); tStop(); clearTimeout(G.autoT); clearTimeout(G.bz&&G.bz.T); G.bz=null; sfx('win'); closeOv();
  const R=ranking(), top=R[0].p.score, winners=R.filter(x=>x.p.score===top);
  G.phase='end';G.active=null;bump();
  const players=G.P.map(p=>({name:p.name,color:p.color}));
  const H=G.hist;
  G.ui=i=>({kind:'end',rank:R.map(x=>({name:x.p.name,score:x.p.score,color:x.p.color,ok:x.p.ok,ko:x.p.ko})),winners:winners.map(x=>x.p.name),
    recap:H.filter(e=>involves(e,i)||e.turn===-1&&G.mode==='buzzer').slice(-40)});
  G.render=()=>{};
  const hist=LS.get('ds_hist',[]);
  const ora=Date.now();Storia.salva(ora,players,H);hist.unshift({t:ora,mode:G.mode,p:G.P.map(p=>[p.name,p.score]),w:winners.length===1?winners[0].i:-1});
  LS.set('ds_hist',hist.slice(0,60)); saveMem();
  netPublish();
  const premi=Negozio.guadagna(giuste(H)); saveMem();
  const unit=G.mode==='buzzer'||G.mode==='vf'?'':' pt';
  const title=G.P.length===1?`Hai fatto ${fmtN(top)}${unit}!`:winners.length>1?`Pari tra ${listIt(winners.map(x=>esc(x.p.name)))}`:`${COPPA} Vince ${esc(winners[0].p.name)}!`;
  app().innerHTML=`<div class="panel" style="text-align:center"><h2>${title}</h2><p class="muted" style="margin:0">${MODES[G.mode].name}</p>
    <div class="rank" style="max-width:560px;margin:14px auto">${R.map((x,k)=>`<div class="${x.p.score===top?'w':''}"><span class="pos">${k+1}</span>${dot(x.p)}<span class="nm">${esc(x.p.name)}</span><small class="muted">${x.p.ok}✓ ${x.p.ko}✗</small><b>${fmtN(x.p.score)}${unit}</b></div>`).join('')}</div>
    <div class="actions"><button class="btn pri" id="again">Rivincita</button><button class="btn" id="toroom">Torna alla sala</button></div></div>
    ${premiHTML(premi)}
    ${recapBlock(H,players,'rcp')}`;
  Banner.mostra();if(typeof coriandoli==='function'&&top>0)coriandoli();
  wireRecap(H,players,'rcp');
  window.scrollTo(0,0);
  $('again').onclick=()=>startGame(G.mode,G.S);
  $('toroom').onclick=()=>renderRoom(G.mode);
}

/* ================== TELEFONO (giocatore) ================== */
let PAD=null;
function padId(){let id='';try{id=sessionStorage.getItem('ds_padid')||'';}catch(e){}if(!id){id='p'+Date.now().toString(36)+rnd(1e9).toString(36);try{sessionStorage.setItem('ds_padid',id);}catch(e){}}return id;}
function renderJoin(code){
  view='join';
  const last=LS.get('ds_pad',{code:'',name:mioNome()||LS.get('ds_names',['Giocatore'])[0]});
  if(code)last.code=code;
  app().innerHTML=`${CONFIG.soloUnisciti?'':`<button class="back" id="bk">${I('indietro')} Modalità</button>`}<div class="panel" style="max-width:460px;margin:0 auto">
    <h2>${I('entra',28)} Unisciti a una partita</h2>
    <p class="muted" style="margin-top:0">Il telefono diventa il tuo comando per qualsiasi modalità: ti prenoti, rispondi e scrivi da qui. Il codice di 4 lettere è sullo schermo di chi ha aperto la partita.</p>
    <div class="f"><label>Codice partita</label><input id="jc" maxlength="4" value="${esc(last.code)}" style="text-transform:uppercase;letter-spacing:8px;font-size:28px;text-align:center;font-weight:900" autocomplete="off"></div>
    <div class="f"><label>Il tuo nome</label><input id="jn" maxlength="16" value="${esc(last.name)}"></div>
    <div class="actions"><button class="btn pri big" id="jgo" style="width:100%">Entra</button></div>
    <p class="muted" style="font-size:13px">Serve internet su entrambi i dispositivi.</p>
  </div>`;
  if($('bk'))$('bk').onclick=()=>go('home');
  $('jgo').onclick=()=>{
    const code=$('jc').value.toUpperCase().replace(/[^A-Z]/g,''),name=$('jn').value.trim()||'Giocatore';
    if(code.length!==4){$('jc').focus();return;}
    LS.set('ds_pad',{code,name}); startPad(code,name);
  };
  $('jc').onkeydown=$('jn').onkeydown=e=>{if(e.key==='Enter')$('jgo').click();};
  if(code)setTimeout(()=>$('jn').focus(),50);
}
function padStop(){if(PAD){clearInterval(PAD.helloT);clearInterval(PAD.pingT);clearInterval(PAD.tmr);if(PAD.vf){clearInterval(PAD.vf.T);clearInterval(PAD.vf.askT);}try{PAD.bus&&PAD.bus.close();}catch(e){}PAD=null;}}
function startPad(code,name,pid){
  cleanupOnline(); setInGame(true); view='pad';
  Diario.partita=code;Diario.nota('telefono collegato',code);const pad=PAD={code,name,pid:pid||padId(),st:null,bw:-1,shown:0,sent:{},sel:-1,status:'Collegamento ai server…',vf:null,lastSt:0,t0:Date.now()};
  pad.base=TOPIC_BASE+code;const segna=()=>Ripresa.salva({tipo:'telefono',code,name,pid:pad.pid});segna();pad.segna=segna;
  pad.bus=new Bus((t,o)=>{if(PAD===pad&&t===pad.base+'/p/'+pad.pid)padMsg(o);},ok=>{if(PAD!==pad)return;if(ok&&!pad.st){pad.status=`Collegato. Cerco la sala ${code}…`;renderPad();sendHello();}});
  pad.bus.subscribe(pad.base+'/p/'+pad.pid);
  const sendHello=()=>{if(PAD===pad)pad.bus.publish(pad.base+'/up',{t:'hello',pid:pad.pid,name:pad.name,g:1});};
  pad.helloT=setInterval(()=>{
    if(PAD!==pad||pad.rejected)return;
    const now=Date.now();
    if(!pad.bus.ready()){if(now-pad.t0>10000){pad.status='Server di collegamento non raggiungibili: controlla internet. Riprovo…';if(!pad.st)renderPad();}return;}
    if(!pad.st||now-pad.lastSt>12000){sendHello();
      if(pad.st&&now-pad.lastSt>12000&&!pad.status){pad.status='Collegamento perso. Riprovo…';renderPad();}
      else if(!pad.st&&now-pad.t0>8000){pad.status=`Nessuna sala aperta con il codice ${code}. Controlla il codice sul dispositivo principale. Riprovo…`;renderPad();}}
  },2000);
  pad.pingT=setInterval(()=>{if(PAD===pad&&pad.st)pad.bus.publish(pad.base+'/up',{t:'ping',pid:pad.pid,name:pad.name,g:1});},4000);
  renderPad();
}
function alertBox(t){overlay(`<p>${esc(t)}</p><div class="actions"><button class="btn pri" id="okx">Ok</button></div>`);$('okx').onclick=closeOv;}
function padMsg(d){
  const pad=PAD; if(!pad||!d)return;
  if(d.t==='reject'){pad.status=d.why||'Non puoi entrare.';pad.st=null;pad.rejected=true;Ripresa.togli();renderPad();return;}
  if(d.t==='vfq'){const v=pad.vf;if(v&&v.running&&!v.cur&&d.token===v.token&&Array.isArray(d.items)&&d.items.length){clearInterval(v.askT);v.map=new Map(d.items.map(x=>[String(x[0]),{id:String(x[0]),d:+x[1],c:String(x[2]),q:String(x[3]),a:x.slice(4,8).map(String)}]));v.ids=[...v.map.keys()];padVfNext();padVfRender();}return;}
  if(d.t!=='st'||!d.st)return;
  const st=d.st;
  if(st.n&&pad.n&&st.n<pad.n){Diario.nota('stato in ritardo',{bw:st.bw,ora:pad.bw});return;}pad.n=st.n||0;
  pad.lastSt=Date.now(); const hadStatus=!!pad.status; pad.status='';
  const netto=x=>JSON.stringify({...x,n:0,tl:0,ack:0}),same=pad.st&&netto(pad.st)===netto(st); // il tempo che passa non fa ridisegnare
  if(pad.coda&&(st.ack===pad.coda.id||st.bw!==pad.coda.bw)){Diario.nota(st.ack===pad.coda.id?'confermato':'turno passato',pad.coda.m.t);pad.coda=null;}
  if(st.bw!==pad.bw){Diario.nota('stato',{bw:st.bw,f:st.phase,k:(st.ui||{}).kind,can:!!(st.ui||{}).can});pad.bw=st.bw;pad.shown=performance.now();pad.sel=-1;pad.sent={};pad.avviso='';pad.segna();
    const u=st.ui||{};if((u.kind==='mc'&&u.can)||(u.kind==='word'&&u.can))try{navigator.vibrate&&navigator.vibrate([40,40,40]);}catch(e){}}
  pad.st=st; pad.tlAt=Date.now();
  if(st.ui&&st.ui.kind==='vf')padVfStart(st.ui);
  else if(pad.vf&&pad.vf.running){clearInterval(pad.vf.T);pad.vf.running=false;}
  if(!same||hadStatus)renderPad();else padTimer();
}
// I server possono perdere un messaggio: il comando si ripete finché il tavolo non conferma, poi il telefono si sblocca da solo
function padSend(m){
  const pad=PAD;if(!pad)return;const id=Math.random().toString(36).slice(2,10),bw=pad.bw,conferme=pad.st&&pad.st.ack!==undefined;
  const manda=()=>pad.bus.publish(pad.base+'/up',Object.assign({pid:pad.pid,bw,id},m));
  Diario.nota('invio',{t:m.t,i:m.i,bw});manda();const c=pad.coda={id,bw,m,n:0};
  if(!conferme&&!/^(ans|buzz|stop)$/.test(m.t)){pad.coda=null;return;} // tavolo con una versione vecchia: si ripete solo ciò che non fa danni
  const T=setInterval(()=>{
    if(PAD!==pad||pad.coda!==c){clearInterval(T);return;}
    if(++c.n<7){Diario.nota('ripeto',{t:m.t,n:c.n});manda();return;}
    clearInterval(T);pad.coda=null;Diario.nota('!persa',{t:m.t,bw});pad.sent={};pad.avviso='Risposta non arrivata: riprova.';renderPad();
  },1100);
}
function padTimer(){
  clearInterval(PAD&&PAD.tmr); if(!PAD||!PAD.st||!PAD.st.tl)return;
  const end=PAD.tlAt+PAD.st.tl*1000;
  const tick=()=>{const el=$('ptmr');if(!el){clearInterval(PAD.tmr);return;}const l=Math.max(0,Math.ceil((end-Date.now())/1000));document.querySelectorAll('.rdc').forEach(e=>e.textContent=l);el.textContent=l+' s';el.classList.toggle('low',l<=5);};
  tick(); PAD.tmr=setInterval(tick,250);
}
function padFine(){ // chi gioca dal telefono con l'app vince i suoi pezzi e vede il banner, una volta per partita
  const u=PAD&&PAD.st&&PAD.st.ui;
  if(!u||u.kind!=='end'){Banner.togli();return;}
  if(CONFIG.soloUnisciti)return;
  if(PAD.premiato!==PAD.st.bw+':'+PAD.st.players.map(p=>p.score)){PAD.premiato=PAD.st.bw+':'+PAD.st.players.map(p=>p.score);PAD.premi=Negozio.guadagna(giuste(u.recap||[],PAD.st.me));
    const ora=Date.now(),h=LS.get('ds_hist',[]),P=PAD.st.players;Storia.salva(ora,P.map(p=>({name:p.name,color:p.color})),u.recap||[]);
    h.unshift({t:ora,mode:PAD.st.mode,p:P.map(p=>[p.name,p.score]),w:u.winners.length===1?P.findIndex(p=>p.name===u.winners[0]):-1});LS.set('ds_hist',h.slice(0,60));saveMem();}
  Banner.mostra();
}
// pulsanti di chi guida la partita sulla TV
function guidaHTML(st){
  const g=st.guida;if(!g)return '';const fine=(st.ui||{}).kind==='end';
  if(g.nome!==undefined)return !fine&&g.nome?`<p class="muted" style="text-align:center">La fa partire ${esc(g.nome)} dal suo telefono.</p>`:'';
  return `<div class="panel guida">${fine?'':`<b>Scegli il gioco</b><div class="seg">${Object.keys(MODES).map(k=>`<button data-guida="gioco" data-m="${k}" class="${k===st.mode?'on':''}">${MODES[k].name}</button>`).join('')}</div>`}
    <button class="btn pri big" data-guida="via" ${fine||g.via?'':'disabled'}>${fine?'Rivincita':'Inizia la partita'}</button>${fine?'<button class="btn" data-guida="sala">Cambia gioco</button>':g.via?'':'<p class="muted">Serve almeno un altro giocatore.</p>'}</div>`;
}
function renderPad(){
  if(!PAD)return;if(Dito.premuto()&&$('answers')){clearTimeout(PAD.rt);PAD.rt=setTimeout(renderPad,60);return;} padFine();
  if(PAD.vf&&PAD.vf.running)return padVfRender();
  const st=PAD.st, gs=$('pgs'), keep=gs?gs.value:'';
  const head=`<div class="bar"><span>${I('telefono')} <b>${esc(PAD.name)}</b> · codice <b style="color:var(--acc2)">${PAD.code}</b></span><span class="timer" id="ptmr"></span></div>`;
  if(!st){app().innerHTML=head+`<div class="panel" style="text-align:center"><h2>${I('clessidra',36)}</h2><p class="muted">${esc(PAD.status||'Collegato. In attesa della sala…')}</p><div class="actions"><button class="btn" id="pback">Cambia codice</button></div></div>`;$('pback').onclick=()=>go('join');return;}
  const me=st.me, u=st.ui||{kind:'wait',text:''};
  const board=`<div class="board mini">${st.players.map((p,i)=>`<div class="pl ${i===me?'on':''} ${p.out?'outp':''} ${(st.active===i||(Array.isArray(st.active)&&st.active.includes(i)))?'act':''}" style="--c:${p.color}"><div class="n">${dot(p)}<span>${esc(p.name)}${i===me?' (tu)':''}</span></div><div class="pts">${fmtN(p.score)}</div></div>`).join('')}</div>`;
  const warn=PAD.status||PAD.avviso?`<p class="msg ko">${esc(PAD.status||PAD.avviso)}</p>`:'';
  const msgx=st.msg?`<div class="msg ${st.msgc||'info'}" id="msg">${esc(st.msg)}</div>`:'';
  let body='';
  const ansList=(can)=>`<div class="answers" id="answers" style="grid-template-columns:1fr">${u.opts.map((t,k)=>{const bad=(u.wrong||[]).includes(k),gone=(u.gone||[]).includes(k);
      return `<button class="ans ${gone?'gone':''} ${bad?'ko':''} ${u.correct===k?'ok':''} ${can&&PAD.sel===k?'sel':''}" data-i="${k}" ${can&&!bad&&!gone&&!PAD.sent.ans?'':'disabled'}><span class="L">${LET[k]}</span><span>${esc(t)}</span></button>`;}).join('')}</div>`;
  if(u.kind==='wait')body=`<div class="panel" style="text-align:center"><p style="font-size:18px;margin:6px 0">${esc(st.phase==='lobby'&&st.guida&&st.guida.nome===undefined?'Sei dentro, e guidi tu!':u.text)}</p><p class="muted" style="margin:0">${esc(st.title)}</p></div>${guidaHTML(st)}`;
  else if(u.kind==='mc'){
    const can=u.can&&!PAD.sent.ans;
    body=`<div class="qbox" style="font-size:18px;min-height:64px">${esc(st.q)}</div>
      ${u.life&&can?`<div class="tools">${[['f',I('forbici')+' 50:50'],['a',I('pubblico')+' Pubblico'],['s',I('cambia')+' Cambia']].map(([k,l])=>`<button class="btn sm" data-life="${k}" ${u.life[k]?'':'disabled'}>${l}</button>`).join('')}</div>`:''}
      ${ansList(can)}
      ${u.aud?`<div class="aud">${[0,1,2,3].map(k=>`<div>${(u.gone||[]).includes(k)?'':(u.aud[k]||0)+'%'}<span class="f" style="height:${((u.gone||[]).includes(k)?0:(u.aud[k]||0))*.8}%"></span><b>${LET[k]}</b></div>`).join('')}</div>`:''}
      ${msgx}
      ${can?`<div class="actions"><button class="btn pri big" id="pok" ${PAD.sel<0?'disabled':''} style="flex:1">Conferma ${PAD.sel>=0?LET[PAD.sel]:''}</button>${u.stop?'<button class="btn" id="pstop">Mi fermo</button>':''}</div>`:PAD.sent.ans?'<p class="msg info">Risposta inviata…</p>':''}`;
  }
  else if(u.kind==='buzz'){
    const can=u.can&&!PAD.sent.buzz;
    body=`<div class="qbox" style="font-size:18px;min-height:64px">${esc(st.q)}</div>${ansList(false)}${msgx}
      <div class="buzzgrid" style="grid-template-columns:1fr"><button class="buzz" id="pbz" style="--c:${st.players[me].color};padding:34px 10px;font-size:26px" ${can?'':'disabled'}>${u.read?I('clessidra')+' <span class="rdc"></span><small>leggi la domanda…</small>':u.done||PAD.sent.buzz?'PRENOTATO ✓':u.tried?'HAI GIÀ PROVATO':esc(u.label||'PRENOTA')}</button></div>`;
    if(u.read)PAD.wasRead=true;else if(PAD.wasRead&&can){PAD.wasRead=false;try{navigator.vibrate&&navigator.vibrate([40,40,40]);}catch(e){}}
  }
  else if(u.kind==='word'){
    body=`<div class="qbox clue" style="font-size:18px">${esc(u.clue)}</div>
      <div class="tiles">${u.tiles.map((ch,k)=>`<div class="tile ${u.state==='win'?'win':u.state==='lose'?((u.rev||[]).includes(k)?'rev':'lose'):((u.rev||[]).includes(k)?'rev':'')}">${esc(ch)}</div>`).join('')}</div>
      ${u.can?`<div class="guess"><input id="pgs" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Scrivi la parola"><button class="btn pri" id="ptry">Prova</button></div>
        <div class="potential">Punti in palio: ${u.pot}</div>
        <div class="actions"><button class="btn" id="phint" ${u.canHint?'':'disabled'}>${I('lente')} Lettera (−15)</button><button class="btn" id="ppass">Passo</button></div>`:''}${msgx}`;
  }
  else if(u.kind==='vf')body=`<div class="panel" style="text-align:center"><p>Hai finito il tuo turno! Punteggio: <b>${PAD.vf?PAD.vf.score:0}</b></p></div>`;
  else if(u.kind==='end'){
    body=`<div class="panel" style="text-align:center"><h2>${u.winners.length>1?'Pari: '+u.winners.map(esc).join(', '):COPPA+' Vince '+esc(u.winners[0])+'!'}</h2>
      <div class="rank">${u.rank.map((x,k)=>`<div><span class="pos">${k+1}</span>${dot(x)}<span class="nm">${esc(x.name)}</span>${x.ok!=null?`<small class="muted">${x.ok}✓ ${x.ko}✗</small>`:''}<b>${fmtN(x.score)}</b></div>`).join('')}</div>${st.guida&&st.guida.nome===undefined?'':`<p class="muted">Aspetta la rivincita dal dispositivo principale.</p>`}</div>${guidaHTML(st)}${PAD.premi?premiHTML(PAD.premi):''}
      ${u.recap&&u.recap.length?`<div class="panel" style="margin-top:12px"><h2>${I('elenco',26)} Le tue domande</h2><div>${recapHTML(u.recap,st.players)}</div></div>`:''}`;
  }
  app().innerHTML=head+warn+board+body+(u.kind==='wait'||u.kind==='end'?'':Diario.link());
  padTimer();
  document.querySelectorAll('#answers .ans').forEach(b=>b.onclick=()=>{if(!u.can||PAD.sent.ans)return;PAD.sel=+b.dataset.i;renderPad();});
  if($('pok'))$('pok').onclick=()=>{if(PAD.sel<0||PAD.sent.ans)return;PAD.sent.ans=true;PAD.avviso='';padSend({t:'ans',i:PAD.sel});renderPad();};
  if($('pstop'))$('pstop').onclick=()=>{PAD.sent.ans=true;padSend({t:'stop'});renderPad();};
  document.querySelectorAll('[data-guida]').forEach(b=>b.onclick=()=>{b.disabled=true;padSend({t:'cmd',c:b.dataset.guida,m:b.dataset.m});});
  document.querySelectorAll('[data-life]').forEach(b=>b.onclick=()=>{padSend({t:'life',k:b.dataset.life});b.disabled=true;});
  if($('pbz'))$('pbz').onclick=()=>{if(PAD.sent.buzz||!u.can)return;PAD.sent.buzz=true;padSend({t:'buzz',rt:Math.round(performance.now()-PAD.shown)});try{navigator.vibrate&&navigator.vibrate(60);}catch(e){}renderPad();};
  if($('pgs')){const g=$('pgs');g.value=keep;g.focus();const send=()=>{const v=g.value.trim();if(!v)return;padSend({t:'guess',text:v});g.value='';};
    $('ptry').onclick=send;g.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();send();}};
    $('phint').onclick=()=>padSend({t:'hint'});$('ppass').onclick=()=>padSend({t:'pass'});}
}
/* vero/falso giocato sul telefono */
function padVfStart(u){
  if(PAD.vf&&PAD.vf.token===u.token)return;
  const cats=new Set(u.cats||[]);
  PAD.vf={token:u.token,ids:Array.isArray(u.ids)?u.ids.map(String):[],ip:0,running:true,score:0,ok:0,ko:0,log:[],used:new Set(),end:Date.now()+u.dur*1000,d:u.diff==='mix'?0:+u.diff,filter:x=>!cats.size||cats.has(x.c)};
  {const v=PAD.vf;v.map=new Map(BQ.map(x=>[x.id,x]));
   if(v.ids.length&&v.ids.every(id=>v.map.has(id)))padVfNext();
   else{const ask=()=>{if(!PAD||PAD.vf!==v||!v.running||v.cur){clearInterval(v.askT);return;}PAD.bus.publish(PAD.base+'/up',{t:'vfq',pid:PAD.pid,bw:v.token});};v.askT=setInterval(ask,1500);ask();}}
  PAD.vf.T=setInterval(()=>{if(!PAD||!PAD.vf)return;const l=Math.max(0,Math.ceil((PAD.vf.end-Date.now())/1000));const el=$('ptmr');if(el){el.textContent=l+' s';el.classList.toggle('low',l<=5);}
    if(l<=0){clearInterval(PAD.vf.T);PAD.vf.running=false;padVfSend(true);renderPad();}},250);
}
function padVfNext(){const v=PAD.vf;
  let q=null;while(!q&&v.ip<v.ids.length){const c=v.map.get(v.ids[v.ip++]);if(c&&!v.used.has(c.id)){q=c;v.used.add(c.id);}}
  if(!q){v.used.clear();v.ip=0;v.ids=shuffle([...v.ids]);q=v.map.get(v.ids[v.ip++]);v.used.add(q.id);}const truth=rnd(2)===1;v.cur={q,truth,shown:truth?q.a[0]:q.a[1+rnd(3)]};v.busy=false;}
function padVfSend(done){const v=PAD.vf;const m={t:'vf',pid:PAD.pid,bw:v.token,score:v.score,ok:v.ok,ko:v.ko,log:v.log.slice(-120),done:!!done};PAD.bus.publish(PAD.base+'/up',m);
  if(done){setTimeout(()=>{if(PAD)PAD.bus.publish(PAD.base+'/up',Object.assign({},m));},1200);setTimeout(()=>{if(PAD)PAD.bus.publish(PAD.base+'/up',Object.assign({},m));},2600);}}
function padVfRender(){
  const v=PAD.vf;
  if(!v.cur){app().innerHTML='<div class="panel" style="text-align:center"><p class="muted">Carico le domande…</p></div>';return;}
  app().innerHTML=`<div class="bar"><span>${I('vf')} <b>${esc(PAD.name)}</b> · ${v.ok}✓ ${v.ko}✗ · <b style="color:var(--txt)">${v.score} pt</b></span><span class="timer" id="ptmr"></span></div>
    <div class="qbox ${v.flash||''}" style="flex-direction:column"><div>${esc(v.cur.q.q)}</div><div class="vfans">→ ${esc(v.cur.shown)}</div></div>
    <div class="vfbtns"><button class="f" id="vff">${I('chiudi')} Falso</button><button class="v" id="vfv">${I('ok')} Vero</button></div>
    <div class="msg ${v.mc||''}" id="msg">${esc(v.m||'')}</div>`;
  const ans=val=>{if(v.busy||!v.running)return;v.busy=true;const good=val===v.cur.truth;
    if(good){v.score++;v.ok++;}else{v.score--;v.ko++;}
    v.log.push({id:v.cur.q.id,q:v.cur.q.q,shown:v.cur.shown,truth:v.cur.truth,correct:v.cur.q.a[0],ans:val,ok:good,cat:v.cur.q.c});
    v.m=good?'Giusto! +1':`Sbagliato −1 · era: ${v.cur.q.a[0]}`;v.mc=good?'ok':'ko';v.flash=good?'flash-ok':'flash-ko';sfx(good?'ok':'ko');padVfSend(false);padVfRender();
    setTimeout(()=>{if(PAD&&PAD.vf===v&&v.running){v.flash='';padVfNext();padVfRender();}},good?250:900);};
  $('vff').onclick=()=>ans(false);$('vfv').onclick=()=>ans(true);
}
window.addEventListener('keydown',e=>{if(view==='pad'&&PAD&&PAD.vf&&PAD.vf.running){if(e.key==='ArrowLeft'||e.key.toUpperCase()==='F')$('vff')&&$('vff').click();if(e.key==='ArrowRight'||e.key.toUpperCase()==='V')$('vfv')&&$('vfv').click();}});

/* ================== OPZIONI ================== */
function renderSettings(){
  const sound=LS.get('ds_sound',true);
  app().innerHTML=`<div class="panel">
    <h2>${I('opzioni',28)} Opzioni</h2>
    ${Aggiorna.fascia()}
    <div class="setrow"><div class="t"><small>Nickname</small><b style="font-size:19px">${esc(mioNome())}</b></div><button class="btn sm" id="snick">Cambia</button></div>
    ${window.Nativo&&Profilo.gg.attivo?`<div class="setrow"><div class="t"><b>Google Play Giochi</b><small>${Profilo.gg.entrato?`Connesso${Profilo.gg.nome?' come '+esc(Profilo.gg.nome):''}. Pezzi e nickname sono salvati nel tuo account`:'Accedi per ritrovare pezzi e nickname se cambi telefono'}</small></div>${Profilo.gg.entrato?I('ok',26):'<button class="btn sm" id="sgg">Accedi</button>'}</div>`:''}
    ${CONFIG.web?'<div class="setrow"><div class="t"><b>Stai giocando dal browser</b><small>Ci sono '+fmtN(BQ.length)+' domande e tutte le modalità. I pacchetti con le altre domande sono nell’app per Android</small></div></div>':`<button class="shopcta" id="sshop">${I('pacchetti',34)}<span><b>Pacchetti di domande</b><small>${Negozio.tutto()?'Li hai aperti tutti':`${CONFIG.pacchetti.filter(p=>Negozio.ha(p.id)).length} completi su ${CONFIG.pacchetti.length}. Si aprono giocando`}</small></span>${I('avanti')}</button>`}
    <div class="setrow"><div class="t"><b>Gioca sulla TV</b><small>Come usare uno schermo grande con i telefoni</small></div><button class="btn sm" id="stv">Come si fa</button></div>
    <div class="setrow"><div class="t"><b>${CONFIG.web?'Invita qualcuno':'Amici con iPhone?'}</b><small>${CONFIG.web?'Il gioco si apre da iPhone, Android e computer':'Giocano dal browser, senza installare nulla, anche online contro di te'}</small></div><button class="btn sm" id="slink">Manda il link</button></div>
    ${CONFIG.beta&&!CONFIG.web?`<div class="setrow"><div class="t"><b>Versione alfa e premium</b><small>Cosa è gratis adesso e cosa sarà a pagamento</small></div><button class="btn sm" id="sinfo">Leggi</button></div>`:''}
    <div class="setrow"><div class="t"><b>Suoni</b><small>Effetti per risposte giuste, sbagliate e prenotazioni</small></div><button class="btn sm" id="snd">${sound?I('audio')+' Attivi':I('muto')+' Disattivati'}</button></div>
    ${navigator.vibrate?`<div class="setrow"><div class="t"><b>Vibrazione</b><small>Quando rispondi e quando tocchi le figure</small></div><button class="btn sm" id="svib">${LS.get('ds_vibra',true)?I('ok')+' Attiva':I('chiudi')+' Disattivata'}</button></div>`:''}
    <div class="setrow"><div class="t"><b>Animazioni</b><small>Figure in movimento nella scelta del gioco e reazioni alle risposte</small></div><button class="btn sm" id="sani">${LS.get('ds_anim',true)?I('ok')+' Attive':I('chiudi')+' Disattivate'}</button></div>
    <div class="setrow"><div class="t"><b>Domande già viste</b><small>Il gioco evita di riproporle finché non le hai viste tutte (<span id="seencnt">${fmtN(seen.size)}</span> finora su ${fmtN(playQ().length+BW.length)})</small></div><button class="btn sm" id="sseen">Azzera</button></div>
    <div class="setrow" style="flex-wrap:wrap"><div class="t"><b>Backup</b><small>Salva su file i tuoi pacchetti, lo storico e le impostazioni, o ripristinali su un altro dispositivo</small></div>
      <div style="display:flex;gap:6px"><button class="btn sm" id="sexp">Scarica backup</button><label class="btn sm" style="cursor:pointer">Ripristina<input type="file" id="simp" accept=".json" class="hidden"></label></div></div>
    ${CONFIG.beta?'':`<div class="setrow"><div class="t"><b>Le tue domande</b><small>${Negozio.premium()?'Aggiungi pacchetti scritti da te':'Scrivi e gioca le tue domande: incluso in Tutto il Sapere'}</small></div><button class="btn sm" id="sbank">${Negozio.premium()?'Apri':I('lucchetto')+' Sblocca'}</button></div>
    <div class="setrow"><div class="t"><b>Acquisti</b><small>Se hai cambiato telefono, ritrovi i pacchetti comprati con lo stesso account Google Play. Non serve registrarsi</small></div><button class="btn sm" id="sres">Ripristina acquisti</button></div>`}
    <div class="setrow"><div class="t"><b>Segnala un problema</b><small>Se qualcosa si blocca, invia cosa è successo</small></div><button class="btn sm" data-problema>Segnala</button></div>
    <div class="setrow"><div class="t"><b>Privacy</b><small>${CONFIG.beta?'Quali dati usa il gioco':'Quali dati usa il gioco e quali la pubblicità'}</small></div><a class="btn sm" style="text-decoration:none;color:inherit" target="_blank" rel="noopener" href="${CONFIG.paginaPrivacy}">Leggi</a></div>
    ${window.Nativo&&!CONFIG.beta&&!Negozio.premium()?'<div class="setrow"><div class="t"><b>Scelte sulla pubblicità</b><small>Cambia il consenso dato per gli annunci</small></div><button class="btn sm" id="sads">Modifica</button></div>':''}
    ${window.renderDev?`<button class="btn sm" id="sver">Area sviluppatore</button>`:''}
    <p class="muted" style="font-size:14px">Versione ${CONFIG.versione}${CONFIG.beta?' alfa':''}${CONFIG.finto?' · acquisti finti':''}</p>
    <p class="muted" id="smsg" style="min-height:20px"></p>
    <p class="muted" style="font-size:13px">${CONFIG.web?'Serve internet per aprire la pagina,':'Il gioco funziona anche offline. Serve internet solo'} per le sfide online${CONFIG.beta?' e':','} per collegare altri telefoni${CONFIG.beta?'':' e per gli acquisti'}.</p>
  </div>`;
  const sm=t=>{$('smsg').textContent=t;};
  $('snd').onclick=()=>{LS.set('ds_sound',!LS.get('ds_sound',true));renderSettings();sfx('ok');};
  if($('svib'))$('svib').onclick=()=>{LS.set('ds_vibra',!LS.get('ds_vibra',true));renderSettings();Vivo.vibra(30);};
  $('sani').onclick=()=>{LS.set('ds_anim',!LS.get('ds_anim',true));renderSettings();};
  $('sseen').onclick=()=>{seen=new Set();LS.set('ds_rst',Date.now());saveMem();renderSettings();sm('Fatto: tutte le domande tornano disponibili.');};
  if(window.renderDev)$('sver').onclick=()=>go('dev');
  if($('sinfo'))$('sinfo').onclick=()=>go('info');
  if($('sshop'))$('sshop').onclick=()=>go('shop');$('stv').onclick=()=>go('tv');$('slink').onclick=()=>Schermo.manda($('slink'));$('snick').onclick=()=>go('nick');
  if($('sgg'))$('sgg').onclick=()=>Profilo.giochi(true).then(()=>{if(view==='settings')renderSettings();}).catch(()=>sm('Accesso a Play Giochi non riuscito.'));
  if($('sads'))$('sads').onclick=()=>Nativo.sceltePubblicita().catch(()=>sm('Al momento non ci sono scelte da modificare.'));
  if($('sbank'))$('sbank').onclick=()=>go('bank');
  if($('sres'))$('sres').onclick=async()=>{sm('Controllo gli acquisti…');sm(await Negozio.ripristina());};
  $('sexp').onclick=async()=>{
    const data={app:'duello-del-sapere',v:1,pezzi:Negozio.vinti,date:new Date().toISOString(),packs,hist:LS.get('ds_hist',[]),partite:Storia.tutte(),seen:[...seen],names:LS.get('ds_names',null),setups:Object.fromEntries(Object.keys(MODES).map(m=>[m,LS.get('ds_setup_'+m,null)]))};
    const nome='duello-del-sapere-backup-'+new Date().toISOString().slice(0,10)+'.json';
    if(window.Nativo){try{await Nativo.condividiFile(nome,JSON.stringify(data));sm('Backup pronto.');}catch(e){sm('Backup annullato.');}return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    a.download=nome;document.body.appendChild(a);a.click();a.remove();sm('Backup scaricato.');
  };
  $('simp').onchange=async e=>{
    try{const d=JSON.parse(await e.target.files[0].text());if(d.app!=='duello-del-sapere')throw 0;
      const ids=new Set(packs.map(p=>p.id));(d.packs||[]).forEach(p=>{if(!ids.has(p.id))packs.push(p);});savePacksLocal();
      if(d.hist){const h=LS.get('ds_hist',[]);const ts=new Set(h.map(x=>x.t));LS.set('ds_hist',h.concat(d.hist.filter(x=>!ts.has(x.t))).sort((a,b)=>b.t-a.t).slice(0,60));}
      Storia.unisci(d.partite);Negozio.unisciVinti(d.pezzi);
      if(Array.isArray(d.seen)){d.seen.forEach(id=>seen.add(id));}saveMem();
      if(d.names)LS.set('ds_names',d.names);
      sm(`Ripristinato: ${(d.packs||[]).length} pacchetti.`);}catch(err){sm('File non valido.');}
  };
}

/* ================== STORICO ================== */
// domande e risposte delle ultime 40 partite, su questo telefono; se lo spazio finisce si tolgono le più vecchie
const Storia={
  tutte(){return LS.get('ds_partite',{});},
  scrivi(o){let K=Object.keys(o).sort((a,b)=>b-a).slice(0,40);for(;;){const s=JSON.stringify(Object.fromEntries(K.map(k=>[k,o[k]])));try{if(s.length<1500000){localStorage.setItem('ds_partite',s);return;}}catch(e){}if(!K.length)return;K=K.slice(0,Math.floor(K.length*.7));}},
  salva(t,g,h){if(CONFIG.soloUnisciti||!h.length)return;const o=this.tutte();o[t]={g,h};this.scrivi(o);},
  unisci(x){if(x&&typeof x==='object')this.scrivi({...x,...this.tutte()});},
  svuota(){LS.set('ds_partite',{});}
};
const giornoOra=t=>{const d=new Date(t),o=new Date(),g=d.toDateString()===o.toDateString()?'Oggi':new Date(o-864e5).toDateString()===d.toDateString()?'Ieri':d.toLocaleDateString('it-IT',{day:'numeric',month:'short',...(d.getFullYear()===o.getFullYear()?{}:{year:'numeric'})});return `${g}, ${d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}`;};
// «Online · Quiz a punti» oppure la chiave della modalità
function modoDi(m){const k=MODES[m]?m:Object.keys(MODES).find(x=>String(m).endsWith(MODES[x].name))||'buzzer';return {k,nome:MODES[m]?MODES[m].name:MODES[k]&&String(m).endsWith(MODES[k].name)?MODES[k].name:String(m),dove:/^Online/.test(m)?'online':/^Robot/.test(m)?'contro il robot':''};}
function renderHistory(){
  const h=LS.get('ds_hist',[]);
  const wins={}; h.forEach(g=>{if(g.w>=0&&g.p[g.w]){const n=g.p[g.w][0];wins[n]=(wins[n]||0)+1;}});
  const top=Object.entries(wins).sort((x,y)=>y[1]-x[1]).slice(0,10);
  app().innerHTML=`<div class="panel"><h2>${I('coppa',28)} Classifica e storico</h2>
    ${h.length?`${top.length?`<div class="rank">${top.map(([n,v],i)=>`<div class="${i?'':'w'}"><span class="pos">${i+1}</span><span class="nm">${esc(n)}</span><b>${v===1?'1 vittoria':v+' vittorie'}</b></div>`).join('')}</div>`:''}
    <h3 class="ptit">Partite giocate</h3><p class="muted" style="margin:0 0 10px">Tocca una partita per rivedere domande e risposte.</p>
    <div class="plista">${h.map(g=>{const m=modoDi(g.mode);return `<button data-p="${+g.t}" style="--m:${TINTE[m.k][0]};--mb:${TINTE[m.k][1]}"><span class="oic">${I3(m.k,54)}</span><span class="ot"><b>${esc(m.nome)}</b><small>${giornoOra(g.t)}${m.dove?', '+m.dove:''}</small><span class="ris">${g.p.map((x,i)=>`<span class="${g.w===i?'v':''}">${esc(x[0])} ${fmtN(x[1])}</span>`).join('')}</span></span>${I('avanti')}</button>`;}).join('')}</div>
    <div class="actions"><button class="btn danger sm" id="clr">Cancella storico</button></div>`
    :'<p class="muted">Ancora nessuna partita giocata su questo dispositivo.</p>'}</div>`;
  app().querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>go('partita',+b.dataset.p));
  if($('clr'))$('clr').onclick=()=>{LS.set('ds_hist',[]);LS.set('ds_hrst',Date.now());Storia.svuota();saveMem();renderHistory();};
}
function renderPartita(t){
  const g=LS.get('ds_hist',[]).find(x=>x.t===t);if(!g)return go('history');
  const d=Storia.tutte()[t],m=modoDi(g.mode);tinta(m.k);
  app().innerHTML=`<button class="back" id="bk">${I('indietro')} Classifica e storico</button><div class="panel"><h2>${I3(m.k,54)} ${esc(m.nome)}</h2><p class="muted" style="margin:0">${giornoOra(g.t)}${m.dove?', '+m.dove:''}</p>
    <div class="rank">${g.p.map((x,i)=>({x,i})).sort((a,b)=>b.x[1]-a.x[1]).map(({x,i},k)=>`<div class="${g.w===i?'w':''}"><span class="pos">${k+1}</span><span class="nm">${esc(x[0])}</span><b>${fmtN(x[1])}</b></div>`).join('')}</div></div>
    ${d&&d.h&&d.h.length?recapBlock(d.h,d.g,'rcs'):'<div class="panel" style="margin-top:14px"><p class="muted" style="margin:0">Le domande di questa partita non ci sono: si salvano dalla versione 1.3.0, per le ultime 40 partite.</p></div>'}`;
  $('bk').onclick=()=>go('history');if(d&&d.h&&d.h.length)wireRecap(d.h,d.g,'rcs');
}

/* ================== LE MIE DOMANDE ================== */
let bankTab='imp';
function renderBank(tab){
  if(tab)bankTab=tab;
  const t=bankTab;
  app().innerHTML=`<div class="panel">
    <button class="back" id="bk">${I('indietro')} Opzioni</button><h2>${I('libri',28)} Le tue domande</h2>
    <p class="muted" style="margin-top:0">Hai ${fmtN(playQ().length)} domande e ${fmtN(BW.length)} parole. Qui aggiungi le tue: entrano nel gioco come categoria ★ e puoi attivarle o disattivarle.</p>
    <div class="tabs"><button data-t="imp" class="${t==='imp'?'on':''}">Aggiungi un pacchetto</button><button data-t="list" class="${t==='list'?'on':''}">I miei pacchetti (${packs.length})</button></div>
    <div id="tabc"></div></div>`;
  $('bk').onclick=()=>go('settings');
  app().querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>renderBank(b.dataset.t));
  ({imp:bankImp,list:bankList})[t]();
}
function parseItems(text,type){
  let data=null;
  try{const s=text.indexOf('['),e=text.lastIndexOf(']');data=JSON.parse(text.slice(s,e+1));}catch(err){}
  if(!Array.isArray(data))return parsePipe(text,type);
  const out=[];
  data.forEach(o=>{
    const d=[1,2,3].includes(+o.d)?+o.d:2;
    if(type==='q'){
      const a=[o.giusta||o.correct,...(o.sbagliate||o.wrong||[])].map(x=>String(x||'').trim());
      if(o.q&&a.length===4&&a.every(Boolean)&&new Set(a.map(x=>x.toLowerCase())).size===4)out.push({d,q:String(o.q).trim(),a});
    }else{
      const w=norm(o.parola||o.word||''),clue=String(o.indizio||o.clue||'').trim();
      if(w.length>=3&&w.length<=18&&clue&&!norm(clue).includes(w))out.push({d,w,clue});
    }
  });
  return out;
}
function parsePipe(text,type){
  const out=[];
  text.split(/\r?\n/).forEach(l=>{
    l=l.trim(); if(!l||l.startsWith('#'))return;
    const p=l.split('|').map(s=>s.trim());
    if(type==='q'&&p.length===6&&/^[123]$/.test(p[0])&&new Set(p.slice(2).map(x=>x.toLowerCase())).size===4)out.push({d:+p[0],q:p[1],a:p.slice(2)});
    if(type==='w'&&p.length===3&&/^[123]$/.test(p[0])&&norm(p[1]).length>=3)out.push({d:+p[0],w:norm(p[1]),clue:p[2]});
  });
  return out;
}
function previewHTML(p){
  return `<ol class="preview">${p.items.slice(0,60).map(it=>p.type==='q'
    ?`<li>${esc(it.q)} <span class="muted">→ <b style="color:#86efac">${esc(it.a[0])}</b> · ${DLAB[it.d]}</span></li>`
    :`<li><b style="color:#86efac">${esc(it.w)}</b> <span class="muted">· ${esc(it.clue)} · ${DLAB[it.d]}</span></li>`).join('')}</ol>`;
}
function bankImp(){
  $('tabc').innerHTML=`
    <p class="muted" style="margin-top:0">Incolla un pacchetto di domande oppure carica un file .txt. Una riga per voce:</p>
    <p class="muted"><span class="kbd">difficoltà|domanda|giusta|sbagliata|sbagliata|sbagliata</span> per le domande<br><span class="kbd">difficoltà|PAROLA|indizio</span> per le parole · difficoltà = 1, 2 o 3. Va bene anche il formato JSON.</p>
    <div class="row"><div class="f"><label>Nome del pacchetto</label><input id="in" placeholder="Es. Antica Roma"></div>
    <div class="f"><label>Tipo</label><select id="ity"><option value="q">Domande a 4 risposte</option><option value="w">Parole con indizio</option></select></div></div>
    <div class="f"><label>Contenuto <span class="muted">· oppure</span> <input type="file" id="ifile" accept=".txt,.json,.csv" style="font-size:12px;padding:4px;border:none;background:none"></label><textarea id="itx" placeholder="2|Chi fondò Roma secondo la leggenda?|Romolo|Remo|Enea|Numa Pompilio"></textarea></div>
    <div class="actions" style="justify-content:flex-start"><button class="btn pri" id="ido">Importa</button><span class="muted" id="ist"></span></div><div id="iout"></div>`;
  $('ifile').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('itx').value=await f.text();if(!$('in').value)$('in').value=f.name.replace(/\.[^.]+$/,'');$('itx').oninput();};
  $('itx').oninput=()=>{const v=$('itx').value;const lines=v.split('\n').filter(l=>l.includes('|'));if(lines.length&&lines[0].split('|').length===3)$('ity').value='w';else if(lines.length&&lines[0].split('|').length===6)$('ity').value='q';if(/"parola"/.test(v))$('ity').value='w';if(/"giusta"/.test(v))$('ity').value='q';};
  $('ido').onclick=async()=>{
    const type=$('ity').value, items=parseItems($('itx').value,type);
    if(!items.length){$('ist').textContent='Nessuna voce valida trovata: controlla il formato.';return;}
    const name=$('in').value.trim()||('Pacchetto '+new Date().toLocaleDateString('it-IT'));
    const p={id:'p'+Date.now().toString(36)+rnd(1e6).toString(36),name,type,active:true,created:Date.now(),items};
    packs.unshift(p); await savePack(p);
    $('ist').textContent=`Importate ${items.length} voci in ★ ${name}.`; $('iout').innerHTML=previewHTML(p); $('itx').value='';
  };
}
function bankList(){
  const c=$('tabc');
  if(!packs.length){c.innerHTML='<p class="muted">Nessun pacchetto ancora. Incollane uno dalla scheda accanto.</p>';return;}
  c.innerHTML=`<div class="packs">${packs.map(p=>`<div class="pack">
    <div class="grow"><b>★ ${esc(p.name)}</b><small>${p.items.length} ${p.type==='q'?'domande':'parole'} · ${new Date(p.created).toLocaleDateString('it-IT')}</small></div>
    <button class="btn sm" data-a="tog" data-id="${p.id}">${p.active?'✓ Attivo':'Disattivo'}</button>
    <button class="btn sm" data-a="see" data-id="${p.id}">Vedi</button>
    <button class="btn sm" data-a="cp" data-id="${p.id}">Copia</button>
    <button class="btn sm danger" data-a="del" data-id="${p.id}">Elimina</button></div>`).join('')}</div><div id="pview"></div>`;
  c.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{
    const p=packs.find(x=>x.id===b.dataset.id); if(!p)return;
    if(b.dataset.a==='tog'){p.active=!p.active;await savePack(p);bankList();}
    if(b.dataset.a==='see'){$('pview').innerHTML=`<h3>★ ${esc(p.name)}</h3>`+previewHTML(p);}
    if(b.dataset.a==='del'){
      if(b.dataset.sure){await deletePack(p);renderBank('list');}
      else{b.dataset.sure=1;b.textContent='Sicuro?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Elimina';}},3000);}
    }
    if(b.dataset.a==='cp'){
      const txt=p.items.map(it=>p.type==='q'?[it.d,it.q,...it.a].join('|'):[it.d,it.w,it.clue].join('|')).join('\n');
      try{await navigator.clipboard.writeText(txt);b.textContent='Copiato!';}catch(e){$('pview').innerHTML=`<div class="f"><label>Seleziona e copia</label><textarea readonly>${esc(txt)}</textarea></div>`;}
    }
  });
}

restoreMem();
document.addEventListener('keydown',e=>{
  if(!ovOpen())return;
  if(e.key==='Enter'){e.preventDefault();const b=$('ovc').querySelector('.btn.pri');if(b)b.click();}
  e.stopPropagation();
},true);
(()=>{const j=new URLSearchParams(location.search).get('join');if(j){window._join=j.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);history.replaceState(null,'',location.pathname);go('join',j.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4));}else go('home');})();
window.tornaHome=()=>{if(view==='partita'){go('history');return true;}if(view==='online'&&Online.modo&&!Online.fase){go('online');return true;}if(view==='home'||view==='benvenuto')return false;go(view==='bank'||view==='shop'||view==='nick'||view==='dev'||view==='info'&&!Alfa.daVedere()?'settings':'home');return true;};
Negozio.avvia();
if(typeof Profilo!=='undefined')addEventListener('load',()=>Profilo.avvia());
