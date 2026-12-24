/* ================== REGOLE DELLA SFIDA ONLINE ==================
   Solo calcoli, niente schermo e niente rete: i due telefoni partono dallo stesso numero (seme),
   ricavano le stesse domande e dalle stesse risposte arrivano allo stesso punteggio. */
const Duello={
  TEMPO:15, VITTORIA:5, MASSIMO:15, PAUSA:2800,
  LIV:[1,1,2,1,2,2,1,2,3,2,2,3,2,3,3],
  caso(seme){let s=seme>>>0;return n=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return Math.floor(((t^(t>>>14))>>>0)/4294967296*n);};},
  domande(seme,BQ,LIV=this.LIV){
    const r=this.caso(seme),per={1:[],2:[],3:[]},cat=[...new Set(BQ.map(q=>q.c))];BQ.forEach(q=>per[q.d].push(q));
    const usate=new Set();let giro=[];
    return LIV.map(d=>{
      if(!giro.length)giro=cat.slice(); // le materie si alternano
      const c=giro.splice(r(giro.length),1)[0];let L=per[d].filter(q=>q.c===c&&!usate.has(q.id));if(!L.length)L=per[d].filter(q=>!usate.has(q.id));
      const q=L[r(L.length)];usate.add(q.id);
      const o=[0,1,2,3];for(let i=3;i>0;i--){const j=r(i+1);[o[i],o[j]]=[o[j],o[i]];}
      return {q:q.q,c:q.c,d:q.d,id:q.id,opts:o.map(k=>q.a[k]),giusta:o.indexOf(0)};
    });
  },
  // chi prende il punto: il più veloce tra chi ha risposto giusto
  punto(dom,r){const v=['a','b'].filter(x=>r&&r[x]&&r[x].k===dom.giusta).sort((x,y)=>r[x].ms-r[y].ms||(x<y?-1:1));return v[0]||null;},
  chiusa(dom,r,passati){return !!(r&&r.a&&r.b)||!!this.punto(dom,r)||passati>this.TEMPO*1000+700;},
  punti(D,R,fino){const p={a:0,b:0};for(let i=0;i<fino;i++){const v=this.punto(D[i],(R||{})[i]);if(v)p[v]++;}return p;},
  // vincitore dopo «fatte» domande concluse: 'a', 'b', 'pari' oppure null se si continua
  esito(D,R,fatte){const p=this.punti(D,R,fatte);if(p.a>=this.VITTORIA)return 'a';if(p.b>=this.VITTORIA)return 'b';return fatte>=this.MASSIMO?(p.a>p.b?'a':p.b>p.a?'b':'pari'):null;}
};
/* Soprannomi composti dall'app: online viaggia solo un numero, quindi nessuno può scrivere parole offensive */
const Nomi={
  A:['Volpe','Tigre','Lince','Aquila','Balena','Pantera','Gazzella','Civetta','Tartaruga','Farfalla','Lontra','Giraffa','Zebra','Medusa','Lucertola','Marmotta','Rondine','Foca','Formica','Cicogna','Lepre','Orca','Iguana','Coccinella','Scimmia'],
  B:['curiosa','veloce','geniale','sognante','audace','elegante','testarda','stellare','misteriosa','allegra','astuta','instancabile','silenziosa','brillante','spericolata','gentile','distratta','leggendaria','cosmica','golosa'],
  nuovo(){return Math.floor(Math.random()*25)*10000+Math.floor(Math.random()*20)*100+10+Math.floor(Math.random()*90);},
  testo(n){n=Math.max(0,Math.floor(+n||0));return `${this.A[Math.floor(n/10000)%25]} ${this.B[Math.floor(n/100)%100%20]} ${n%100}`;}
};
/* ================== UNA GARA PER OGNI MODALITÀ ==================
   Stessa domanda per tutti e due, nello stesso momento. In rete viaggiano solo k (0-3) e ms (0-20000):
   k = risposta scelta; vero o falso: 1 vero, 0 falso; parola: lettere scoperte (0-2) se indovinata, 3 se passa. */
const _gara={
  scala:1,
  mc(seme,BQ,LIV){return Duello.domande(seme,BQ,LIV).map(d=>({...d,tipo:'mc'}));},
  ok(d,r,x){return !!(r&&r[x]&&r[x].k===d.giusta);},
  chiusa(d,r,passati){return !!(r&&r.a&&r.b)||passati>this.TEMPO*1000+700;},
  punti(D,R,fino){const p={a:0,b:0};for(let i=0;i<fino;i++){const g=this.guadagni(D[i],(R||{})[i]);p.a+=g.a;p.b+=g.b;}return p;},
  esito(D,R,fatte){if(fatte<this.MASSIMO)return null;const p=this.punti(D,R,fatte);return p.a>p.b?'a':p.b>p.a?'b':'pari';}
};
const Gare={
  buzzer:{..._gara,TEMPO:Duello.TEMPO,PAUSA:Duello.PAUSA,MASSIMO:Duello.MASSIMO,
    regola:'Il punto va a chi risponde giusto per primo. Se sbagli, può rispondere solo l’altro. Vince chi arriva a 5.',
    domande(s,BQ){return this.mc(s,BQ);},
    guadagni(d,r){const v=Duello.punto(d,r);return {a:v==='a'?1:0,b:v==='b'?1:0};},
    chiusa(d,r,p){return Duello.chiusa(d,r,p);},esito(D,R,f){return Duello.esito(D,R,f);}},
  quiz:{..._gara,TEMPO:20,PAUSA:2800,MASSIMO:10,
    regola:'10 domande, rispondete tutti e due. Una risposta giusta vale 10, 20 o 30 punti, e la metà in più se l’altro sbaglia.',
    domande(s,BQ){return this.mc(s,BQ,[1,1,1,2,2,2,2,3,3,3]);},
    guadagni(d,r){const a=this.ok(d,r,'a'),b=this.ok(d,r,'b'),v=x=>d.d*(x?10:15);return {a:a?v(b):0,b:b?v(a):0};}},
  scalata:{..._gara,TEMPO:20,PAUSA:2800,MASSIMO:15,
    regola:'15 gradini sempre più difficili, salite insieme. Se sbaglia uno solo, vince l’altro. Se sbagliate entrambi, si va avanti. Se arrivate in cima, vince il più veloce.',
    domande(s,BQ){return this.mc(s,BQ,[1,1,1,1,1,2,2,2,2,2,3,3,3,3,3]);},
    guadagni(d,r){return {a:this.ok(d,r,'a')?1:0,b:this.ok(d,r,'b')?1:0};},
    esito(D,R,f){const t={a:0,b:0};for(let i=0;i<f;i++){const r=(R||{})[i],a=this.ok(D[i],r,'a'),b=this.ok(D[i],r,'b');if(a!==b)return a?'a':'b';if(a){t.a+=r.a.ms;t.b+=r.b.ms;}}
      return f<this.MASSIMO?null:t.a<t.b?'a':t.b<t.a?'b':'pari';}},
  parola:{..._gara,TEMPO:45,PAUSA:3200,MASSIMO:6,scala:2.3, // i tempi lunghi si inviano ridotti: il server accetta al massimo 20000
    regola:'6 parole, stessa definizione per tutti e due. Indovinare vale 100 punti, 15 in meno per ogni lettera scoperta. Chi indovina per primo ne prende 20 in più.',
    domande(s,BQ,BW){const r=Duello.caso(s),usate=new Set();return [1,1,2,2,3,3].map(d=>{const L=BW.filter(w=>w.d===d&&!usate.has(w.id)),w=L[r(L.length)];usate.add(w.id);
      const P=w.w.normalize('NFD').replace(/[^A-Za-z]/g,'').toUpperCase(),pos=[...P].map((_,k)=>k).slice(1),aiuti=[];while(aiuti.length<Math.min(2,P.length-2))aiuti.push(pos.splice(r(pos.length),1)[0]);
      return {tipo:'parola',q:w.clue,c:w.c,d,id:w.id,parola:P,aiuti};});},
    ok(d,r,x){return !!(r&&r[x]&&r[x].k<3);},
    primo(d,r){const v=['a','b'].filter(x=>this.ok(d,r,x)).sort((x,y)=>r[x].ms-r[y].ms||(x<y?-1:1));return v[0]||null;},
    guadagni(d,r){const p=this.primo(d,r),v=x=>this.ok(d,r,x)?100-15*r[x].k+(p===x?20:0):0;return {a:v('a'),b:v('b')};}},
  vf:{..._gara,TEMPO:8,PAUSA:1500,MASSIMO:15,
    regola:'15 affermazioni, 8 secondi l’una. Se indovini +1, se sbagli −1, se non rispondi 0.',
    domande(s,BQ){const r=Duello.caso((s^0x5bd1e995)>>>0);return this.mc(s,BQ,[1,1,2,1,2,1,2,2,3,1,2,3,2,3,3]).map(d=>{const vero=r(2),falsa=(d.giusta+1+r(3))%4;return {tipo:'vf',q:d.q,c:d.c,d:d.d,id:d.id,mostrata:d.opts[vero?d.giusta:falsa],corretta:d.opts[d.giusta],giusta:vero};});},
    guadagni(d,r){const v=x=>!(r&&r[x])?0:r[x].k===d.giusta?1:-1;return {a:v('a'),b:v('b')};}}
};
if(typeof globalThis!=='undefined'){globalThis.Duello=Duello;globalThis.Nomi=Nomi;globalThis.Gare=Gare;}
