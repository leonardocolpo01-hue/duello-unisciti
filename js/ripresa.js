/* ================== RIPRESA: chiudere l'app e tornare nella stessa partita ==================
   A ogni domanda si salva il minimo per ricominciare da lì. Il salvataggio si cancella quando la partita finisce o si esce apposta. */
const Ripresa={
  d:_ls('ds_ripresa',null), pronta:false,
  salva(o){this.d={...o,t:Date.now()};try{localStorage.setItem('ds_ripresa',JSON.stringify(this.d));}catch(e){}},
  togli(){if(!this.pronta)return;this.d=null;try{localStorage.removeItem('ds_ripresa');}catch(e){}},
  /* ---- partita sul tavolo (da soli o in gruppo): si riparte dalla domanda in corso, o dalla prossima se era già chiusa ---- */
  foto(poi){
    if(!G||!ROOM)return;const g={};Object.entries(G).forEach(([k,v])=>{if(typeof v!=='function'&&!['mc','bz','w','vf','P','S','used','_ri','autoT','active'].includes(k))g[k]=v;});
    this.salva({tipo:'tavolo',poi,mode:G.mode,S:G.S,solo:ROOM.solo,tv:ROOM.tv,P:G.P,g,used:[...G.used],code:ROOM.net?ROOM.net.code:''});
  },
  scelta(id){if(this.d&&this.d.tipo==='tavolo'&&G&&G.mode!=='vf')this.salva({...this.d,id,P:G.P});},
  aggancia(){['ask','localIntro','remoteRun'].forEach(k=>{const f=G[k];if(typeof f==='function')G[k]=function(){if(!(k==='localIntro'&&G.li>=G.loc.length))Ripresa.foto(k);return f.apply(G,arguments);};});},
  tavolo(r){
    cleanupOnline();ROOM={mode:r.mode,solo:r.solo,tv:r.tv,players:r.P,net:null,S:r.S};r.P.forEach(p=>{if(p.remote){p.online=false;p.seen=0;}});
    Schermo.tv(r.tv);setInGame(true);view='game';tinta(r.mode);
    G={mode:r.mode,S:r.S,P:r.P,catF:x=>!r.S.cats.length||r.S.cats.includes(x.c)};
    Object.assign(G,MODEDEF[r.mode](),r.g,{used:new Set(r.used),active:null,bw:(r.g.bw||0)+100,_ri:r.poi==='ask'?r.id:null});
    this.aggancia();if(r.code)netOpen(r.code);G[r.poi]();window.scrollTo(0,0);
  },
  /* ---- all'avvio ---- */
  avvia(){
    const r=this.d;this.pronta=true;if(!r||!r.tipo)return;const min=(Date.now()-r.t)/60000,j=window._join||'';
    if(j&&!(r.tipo==='telefono'&&r.code===j))return;
    if(CONFIG.soloUnisciti&&r.tipo!=='telefono'){this.togli();return;}
    if(r.tipo!=='telefono'&&!Profilo.nick())return;
    Diario.nota('rientro',{tipo:r.tipo,min:Math.round(min)});
    try{
      if(r.tipo==='telefono'&&min<45){startPad(r.code,r.name,r.pid);return;}
      if(r.tipo==='online'&&min<15){Online.riprendi(r);return;}
      if(r.tipo==='tavolo'&&r.code&&min<15){this.tavolo(r);return;}
      if((r.tipo==='tavolo'||r.tipo==='robot')&&min<1440)return this.chiedi(r);
    }catch(e){Diario.nota('!errore','rientro: '+String(e&&e.message).slice(0,120));go('home');}
    this.togli();
  },
  chiedi(r){
    const m=MODES[r.tipo==='robot'?r.modo:r.mode].name;
    overlay(`<h2>Hai una partita in sospeso</h2><p class="muted">${m}${r.tipo==='robot'?', contro il robot':''}</p><div class="actions"><button class="btn pri big" id="rsi">Riprendi</button><button class="btn big" id="rno">Lasciala</button></div>`);
    $('rsi').onclick=()=>{closeOv();try{r.tipo==='robot'?Online.riprendiRobot(r):this.tavolo(r);}catch(e){Diario.nota('!errore','ripresa: '+String(e&&e.message).slice(0,120));go('home');}};
    $('rno').onclick=()=>{closeOv();this.togli();};
  }
};
addEventListener('load',()=>Ripresa.avvia());
// app in secondo piano: il tempo della domanda si ferma e riparte al ritorno (non nelle sfide online, dove vale per tutti e due)
let _pausa=0,_pausaCb=null;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(view==='game'&&T.end){_pausa=Math.max(3000,T.end-Date.now());_pausaCb=T.cb;tStop();}}
  else if(_pausa){const s=_pausa/1000,cb=_pausaCb;_pausa=0;_pausaCb=null;if(view==='game'&&G&&!T.end)tStart(s,cb);}
});
