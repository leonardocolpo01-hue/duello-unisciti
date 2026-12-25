/* ===== IMPOSTAZIONI DELL'APP: qui si cambia quasi tutto ===== */
const CONFIG={
  // BETA: con true spariscono prezzi, acquisti e pubblicità (i pacchetti si aprono solo giocando).
  // Prima di metterlo a false: stato di commerciante aggiornato in Play Console, prodotti creati, codici AdMob veri,
  // e togliere la riga AD_ID con tools:node="remove" da AndroidManifest.xml
  beta:true,
  versione:'1.8.1',
  finto:false, // lo accende solo la modalità sviluppatore: negozio completo con acquisti finti
  // Gioco nel browser e pagina che si apre inquadrando il QR (cartella sito/, solo domande gratuite, pubblicata su GitHub Pages)
  paginaUnisciti:'https://leonardocolpo01-hue.github.io/duello-unisciti/',
  email:'colpoautomazioni@gmail.com',
  paginaPrivacy:'https://leonardocolpo01-hue.github.io/duello-unisciti/privacy.html',
  // Server che fanno parlare i telefoni tra loro. Questi sono pubblici e gratuiti: bene per le prove.
  // Per il lancio usa il tuo: [{url:'wss://...:8884/mqtt',utente:'...',password:'...'}] anche in sito/unisciti/js/config.js
  server:[{url:'wss://broker.hivemq.com:8884/mqtt'},{url:'wss://broker.emqx.io:8084/mqtt'},{url:'wss://test.mosquitto.org:8081'}],
  // Sfide online con sconosciuti: incolla qui la configurazione del tuo progetto Firebase, compresa databaseURL.
  // Finché è null si può giocare solo contro il robot. (Questi codici non sono segreti: proteggono le regole in firebase/regole.json)
  firebase:{
    apiKey:'AIzaSyDFi2-SUdDlaPo3SnqwL2Migl67AVjMM24',
    authDomain:'duello-del-sapere.firebaseapp.com',
    databaseURL:'https://duello-del-sapere-default-rtdb.europe-west1.firebasedatabase.app',
    projectId:'duello-del-sapere',
    storageBucket:'duello-del-sapere.firebasestorage.app',
    messagingSenderId:'438830492128',
    appId:'1:438830492128:web:cc8bbcfe9f45cc14c42385'
  },
  // Domande gratuite per ogni categoria (divise tra facili, medie e difficili)
  gratisPerCategoria:105,
  // Pacchetti vinti giocando: in quanti pezzi è diviso ognuno e quante risposte giuste vale un pezzo
  pezzi:20, rispostePerPezzo:15,
  // Codice del banner AdMob di fine partita. Questo è quello di PROVA di Google: mettere il proprio prima del lancio
  // (e l'ID dell'app in android/app/src/main/res/values/strings.xml, voce admob_app_id)
  bannerAdMob:'ca-app-pub-3940256099942544/9214589741',
  // Pacchetti. "id" deve essere identico all'ID prodotto creato in Play Console.
  // "prezzoProva" si vede solo nella prova dal browser: nell'app il prezzo arriva da Google Play.
  pacchetti:[
    {id:'pack_matematica',ic:'matematica',nome:'Matematica',desc:'Calcoli, geometria, equazioni e grandi matematici.',cat:['Matematica'],prezzoProva:'1,99 €'},
    {id:'pack_tecnologia',ic:'tecnologia',nome:'Tecnologia e spazio',desc:'Informatica, invenzioni, elettronica, pianeti e missioni.',cat:['Tecnologia'],prezzoProva:'1,99 €'},
    {id:'pack_scienze',ic:'scienze',nome:'Scienze',desc:'Fisica, chimica, elementi e grandi scoperte.',cat:['Scienze'],prezzoProva:'1,99 €'},
    {id:'pack_medicina',ic:'medicina',nome:'Medicina e biologia',desc:'Corpo umano, malattie, cellule e animali.',cat:['Medicina e biologia'],prezzoProva:'1,99 €'},
    {id:'pack_storia',ic:'storia',nome:'Storia',desc:'Imperi, battaglie, trattati e date.',cat:['Storia'],prezzoProva:'1,99 €'},
    {id:'pack_geografia',ic:'geografia',nome:'Geografia',desc:'Capitali, regioni, città, fiumi e montagne.',cat:['Geografia'],prezzoProva:'1,99 €'},
    {id:'pack_filosofia',ic:'filosofia',nome:'Filosofia e pensiero',desc:'Filosofi, idee, scuole e grandi saggi.',cat:['Filosofia'],prezzoProva:'1,99 €'},
    {id:'pack_lettere',ic:'lettere',nome:'Lettere',desc:'Libri, autori, personaggi e lingua italiana.',cat:['Letteratura','Lingua italiana'],prezzoProva:'1,99 €'},
    {id:'pack_lingue',ic:'lingue',nome:'Lingue straniere',desc:'Parole ed espressioni di altre lingue.',cat:['Lingue'],prezzoProva:'1,99 €'},
    {id:'pack_arte',ic:'arte',nome:'Arte',desc:'Pittori, sculture, musei e architettura.',cat:['Arte'],prezzoProva:'1,99 €'},
    {id:'pack_musica',ic:'musica',nome:'Musica',desc:'Canzoni, album, opera e strumenti.',cat:['Musica'],prezzoProva:'1,99 €'},
    {id:'pack_cinema',ic:'cinema',nome:'Cinema',desc:'Film, registi, attori e Oscar.',cat:['Cinema'],prezzoProva:'1,99 €'},
    {id:'pack_sport',ic:'sport',nome:'Sport',desc:'Campioni, squadre, Olimpiadi e record.',cat:['Sport'],prezzoProva:'1,99 €'},
    {id:'pack_cultura',ic:'cultura',nome:'Mitologia e cultura generale',desc:'Miti, cucina, monete, feste e curiosità.',cat:['Mitologia e cultura generale'],prezzoProva:'1,99 €'},
  ],
  // Nickname: cambi gratuiti e prodotto (ripetibile) per quelli successivi
  cambiNomeGratis:3, cambioNome:{id:'cambio_nome',prezzoProva:'0,20 €'},
  completo:{id:'tutto_il_sapere',nome:'Tutto il Sapere',desc:'Tutti i 14 pacchetti, niente pubblicità e la possibilità di aggiungere domande scritte da te.',prezzoProva:'9,99 €'},
  soloUnisciti:false,
  // Versione per browser (iPhone, computer, TV): la accende crea-sito.sh. Contiene solo le domande gratuite, niente pacchetti né acquisti
  web:true
};
