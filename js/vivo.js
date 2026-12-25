/* ================== FIGURE VIVE: 3D nella schermata, doppio tap, suoni, vibrazione, reazioni in partita ==================
   Il motore (figure.js) si scarica solo dopo che la schermata è già pronta. Se manca o il telefono non ce la fa, resta l'immagine ferma. */
const Vivo={
  F:null,chiesto:false,ora:null,t:0,
  attive(){return LS.get('ds_anim',true)&&!matchMedia('(prefers-reduced-motion:reduce)').matches;},
  carica(){
    if(this.chiesto||!this.attive())return;this.chiesto=true;
    const s=document.createElement('script');s.src='js/figure.js?v='+CONFIG.versione;s.async=true;
    s.onload=()=>{const F=this.F=window.Figure;if(!F)return;F.suono=n=>this.suono(n);F.vibra=n=>this.vibra(Math.round(8+n*45));F.effetto=(el,n)=>{const c=el&&el.closest('.mcard,.panel');if(!c)return;if(n==='lampo'){c.classList.remove('lampo');void c.offsetWidth;c.classList.add('lampo');}else{c.classList.toggle('tempesta',n==='tempesta');if(n==='sereno')c.classList.remove('lampo');}};this.guarda();};
    s.onerror=()=>{this.chiesto=false;s.remove();};document.head.appendChild(s);
  },
  // le schede stanno ancora scorrendo (o il dito è giù)? Allora la figura di prima continua a muoversi dov'è
  scorre(){
    const c=app().querySelector('.caro'),m=c&&c.querySelector('.mcard.on');if(!m){this.sx=null;return false;}
    const a=c.getBoundingClientRect(),b=m.getBoundingClientRect(),x=c.scrollLeft,ferma=this.sx===x;this.sx=x;this.nf=ferma?(this.nf||0)+1:0;
    return this.dito||!ferma||Math.abs(a.left+a.width/2-b.left-b.width/2)>3&&this.nf<30;
  },
  // sceglie quale figura far vivere: quella della scheda in vista, o la coppa di fine partita
  guarda(attesa=140){clearTimeout(this.t);this.t=setTimeout(()=>{
    const F=this.F;if(!F){this.carica();return;}if(this.lampo&&!app().querySelector('.fig'))return;
    const el=document.hidden||ovOpen()||!this.attive()?null:app().querySelector('.mcard.on .fig,.panel .fig');
    if(!el){if(F.el&&F.el.isConnected&&!this.lampo&&this.attive())F.pausa();else F.togli();return;} // coperta da una finestra: resta ferma com'è
    if(F.el!==el&&this.scorre()){this.guarda(50);return;}
if(this.lampo)this.via();if(!F.R&&!F.no){if(F.accendi())this.guarda(60);return;} // accensione e disegno in due tempi, così lo schermo non si ferma
    F.mostra(el,el.dataset.f);
  },attesa);},
  // reazione breve in partita: sta in basso, non copre la domanda e non ferma il gioco
  esito(k){
    if(document.hidden||ovOpen())return;let m='';if(view==='game'&&G)m=G.mode;else if(view==='pad'&&PAD&&PAD.vf)m='vf';else if(view==='online'&&typeof Online!=='undefined'&&Online.s&&Online.fase!=='fine')m=Online.modo;
    if(!m)return;this.vibra(k==='ok'?22:[35,45,55]);const F=this.F;if(!F){this.carica();return;}if(!this.attive())return;
    const [nome,vel,ms]={quiz:{ok:['giusta',1.75,1000],ko:['sbagliata',1.5,1000]},scalata:{ok:['evviva',1.25,980],ko:['ruzzola',1.35,1050]},parola:{ok:['dentro',1.15,1000],ko:['tostapane',2.1,1050]},buzzer:{ok:['premi',.8,800],ko:['moscio',1.2,980]},vf:{ok:['salta',1.4,800],ko:['cade',1.15,960]}}[m][k];
    this.via();const d=this.lampo=document.createElement('div');d.className='reaz';d.innerHTML='<div class="fig"></div>';document.body.appendChild(d);
    if(!F.mostra(d.firstChild,m,{solo:nome,vel})){this.via();return;}
    d.t=setTimeout(()=>{d.classList.add('esce');d.t=setTimeout(()=>{if(this.lampo===d){this.via();F.togli();}},160);},ms-160);
  },
  via(){const d=this.lampo;if(d){clearTimeout(d.t);if(this.F&&this.F.el===d.firstChild)this.F.togli();d.remove();this.lampo=null;}},
  vibra(n){if(LS.get('ds_vibra',true)&&navigator.vibrate)try{navigator.vibrate(n);}catch(e){}},
  /* suoni fatti al momento, senza file: note che scivolano (o) e soffi di rumore (r) */
  suono(n){
    if(!LS.get('ds_sound',true))return;
    try{
      AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const T=AC.currentTime;
      const o=(tipo,a,b,d,v=.14,q=0)=>{const x=AC.createOscillator(),g=AC.createGain();x.type=tipo;x.frequency.setValueAtTime(a,T+q);x.frequency.exponentialRampToValueAtTime(b,T+q+d);g.gain.setValueAtTime(.0001,T+q);g.gain.linearRampToValueAtTime(v,T+q+.008);g.gain.exponentialRampToValueAtTime(.001,T+q+d);x.connect(g).connect(AC.destination);x.start(T+q);x.stop(T+q+d+.02);};
      const r=(f1,f2,d,v=.2,q=0,tipo='lowpass')=>{const N=Vivo.rum=Vivo.rum||(()=>{const b=AC.createBuffer(1,AC.sampleRate*1.5,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;return b;})();const x=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();x.buffer=N;f.type=tipo;f.frequency.setValueAtTime(f1,T+q);f.frequency.exponentialRampToValueAtTime(f2,T+q+d);g.gain.setValueAtTime(.0001,T+q);g.gain.linearRampToValueAtTime(v,T+q+.01);g.gain.exponentialRampToValueAtTime(.001,T+q+d);x.connect(f).connect(g).connect(AC.destination);x.start(T+q);x.stop(T+q+d+.02);};
      ({tic:()=>o('triangle',1300,900,.05,.1),su:()=>o('triangle',330,780,.17),no:()=>{o('sawtooth',230,170,.13,.08);o('sawtooth',180,120,.2,.08,.13);},
        festa:()=>[660,880,1320].forEach((f,i)=>o('triangle',f,f,.16,.13,i*.07)),tonfo:()=>{o('sine',150,55,.17,.35);r(500,120,.09,.18);},
        gonfia:()=>o('sine',180,520,.7,.12),pop:()=>{o('sine',900,160,.08,.3);r(3500,700,.12,.35);},botta:()=>{o('sine',210,70,.15,.35);r(1500,250,.1,.28);},
        fruscio:()=>r(900,2600,.13,.12,0,'bandpass'),passo:()=>o('sine',260,130,.07,.2),fischio:()=>o('sine',480,1250,.24,.11),crac:()=>{for(let i=0;i<4;i++)r(2600,900,.04,.25,i*.055);},
        crollo:()=>{r(900,90,.6,.4);for(let i=0;i<5;i++)o('sine',170-i*15,60,.1,.2,.06+i*.075);},sputo:()=>{o('square',240,900,.1,.07);r(1800,500,.1,.2);},
        domino:()=>{o('triangle',620,330,.06,.18);r(2200,900,.04,.15);},boing:()=>{for(let i=0;i<5;i++)o('triangle',150+i*45,420-i*25,.13,.17-i*.028,i*.105);},
        vento:()=>r(250,700,.6,.12,0,'bandpass'),tuono1:()=>r(170,60,.5,.3),tuono:()=>{r(5000,250,.18,.5);r(260,45,1.3,.6,.05);},moneta:()=>{o('sine',1568,1568,.35,.09);o('sine',2093,2093,.45,.08,.06);}
      }[n]||(()=>{}))();
    }catch(e){}
  }
};
// ogni volta che cambia schermata si guarda se c'è una figura da animare
new MutationObserver(()=>Vivo.guarda()).observe($('app'),{childList:true});
new MutationObserver(()=>Vivo.guarda()).observe($('ov'),{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',()=>{if(document.hidden){Vivo.via();if(Vivo.F)Vivo.F.pausa();}else Vivo.guarda();});
for(const e of['touchstart','touchend','touchcancel'])document.addEventListener(e,v=>{Vivo.dito=v.touches.length>0;},{passive:true});
// doppio tap: due tocchi vicini, entro un terzo di secondo
{let x=0,y=0,g=null,u={t:0};
  document.addEventListener('pointerdown',e=>{g=e.target.closest&&e.target.closest('.fig');x=e.clientX;y=e.clientY;},{passive:true});
  document.addEventListener('pointerup',e=>{const f=g;g=null;if(!f||Math.hypot(e.clientX-x,e.clientY-y)>14)return;
    if(u.f===f&&e.timeStamp-u.t<340&&Math.hypot(e.clientX-u.x,e.clientY-u.y)<48){u={t:0};if(Vivo.F&&Vivo.F.el===f&&Vivo.F.colpo(e.clientX,e.clientY)&&!LS.get('ds_tap',0)){LS.set('ds_tap',1);document.body.classList.add('satap');}}
    else u={t:e.timeStamp,x:e.clientX,y:e.clientY,f};},{passive:true});
}
if(LS.get('ds_tap',0))document.body.classList.add('satap');
Vivo.guarda(500);
