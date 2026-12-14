/* Generato da tools/build_webapp.py: non modificare a mano. */
function stampaManuale(){
  if(document.body.dataset.dcl!=="1"){ alert("Prima della stampa del Manuale va confermata l'estensione dell'autodichiarazione DPR 445."); return; }
  document.getElementById('mqAz').textContent=document.getElementById('companyName').value||'[Azienda]';
  var lg=document.getElementById('mqLogo');
  if(!lg){lg=document.createElement('img');lg.id='mqLogo';lg.alt='';lg.style.cssText='display:block;margin:0 auto 12px;max-height:90px;max-width:260px;';var cv=document.querySelector('.mq-cover');cv.insertBefore(lg,cv.firstChild);}
  if(window.__logo){lg.src=window.__logo;lg.style.display='block';}else{lg.style.display='none';}
  document.querySelectorAll('#manuale textarea.fld').forEach(function(t){
    var v=t.nextElementSibling;
    if(!v||!v.classList||!v.classList.contains('pv')){v=document.createElement('div');v.className='pv';t.parentNode.insertBefore(v,t.nextSibling);}
    v.textContent=t.value||('['+(t.placeholder||'')+']');
  });
  document.body.classList.add('pm');
  window.print();
  setTimeout(function(){document.body.classList.remove('pm');},600);
}

/* ===== HELPER DI COMPILAZIONE — addestrato sui contenuti reali del kit (Manuale e Allegati Rev. 00) ===== */
const HELPS = {

"A1 · Dati della società": "<p><b>Cosa scrivere.</b> Usa i dati della visura camerale: ragione sociale esatta (con forma giuridica), sede legale e operative. Il <b>referente</b> è chi seguirà i rapporti con l'ente (spesso il RSQ o il titolare).</p><p><b>Attenzione.</b> Se sede legale e operativa non coincidono, l'audit si svolge dove avvengono le attività: indicale entrambe. Il logo va caricato in buona risoluzione: finirà sul frontespizio del Manuale.</p>",

"A2 · Personale e fatturato": "<p><b>Cosa scrivere.</b> Conta <b>tutte</b> le persone che lavorano per l'organizzazione: dipendenti, part-time, stagionali, collaboratori esterni e subappaltatori abituali. Il numero determina le giornate di audit e quindi il costo.</p><p><b>Suggerimento.</b> Se più persone svolgono lo stesso processo semplice e ripetitivo (es. una squadra di posatori), indicalo nelle righe dedicate: l'ente può campionare e ridurre il tempo di verifica. Coerenza: gli stessi numeri torneranno nell'Organigramma e nell'Elenco dipendenti (PQ07all03).</p>",

"A3 · Campo di applicazione": "<p><b>Cosa scrivere.</b> L'<b>elenco attività</b> è il testo che comparirà sul certificato: usa la descrizione dell'oggetto sociale ripulita (es. \"Costruzione e ristrutturazione di edifici civili e industriali\") e aggiungi i codici ATECO/NACE dalla visura. Le <b>esclusioni</b> tipiche di una PMI: 8.3 Progettazione se lavori solo su progetti del committente — va motivata e tornerà identica nel Manuale (§1).</p><p><b>Date riesame/audit.</b> Alla prima certificazione non esistono ancora: si svolgono dentro questo percorso (moduli PQ05 e PQ06) prima della verifica dell'ente. Scrivi \"in corso di implementazione — previsti entro [mese]\".</p>",

"A4 · Schemi richiesti": "<p><b>Come scegliere.</b> Per il solo percorso qualità spunta <b>ISO 9001</b> e compila il questionario 9001/14001. Le domande sulla complessità servono all'ente per dimensionare l'audit: rispondi con onestà — un \"no\" non veritiero su multisito o subappalti emerge comunque in verifica.</p><p><b>Integrato.</b> Se prevedi anche 14001/45001, il questionario IMS misura quanto i sistemi condividono documenti, riesame e audit: più risposte \"sì\" = più riduzione delle giornate di audit integrato.</p>",

"PQ01 — Procedura Gestione Documenti": "<p><b>Come compilarla.</b> La procedura è già scritta: tu devi solo <b>calarla nella tua realtà</b>. Le sigle sono: <b>MdQ</b> il Manuale, <b>PQxx</b> le procedure, <b>IOxx</b> le istruzioni operative, <b>PRxxallxx</b> i moduli (es. PQ01all01 = allegato 01 della procedura 01). Ogni documento porta revisione (0, 1, 2…) e data.</p><p><b>Esempio dal kit.</b> Il flusso di emissione è sempre: redazione (chiunque + RSQ) → verifica RSQ → approvazione DIR. Se in azienda RSQ e DIR sono la stessa persona (PMI), scrivilo nel campo dedicato: è ammesso, ma dillo esplicitamente.</p><p><b>Errore tipico.</b> Descrivere un archivio cartaceo che non esiste: se lavorate solo in cloud, scrivi \"documentazione solo digitale su [server/cloud], niente copie cartacee\" — la procedura verrà adattata.</p>",

"PQ01all01 — Elenco Documentazione": "<p><b>Come compilarlo.</b> È il <b>registro madre</b>: ogni riga un documento del sistema, con revisione e data. Al primo rilascio tutti partono da <b>Rev. 0</b> con la data di emissione. La firma della Direzione su questo elenco convalida in un colpo solo tutti i documenti elencati.</p><p><b>Documento vivo.</b> Ogni volta che nel percorso completi e fai validare un documento, torna qui e aggiorna la riga (data). Le righe IO si compilano solo se emetterete istruzioni operative; le righe non applicabili (es. tarature) si eliminano.</p><p><b>Errore tipico.</b> Dimenticare di aggiornare l'elenco dopo una revisione: in audit confrontano la revisione del documento in uso con quella scritta qui.</p>",

"le regole della PQ01": "<p><b>Come rispondere.</b> Per ogni regola descrivi la <b>pratica concreta</b>, non la teoria. Esempio per l'archiviazione: \"cartella SGQ sul server aziendale, sottocartella SUPERATI per le revisioni obsolete, backup automatico notturno su NAS\". Esempio per la distribuzione: \"PDF di sola lettura nella cartella condivisa; ai clienti solo copie non controllate previa ok della Direzione\".</p><p><b>Perché conta.</b> In audit apriranno il server e chiederanno: \"dov'è l'ultima revisione di questo modulo?\" — la risposta scritta qui deve corrispondere a ciò che si vede.</p>",

"PQ02 — Procedura Controllo": "<p><b>Come compilarla.</b> I criteri del kit: punteggio <b>0-10</b> su prezzo, pagamento e qualità del servizio; media ≥ 8 ottima, 6-7 da monitorare, &lt; 6 insufficiente; qualificato con totale ≥ 7. Il <b>nuovo fornitore</b> resta in osservazione 12 mesi o 2 forniture.</p><p><b>Categorie tipiche</b> per un'impresa edile: fornitori di materiali, subappaltatori, noli a caldo/freddo, professionisti (progettisti, laboratori prove), servizi (smaltimento rifiuti). Elenca le tue.</p><p><b>Errore tipico.</b> Valutare solo i fornitori \"grandi\": vanno qualificati tutti quelli che incidono sulla qualità del servizio reso al cliente, inclusi i subappaltatori.</p>",

"PQ02all01 — Valutazione Fornitori": "<p><b>Come compilarla.</b> Una riga per fornitore: nome, cosa fornisce, tre punteggi 0-10. La colonna <b>Qualità del servizio</b> include le eventuali non conformità a lui imputate (ritardi, materiale difforme): se un fornitore ha causato NC registrate in PQ04, il punteggio deve rifletterlo.</p><p><b>Esempio.</b> \"Edil Materiali S.r.l. · inerti e cls · Prezzo 8 · Pagamento 7 · Qualità 9 · media 8,0 · storico\". Per i fornitori storici la prima valutazione si basa sull'esperienza degli anni passati: è ammesso, la procedura lo prevede espressamente.</p><p><b>Aggiornamento.</b> Ogni anno (tipicamente col Riesame) si rifà la valutazione sull'anno precedente: nel file ufficiale ogni anno ha il suo foglio.</p>",

"le regole della PQ02": "<p><b>Come rispondere.</b> Indica chi fa cosa con nomi reali: \"valuta [nome RSQ], approva [nome titolare], aggiornamento a gennaio insieme al riesame\". Per il fornitore insufficiente descrivi la conseguenza pratica: \"escluso dagli ordini; riammesso solo dopo una fornitura di prova positiva\".</p><p><b>Evidenza per l'audit.</b> Tieni traccia di almeno un caso reale: un nuovo fornitore in osservazione o un punteggio abbassato dopo un problema.</p>",

"PQ03 — Procedura Erogazione": "<p><b>Come compilarla.</b> Il template descrive tre fasi: <b>analisi e programmazione</b> (sopralluogo, programma di lavoro, progetto tecnico) → <b>erogazione</b> (cartella commessa intestata al cliente, file contabilità, DDT e certificazioni materiali, documentazione di cantiere) → <b>chiusura</b> (archiviazione). Verifica che rispecchino il tuo modo reale di lavorare.</p><p><b>Personalizzazione chiave.</b> \"Come viene aperta la cartella commessa\": scrivi il percorso vero (es. Server/Commesse/2026_NomeCliente) — in audit la apriranno.</p><p><b>Se non sei un'impresa edile</b>, rinomina le fasi sulla tua attività (es. per servizi: acquisizione ordine → erogazione → consegna e feedback) e segnala l'adattamento nelle note.</p>",

"Mappatura fasi → registrazioni": "<p><b>Come compilarla.</b> Per ogni registrazione rispondi a due domande: <b>la produciamo?</b> e <b>dove sta?</b> Esempio: \"Sopralluogo → sì, verbale nel fascicolo commessa\" oppure \"Piano Qualità → solo per lavori pubblici sopra soglia, in cartella commessa/qualità\".</p><p><b>Se una registrazione non esiste</b> hai due strade: iniziare a produrla (basta un modulo semplice) oppure motivare perché non serve nel tuo caso. Non lasciare la riga vuota: l'auditor seguirà proprio questa tabella con una commessa aperta davanti.</p>",

"PQ03all04 — Scheda Cantiere": "<p><b>Come compilarla.</b> Compilala per il <b>cantiere che presenterai in audit</b>: l'ente sceglie di visitare un cantiere attivo e questa scheda è la sua fotografia. CIG e CUP li trovi nel contratto d'appalto (solo lavori pubblici); la distanza sede/cantiere serve all'ente per organizzare la visita.</p><p><b>Evidenze on-site da preparare</b> (dal modello reale): cartellonistica e delimitazioni, POS con redattore/data/fasi, organigramma di cantiere, registrazioni dei controlli, DDT con DOP dei materiali. La checklist \"documentazione di commessa · cantiere\" del PQ01all01 elenca tutto il fascicolo.</p><p><b>Niente cantieri?</b> Stato N.A. con nota: è legittimo.</p>",

"le regole della PQ03": "<p><b>Come rispondere.</b> Il punto che l'auditor scava di più: <b>l'evidenza dell'avvenuto controllo</b>. Non basta \"controlliamo i lavori\": serve una traccia (rapportino firmato, foto datate, spunta sul programma lavori, verbale). Scrivi qui quale traccia producete e chi la firma.</p><p><b>Collegamento.</b> Un controllo con esito negativo deve generare una NC in PQ04: cita un esempio se già successo.</p>",

"PQ04 — Procedura Gestione NC": "<p><b>Come compilarla.</b> Il ciclo del kit: descrizione NC → <b>risoluzione immediata</b> (tampono il problema) → <b>analisi delle cause</b> (perché è successo?) → eventuale <b>azione correttiva</b> con responsabile e scadenza → <b>verifica di efficacia</b> dopo un congruo periodo. La NC si chiude solo a efficacia verificata.</p><p><b>Distinzione chiave.</b> Risoluzione ≠ azione correttiva: rifare la parete storta è risoluzione; cambiare il fornitore del premiscelato o formare il posatore è l'azione correttiva che evita il ripetersi.</p><p><b>Reclami.</b> Sono NC segnalate dal cliente: stesso modulo, più la risposta al cliente e l'analisi dedicata in riesame.</p>",

"PQ04all01 — Rapporto": "<p><b>Come compilarlo.</b> Prova con un caso reale recente: chi l'ha rilevata (emittente), oggetto (materiale/servizio/reclamo/incidente), descrizione dei fatti, <b>NC maggiore</b> (compromette il risultato o il sistema) o <b>minore</b> (scostamento lieve), cosa è stato fatto subito.</p><p><b>Esempio compilato.</b> \"Rapporto n. 1 · Emittente: capocantiere · Oggetto: materiale · Fornitura cls con slump fuori specifica · NC minore · Trattamento: respinta autobetoniera, richiesta nuova fornitura · Analisi cause: sì, resp. RSQ\". Poi nel piano AC: \"verifica bolle a ogni consegna, resp. capocantiere, entro 30 gg\".</p><p><b>Per l'audit servono NC vive:</b> un registro vuoto è sospetto — nessuna azienda è senza problemi.</p>",

"PQ04all02 — Registro": "<p><b>Come compilarlo.</b> Una riga per NC con la tipologia dalla legenda: <b>R</b> da reclamo, <b>A</b> da audit interno, <b>I</b> rilevata internamente, <b>E</b> da ente. Stato <b>A</b>perta finché la verifica di efficacia non dà esito positivo, poi <b>C</b>hiusa.</p><p><b>Colonna costi.</b> Anche una stima spannometrica (ore perse × costo orario + materiali): serve alla statistica annuale che la Direzione discute in riesame — è il dato che convince a investire in prevenzione.</p>",

"le regole della PQ04": "<p><b>Come rispondere.</b> Il punto critico è il primo: <b>tutto il personale segnala</b>. Descrivi come rendi facile la segnalazione (modulo cartaceo in cantiere, foto su WhatsApp al RSQ poi formalizzata, file condiviso) e come togli la paura di segnalare: la NC non è una colpa, è il carburante del miglioramento.</p><p><b>Verifica di efficacia.</b> Indica il criterio: \"dopo 3 mesi controllo se il problema si è ripresentato\" — con data e firma nel registro.</p>",

"PQ05 — Procedura Audit": "<p><b>Come compilarla.</b> Decidi subito <b>chi farà gli audit</b>: per una PMI la via più pratica è l'incarico a un esterno qualificato (consulente con corso da valutatore ≥ 16 ore); in alternativa un interno formato (corso 16h o affiancamento a un auditor per almeno 1 audit) purché <b>non verifichi la propria area</b>.</p><p><b>Regola d'oro del kit:</b> ogni area almeno una volta l'anno; documenti conservati 3 anni; rilievi classificati come NC (→ PQ04) o Osservazioni (opportunità, decide la Direzione).</p><p><b>Per la certificazione</b> serve almeno un audit interno completo <b>prima</b> della verifica dell'ente.</p>",

"PQ05all01 — Programma": "<p><b>Come compilarlo.</b> Nella matrice segna <b>P</b> nel mese pianificato e, a verifica avvenuta, <b>E</b> in quello effettivo. Per una PMI al primo anno va benissimo un unico audit di sistema completo (tutte le righe nello stesso mese, 1-2 mesi prima della verifica dell'ente) — le righe corrispondono ai capitoli della norma.</p><p><b>Firme.</b> RGQ propone, la Direzione approva: senza la firma DG il piano non è \"autorizzato\" come richiede la procedura.</p>",

"PQ05all02 — Check List": "<p><b>Come usarla.</b> Scaricala e usala <b>prima</b> come autovalutazione: per ogni requisito (capitoli 4-10) chiediti \"dove sta la mia evidenza?\". Se una domanda non trova risposta, hai trovato un buco da chiudere prima dell'audit vero — molto meglio ora.</p><p><b>Nella sintesi online</b> registra l'esito per capitolo: conforme / NC / osservazione, con l'evidenza principale (es. cap. 6: \"ALL.B1 rev.0 approvata, azioni pianificate\"). L'intestazione del modello chiede anche la composizione dell'organico (operai, amministrativi, tecnici): tienila coerente con l'anagrafica.</p>",

"PQ05all04 — Rapporto di Audit": "<p><b>Come compilarlo.</b> Si compila <b>a valle</b> dell'audit svolto. Il modello prevede: gruppo di audit (Direzione, RGQ, consulente esterno), obiettivi (verificare efficacia del sistema rispetto a politica e obiettivi), processi verificati (capitoli 4-10 e procedure PQ01-PQ06), personale contattato, riunione iniziale e finale con i partecipanti.</p><p><b>I rilievi</b> sono il cuore: per ciascuno scrivi tipo (NC/Osservazione), descrizione fattuale, riferimento al requisito violato e azione conseguente. Le NC aprono righe nel registro PQ04all02: l'auditor dell'ente verificherà proprio questo collegamento.</p>",

"le regole della PQ05": "<p><b>Come rispondere.</b> Dimostra la <b>sostenibilità del ciclo</b>: chi farà l'audit l'anno prossimo? con che qualifica? come garantisci l'indipendenza se l'azienda è piccola? (risposta tipica: auditor esterno, oppure il consulente per l'area qualità e il titolare per le aree operative).</p><p><b>Attenzione all'incrocio</b>: i risultati dell'audit devono comparire nel verbale di riesame (PQ06all01, punto c.5) — l'auditor dell'ente controlla la catena audit → riesame → azioni.</p>",

"PQ06 — Procedura Misurazioni": "<p><b>Come compilarla.</b> Il principio del kit: <b>decisioni basate su dati di fatto</b>. Definisci come rilevi la soddisfazione clienti — per una PMI B2B bastano fonti indirette documentate: assenza di reclami, continuità dei rapporti, esiti dei colloqui di fine commessa. Il questionario (PQ06all03) è un rafforzativo, non un obbligo.</p><p><b>Teoria dei bisogni</b> (dal template): impliciti (dati per scontati: lavoro a regola d'arte), espliciti (dichiarati nel contratto), latenti (quelli che, soddisfatti, fidelizzano). Usali per interpretare i feedback, non solo per contarli.</p>",

"PQ06all02 — Obiettivi": "<p><b>Come compilarlo.</b> 2-4 obiettivi <b>misurabili</b> bastano. Ogni riga: processo, indicatore, dato di partenza, obiettivo, programma (cosa farai per raggiungerlo), responsabile, verifica intermedia e risultato finale. Esempi collaudati per PMI: % commesse consegnate nei tempi, riduzione insoluti, n. NC per commessa, ore di formazione erogate.</p><p><b>Errore tipico.</b> Obiettivi senza dato di partenza (\"migliorare la qualità\") o senza programma: se non sai da dove parti e cosa farai, l'indicatore non è credibile. Gli obiettivi devono discendere dalla Politica (ALL.E1) — cita la coerenza.</p>",

"PQ06all01 — Verbale di Riesame": "<p><b>Come compilarlo.</b> È la riunione annuale (verbalizzata) in cui la Direzione valuta tutto il sistema. Segui l'ordine del giorno a)-g): al <b>primo riesame</b> il punto a) è \"n.a. — prima edizione\" e per gli altri racconti l'implementazione: contesto e rischi analizzati (A1, B1), obiettivi fissati (PQ06all02), esito del primo audit interno, adeguatezza delle risorse, decisioni prese.</p><p><b>Il template contiene il testo-esempio di un'altra azienda</b> (un General Contractor con riduzione organico): NON riempirlo per analogia — riscrivi tutto sui tuoi fatti. Ogni affermazione deve avere un documento dietro: in audit il verbale è il primo documento che aprono.</p>",

"le regole della PQ06": "<p><b>Come rispondere.</b> Mostra il ciclo completo: dati raccolti (indicatori, reclami, NC, audit) → analizzati nel riesame → decisioni e nuovi obiettivi → risorse assegnate. Indica la cadenza (almeno annuale; molte PMI fanno una verifica intermedia a 6 mesi sugli indicatori) e chi partecipa.</p><p><b>Collegamento fornitori:</b> l'aggiornamento annuale della tabella PQ02all01 è parte di questa analisi — stessa occasione, stesso verbale.</p>",

"PQ07 — Procedura Gestione delle Risorse": "<p><b>Come compilarla.</b> Tre ambiti: <b>persone</b> (piano di formazione annuale proposto da RGQ e approvato dalla Direzione — nel template c'è scritto \"CDA\": per una PMI correggi in \"Direzione\"), <b>mezzi e attrezzature</b> (elenchi aggiornati + manutenzioni pianificate), <b>strumenti di misura</b> (tarature — solo se applicabile).</p><p><b>Neoassunti</b> (dal kit): formazione su conoscenze generali (azienda, sicurezza, SGQ) + tecniche, con affiancamento in cantiere documentato.</p><p><b>Freelance/collaboratori:</b> se il tuo organico è un pool variabile, affianca all'elenco dipendenti un registro dei collaboratori attivi con verifica dei requisiti a ogni attivazione.</p>",

"PQ07all02 — Mansionari": "<p><b>Come compilarli.</b> Il template descrive funzioni-tipo (Direzione, Rappresentante della Direzione, Resp. Qualità, Ufficio Tecnico…). Mappale sulle tue persone reali: in una PMI una persona copre più funzioni — è ammesso, basta scriverlo (es. \"il titolare è DIR e RSQ; il geometra è UT e capocantiere\").</p><p><b>Coerenza a tre:</b> Organigramma (chi c'è) + Mansionario (cosa fa il ruolo) + Matrice competenze G1 (cosa sa fare la persona) devono raccontare la stessa organizzazione: l'auditor li incrocia.</p>",

"PQ07all03 — Elenco Dipendenti": "<p><b>Come compilarlo.</b> Nel file scaricato: una riga per dipendente con dati anagrafici, qualifica, tipo contratto, livello, data assunzione — sono i dati del libro unico del lavoro, chiedili al consulente del lavoro.</p><p><b>Privacy.</b> Il file contiene dati personali: conservalo nell'area riservata, non allegarlo a mail non necessarie, e online (qui) inserisci solo i numeri aggregati.</p><p><b>Collaboratori:</b> non mescolarli ai dipendenti — pool variabile nel registro dedicato, con attività, periodo e requisiti verificati.</p>",

"Registro Formazione e Rapporto Addestramento": "<p><b>Come compilarli.</b> Nel registro: una riga per persona/corso con <b>scadenza</b> — parti dai corsi sicurezza obbligatori (formazione generale/specifica, preposto, primo soccorso, antincendio) che hanno rinnovi periodici, poi aggiungi la formazione qualità (questa stessa piattaforma vale come addestramento SGQ: registralo!).</p><p><b>Il rapporto di addestramento</b> documenta il singolo evento: oggetto, data, durata, partecipanti e <b>verifica di efficacia</b> (test, osservazione sul campo, o semplicemente l'esito dopo un periodo). Conserva gli attestati insieme.</p><p><b>Aggancio:</b> i gap della matrice G1 (attuale &lt; richiesto) devono comparire qui come corsi pianificati.</p>",

"PQ07all06 — Elenco Mezzi": "<p><b>Come compilarlo.</b> Foglio MEZZI: ogni veicolo con targa, proprietà/leasing/noleggio e le <b>scadenze</b> (assicurazione, revisione, tagliando) — sono le date che l'auditor incrocia con le fatture di manutenzione. Foglio ATTREZZATURE: attrezzature con matricola/serial, <b>inclusi PC e strumenti informatici</b> (lo prevede il modello).</p><p><b>Suggerimento.</b> Metti un promemoria (calendario) sulle scadenze: un mezzo con revisione scaduta trovato in audit è una NC facile da evitare.</p>",

"Strumenti di Misura e Tarature": "<p><b>Come compilarli.</b> Prima domanda: <b>usi strumenti le cui misure influenzano la qualità?</b> (livelle laser, stazioni totali, manometri, termometri di processo…). Se no: stato N.A. con motivazione — chiusa lì, è una risposta legittima in audit.</p><p><b>Se sì:</b> registro con ogni strumento (matricola, ubicazione) e tipo di controllo dal modello: taratura esterna presso centro specializzato, controllo interno, o secondo libretto della casa madre. La scheda per strumento (all08) tiene lo storico di tarature e riparazioni: conserva i certificati di taratura.</p>",

"le regole della PQ07": "<p><b>Come rispondere.</b> I punti che l'auditor verifica sempre: il <b>piano di formazione</b> esiste ed è approvato? le <b>scadenze</b> (corsi sicurezza, revisioni mezzi, tarature) sono monitorate e non scadute? l'<b>affiancamento dei neoassunti</b> lascia traccia scritta?</p><p><b>Per chi usa freelance:</b> descrivi la procedura di attivazione (verifica requisiti/qualifiche → inserimento nel registro → eventuale briefing SGQ) — è la risposta corretta alla domanda \"come garantite la competenza degli esterni?\".</p>",

"ALL.A1 — Analisi del Contesto": "<p><b>Come compilarla.</b> Fotografa l'azienda com'è davvero. <b>Fattori interni</b> (dal metodo del template): valori e strategie, risorse e competenze, sistemi informativi, relazioni contrattuali. <b>Fattori esterni</b>: mercato e concorrenza, cogenze normative del settore, contesto economico e territoriale, stakeholder.</p><p><b>Parti interessate</b> — esempio di riga: \"Committenti privati · si aspettano tempi certi, qualità a regola d'arte, garanzie · rilevante: sì\". Tipiche per una PMI: clienti, fornitori/subappaltatori, dipendenti, banche, enti di controllo, comunità locale.</p><p><b>Perché è la base:</b> i fattori scritti qui alimentano i rischi (B1) e il §4 del Manuale — scrivi solo cose che potresti difendere in un colloquio.</p>",

"ALL.B1 — Analisi Rischi": "<p><b>Il metodo del file</b> (foglio METODOLOGIA): per ogni rischio/opportunità si valutano <b>Probabilità 1-4</b> e <b>Gravità 1-4</b>; il prodotto P×G ordina le priorità e sopra soglia scatta un'azione pianificata.</p><p><b>Esempio di riga:</b> \"Erogazione servizio · fattore interno · R: ritardi di consegna commesse · gestione parziale · P3 × G3 = 9 · azione: pianificazione settimanale + indicatore puntualità\". Nota il collegamento: l'azione diventa un obiettivo in PQ06all02.</p><p><b>Errore tipico.</b> Elencare 30 rischi generici: meglio 6-10 rischi veri sui vostri processi, ciascuno con un'azione concreta. E almeno 1-2 <b>opportunità</b> (nuovo mercato, digitalizzazione): la norma chiede entrambi.</p>",

"ALL.C1 — Norme di riferimento": "<p><b>Come compilarla.</b> Le quattro ISO di sistema (9000, 9001, 9004, 19011) sono già nel template: tu aggiungi le <b>cogenze del tuo settore</b>. Per l'edilizia: D.Lgs 36/2023 (appalti), D.Lgs 81/08 (sicurezza), NTC 2018, DPR 380/01 (testo unico edilizia), norme CAM se lavori col pubblico.</p><p><b>Suggerimento.</b> Non serve l'elenco enciclopedico: le norme che <b>davvero</b> vincolano la tua attività, con l'ambito di applicazione a fianco. Questo elenco alimenta anche il campo \"riferimenti legali\" dell'anagrafica e il §2 del Manuale.</p>",

"ALL.D1 — Schede di Processo": "<p><b>Come compilarle.</b> Prima l'<b>Elenco Processi</b>: 5-8 processi bastano per una PMI (es. gestione commessa, acquisti, erogazione/cantiere, amministrazione, gestione risorse, sistema qualità). Per ciascuno: primario o di supporto, interno o esterno (outsourcing), responsabile, con chi interagisce.</p><p><b>Le schede di dettaglio</b> (nel file, fino a 10): fasi, flusso, attività, informazioni documentate, responsabilità, <b>indicatori</b>, parti interessate e rischi — nota che ogni scheda richiama A1 (parti) e B1 (rischi): stessa numerazione, stessi nomi.</p><p><b>Errore tipico.</b> Processi fotocopiati da un altro settore: l'auditor chiede \"mi racconti questo processo\" alla persona indicata come responsabile — deve saperlo raccontare.</p>",

"ORGANIGRAMMA": "<p><b>Come compilarlo.</b> Sostituisci i segnaposto <i>[Nome Cognome]</i> con le persone reali, indicando la <b>tipologia di rapporto</b> (dipendente / titolare / collaborazione esterna) — il template distingue correttamente anche i professionisti esterni come RSPP, commercialista e consulente del lavoro: mantienili, fanno parte dell'organizzazione allargata.</p><p><b>Una persona, più ruoli:</b> normale in PMI (es. titolare = Amministratore + RSQ). L'importante è che ogni ruolo del sistema (DIR, RSQ, UT…) abbia un nome.</p><p><b>Coerenza:</b> stesse persone e numeri di A2 (anagrafica), G1 (competenze) e PQ07all03 (elenco dipendenti).</p>",

"ALL.G1 — Matrice delle Competenze": "<p><b>Come compilarla.</b> Per ogni persona e competenza due valori: livello <b>attuale</b> e livello <b>richiesto</b> dal ruolo. Dove attuale &lt; richiesto c'è un <b>gap</b> → corso nel piano di formazione (PQ07). Le competenze in colonna vanno personalizzate: nel template ci sono esempi generici (inglese, Word…) — sostituiscili con le competenze vere del tuo lavoro (lettura disegni, uso stazione totale, saldatura certificata, preventivazione…).</p><p><b>Esempio:</b> \"Mario Rossi · capocantiere · lettura disegni 3/3 · sicurezza preposto 2/3 → corso aggiornamento preposto entro giugno\".</p>",

"ALL.F1 — Infrastrutture": "<p><b>Come compilarla.</b> Descrivi sedi e dotazioni: per ogni assegnatario il dispositivo con caratteristiche essenziali (il template arriva a chiedere processore e memoria dei PC — un livello di dettaglio utile a dimostrare l'adeguatezza) e la <b>manutenzione prevista</b> (aggiornamenti, backup, assistenza).</p><p><b>Non solo IT:</b> includi attrezzature di produzione e ambiente di lavoro (spogliatoi, magazzino). I mezzi hanno il loro elenco dettagliato in PQ07all06 — qui basta il quadro d'insieme e il rimando.</p>",

"ALL.E1 — Politica Aziendale": "<p><b>Come compilarla.</b> Il template ha una struttura narrativa precisa: presentazione dell'azienda → percorso e scelte recenti (investimenti, organico) → impegno della Direzione → obiettivi di business → obiettivi del SGQ. <b>Il testo di esempio è di un'azienda edile (General Contractor): va riscritto, non riempito</b>.</p><p><b>Test di autenticità:</b> se la tua Politica potrebbe essere appesa in qualsiasi altra azienda, è troppo generica. Cita il tuo mercato, i tuoi numeri, 2-3 impegni verificabili (es. \"zero contenziosi con la committenza\", \"formazione ≥ X ore/anno\").</p><p><b>Firma e diffusione:</b> firmata dalla Direzione, comunicata a tutto il personale (riunione o bacheca) e riesaminata almeno annualmente — scrivi come.</p>",

"MdQ — Manuale della Qualità": "<p><b>Come compilarlo.</b> Il Manuale si scrive <b>per ultimo</b>: è la sintesi ordinata di tutto ciò che hai già approvato. Per ogni capitolo (0-10) riversa la sintesi del documento corrispondente: §4 da A1, §5 da E1+Organigramma+Mansionari, §6 da B1+obiettivi, §7 da PQ07+G1+F1+PQ01, §8 da PQ03+PQ02, §9 da PQ06+PQ05, §10 da PQ04.</p><p><b>Intestazione:</b> scopo (le attività certificande — identiche all'anagrafica A3), esclusioni motivate, chi è RSQ e chi è DIR. Il frontespizio porta il <b>logo aziendale</b> caricato in anagrafica, la griglia delle revisioni e le firme di emissione (RSQ) e approvazione (DIR).</p>",

"Verifica di completamento": "<p><b>Come compilarla.</b> Riporta le date reali di chiusura di ogni modulo con i nomi di chi ha approvato (lettura interna) e validato (consulente). Questa tabella è la <b>cronologia del sistema</b>: dimostra all'ente che il sistema non è nato ieri ma è stato costruito, applicato e verificato in sequenza.</p><p><b>Requisiti minimi prima della verifica dell'ente:</b> almeno un audit interno completo (PQ05) e un riesame della Direzione (PQ06) svolti e verbalizzati.</p>",

"Manuale della Qualità — edizione finale": "<p><b>Come usarla.</b> Due strade equivalenti: compilare il file Word ufficiale del consulente, oppure comporre qui i capitoli e usare <b>Stampa Manuale</b> — stampa solo il Manuale con il frontespizio, il logo caricato in anagrafica e le righe firma, pronto per la firma di RSQ e Direzione.</p><p><b>Checklist di coerenza finale:</b> lo scopo coincide con l'anagrafica? le esclusioni sono motivate? ogni capitolo cita i documenti giusti (PQ e allegati) con la revisione corretta dell'Elenco Documentazione? Il Manuale firmato va poi registrato esso stesso nel PQ01all01.</p>",

"Sorveglianza e mantenimento": "<p><b>Come compilarla.</b> Dopo la certificazione il ciclo è triennale: <b>sorveglianza annuale</b> per i primi due anni, <b>rinnovo</b> al terzo, e nel percorso di accompagnamento una <b>revisione completa del sistema al 4° anno</b>. Inserisci le date man mano che l'ente le comunica.</p><p><b>Ogni anno, prima della sorveglianza:</b> audit interno (PQ05), riesame (PQ06), aggiornamento valutazione fornitori (PQ02), elenco documentazione e scadenzari (PQ07). <b>Condizione contrattuale:</b> sorveglianza e revisione sono riservate ai clienti con contratto attivo e pagamenti regolari.</p>"
};

function showHelp(key){
  const ov=document.getElementById('helpOv');
  document.getElementById('helpTitle').textContent='Aiuto alla compilazione';
  document.getElementById('helpBody').innerHTML=HELPS[key]||'';
  ov.style.display='flex';
}
function closeHelp(){document.getElementById('helpOv').style.display='none';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeHelp();});

function loadLogo(input){
  const f=input.files[0]; if(!f) return;
  if(f.size>400*1024){alert('Logo troppo grande: usa un file fino a 400 KB (riduci la risoluzione).');input.value='';return;}
  const rd=new FileReader();
  rd.onload=()=>{window.__logo=rd.result;const img=document.getElementById('logoPrev');img.src=rd.result;img.style.display='inline-block';};
  rd.readAsDataURL(f);
}
function applyLogo(){
  const img=document.getElementById('logoPrev');
  if(window.__logo){img.src=window.__logo;img.style.display='inline-block';}
}

function stampaAnagrafica(){
  document.querySelectorAll('#anaSec textarea.fld').forEach(function(t){
    var v=t.nextElementSibling;
    if(!v||!v.classList||!v.classList.contains('pv')){v=document.createElement('div');v.className='pv';t.parentNode.insertBefore(v,t.nextSibling);}
    v.textContent=t.value||'—';
  });
  document.body.classList.add('pa');
  window.print();
  setTimeout(function(){document.body.classList.remove('pa');},600);
}

/* ============ ENGINE ============ */
const STATI = ["Da iniziare","In lavorazione","Caricato per revisione","Completato","N.A."];
const CLS = ["","s1","s2","s3","s4"];
function $$(s,ctx){return Array.from((ctx||document).querySelectorAll(s));}

function enhanceTasks(){
  $$(".task").forEach((t,i)=>{
    const meta=t.querySelector(".meta"); if(!meta) return;
    const sel=document.createElement("select"); sel.className="status-sel";
    STATI.forEach((s,k)=>{const o=document.createElement("option");o.value=k;o.textContent=s;sel.appendChild(o);});
    sel.addEventListener("change",()=>{paintSel(sel);updateProgress();});
    meta.insertBefore(sel,meta.firstChild);
    const h3el=t.querySelector("h3");
    if(h3el && typeof HELPS!=="undefined"){
      const kk=Object.keys(HELPS).find(k=>h3el.textContent.indexOf(k)>=0);
      if(kk){const hb=document.createElement("button");hb.type="button";hb.className="helpbtn";hb.textContent="Aiuto";hb.addEventListener("click",()=>showHelp(kk));meta.appendChild(hb);}
    }
    const ta=document.createElement("textarea"); ta.className="fld task-note";
    ta.placeholder="Note: canale scelto, dove avete caricato il file, domande aperte per il consulente…";
    t.appendChild(ta);
    const gi=document.createElement("div"); gi.className="gi";
    gi.innerHTML='<div class="gi-t">1° livello · Approvazione di lettura — interno azienda / compilatore</div>'
      +'<label class="gichk"><input type="checkbox" class="gi-ok"> Dichiaro di aver <b>letto e approvato</b> i contenuti consegnati in questo step</label>'
      +'<div class="gv-row" style="margin-top:7px"><input class="gi-nome" placeholder="Nome e ruolo (es. compilatore, RSQ, titolare)"><input class="gi-data" placeholder="Data" style="width:110px"></div>';
    t.appendChild(gi);
    gi.querySelector(".gi-ok").addEventListener("change",()=>{updateProgress();});
    const gv=document.createElement("div"); gv.className="gv"; gv.dataset.state="0";
    gv.innerHTML='<div class="gv-t">2° livello · Validazione del consulente / tutor</div>'
      +'<div class="gv-row"><select class="gv-esito"><option value="0">In attesa di revisione</option><option value="1">Documento validato — si procede</option><option value="2">Revisione richiesta — step aperto</option></select>'
      +'<input class="gv-nome" placeholder="Nome consulente/tutor"><input class="gv-data" placeholder="Data" style="width:110px"></div>'
      +'<textarea class="gv-note" placeholder="Esito revisione del documento, richieste, riferimenti…"></textarea>'
      +'<div class="gv-go" style="display:none">Step chiuso: approvazione di lettura interna + validazione del consulente/tutor.</div>'
      +'<div class="gv-open" style="display:none"><b>Step aperto:</b> il consulente/tutor ha richiesto una revisione. Correggere e riconsegnare — senza la sua approvazione finale non si procede allo step successivo.</div>';
    t.appendChild(gv);
    const s2=gv.querySelector(".gv-esito");
    s2.addEventListener("change",()=>{
      if(s2.value==="1"){const okc=t.querySelector(".gi-ok");if(okc&&!okc.checked){alert("Manca il 1° livello: prima della validazione del consulente serve l'approvazione di lettura di un interno all'azienda o del compilatore.");s2.value="0";}}
      gv.dataset.state=s2.value;
      gv.querySelector(".gv-go").style.display=s2.value==="1"?"block":"none";
      gv.querySelector(".gv-open").style.display=s2.value==="2"?"block":"none";
      updateProgress();});
  });
}
function paintSel(sel){sel.classList.remove("s1","s2","s3","s4");const c=CLS[parseInt(sel.value)];if(c)sel.classList.add(c);}
function markEditable(t){$$("td",t).forEach(td=>{if(td.classList.contains("empty")||td.textContent.trim()===""||td.dataset.userCell){td.classList.add("edit");td.setAttribute("contenteditable","true");}});}
function addRow(t){const rows=$$("tr",t).filter(r=>r.querySelector("td"));if(!rows.length)return;const last=rows[rows.length-1];const tr=document.createElement("tr");for(let i=0;i<last.children.length;i++){const td=document.createElement("td");td.dataset.userCell="1";tr.appendChild(td);}last.parentNode.appendChild(tr);markEditable(t);}
function enhanceTables(){$$("table.tmpl").forEach(t=>{markEditable(t);const b=document.createElement("button");b.className="addrow";b.textContent="Aggiungi riga";b.addEventListener("click",()=>addRow(t));t.parentNode.insertBefore(b,t.nextSibling);});}

/* ---- Disclaimer gating ---- */
function dclCheck(){
  const allC=$$(".dclc").every(c=>c.checked);
  const fs=$$(".dclf");
  const okF=fs[0].value.trim()!=="" && fs[4].value.trim()!=="";
  const ok=allC&&okF;
  document.body.dataset.dcl=ok?"1":"0";
  const st=document.getElementById("dclState");
  st.className="dcl-state "+(ok?"ok":"no");
  st.textContent=ok?"Autodichiarazione resa da "+fs[0].value+" — percorso sbloccato. Ricorda di consegnare la versione firmata.":"Percorso bloccato: completa le 5 dichiarazioni e i dati del dichiarante per iniziare.";
  updateProgress();
}
function dlDisclaimer(){
  const fs=$$(".dclf").map(f=>f.value||"____________");
  const az=document.getElementById("companyName").value||"____________";
  const body='<h1 style="font-size:14pt">DICHIARAZIONE SOSTITUTIVA DELL\'ATTO DI NOTORIETÀ<br>(artt. 46-47 D.P.R. 28/12/2000 n. 445)</h1>'
   +'<p>Il/La sottoscritto/a <b>'+fs[0]+'</b>, C.F. <b>'+fs[1]+'</b>, in qualità di <b>'+fs[2]+'</b> di <b>'+az+'</b>, consapevole delle sanzioni penali previste dall\'art. 76 del D.P.R. 445/2000 per le ipotesi di falsità in atti e dichiarazioni mendaci, e della decadenza dai benefici ex art. 75,</p>'
   +'<p><b>DICHIARA</b></p>'
   +'<p>1) che tutti i dati, le informazioni e i documenti forniti nell\'ambito del percorso di implementazione del Sistema di Gestione per la Qualità ISO 9001:2015 sono veritieri, completi e aggiornati;<br>'
   +'2) che i documenti trasmessi in copia sono conformi agli originali;<br>'
   +'3) di essere consapevole che il consulente elabora il sistema documentale sulla base delle presenti dichiarazioni e che dichiarazioni non veritiere lo sollevano da ogni responsabilità verso l\'ente di certificazione e i terzi;<br>'
   +'4) di impegnarsi a comunicare tempestivamente ogni variazione rilevante;<br>'
   +'5) di aver preso visione dell\'informativa privacy del percorso.</p>'
   +'<p>Luogo e data: '+fs[3]+', '+fs[4]+'</p>'
   +'<p style="margin-top:40pt">Firma del dichiarante ______________________________</p>'
   +'<p style="font-size:9pt;color:#666">Si allega copia fotostatica di documento d\'identità in corso di validità (art. 38 D.P.R. 445/2000).</p>';
  const html='<html><head><meta charset="utf-8"></head><body style="font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.6;max-width:19cm">'+body+'</body></html>';
  const blob=new Blob(['﻿',html],{type:'application/msword'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Autodichiarazione_DPR445_SGQ.doc';a.click();URL.revokeObjectURL(a.href);
}

/* ---- Embedded official files ---- */
const SGQFILES = [
 {
  "n": "MdQ_Rev.00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "ALL.A1_ANALISI_DEL_CONTESTO_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "ALL.B1_ANALISI_RISCHI_Rev00.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "ALL.C1_Norme_di_riferimento_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "ALL.D1_Schede_di_processo_Rev0.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "ALL.E1_POLITICA_AZIENDALE_Rev00.doc",
  "m": "application/msword"
 },
 {
  "n": "ALL.F1_INFRASTRUTTURE.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "ALL.G1_Matrice_delle_competenze_Rev00.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "ORGANIGRAMMA.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "PQ01_gestione_documenti_e_registrazioni_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ01all01_elenco_documentazione_Rev00.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "PQ02_controllo_e_valutazione_fornitori_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ02all01_VALUTAZIONE_FORNITORI_Rev00.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "PQ03_erogazione_del_servizio_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ03all04_Scheda_cantiere.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ04_Gestione_NC_AC_AM_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ04all01_Rapporto_non_conformita_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ04all02_Registro_NC_e_AC.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "PQ05_audit_interni_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ05all01_Programma_audit_interni.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ05all02_Check_list_Audit_Interno_ISO9001.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ05all04_Rapporto_Audit_interno.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ06_Misurazioni_analisi_miglioramento_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ06all01_Verbale_Riesame_di_Direzione.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ06all02_Obiettivi_e_Indicatori.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "PQ07_Gestione_risorse_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ07all02_Mansionari.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ07all03_Elenco_dipendenti_Rev00.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "PQ07all04_Registro_Formazione_dipendenti.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "PQ07all05_Rapporto_attivita_addestramento_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 },
 {
  "n": "PQ07all06_Elenco_mezzi_e_attrezzature_Rev00.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "PQ07all07_Registro_strumenti_e_taratura_Rev00.xlsx",
  "m": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
 },
 {
  "n": "PQ07all08_Scheda_gestione_strumento_Rev00.docx",
  "m": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 }
];
function dlFile(i){
  if(document.body.dataset.dcl!=="1"){ alert("Prima di scaricare i template va completata l'autodichiarazione DPR 445."); return; }
  const f=SGQFILES[i];
  fetch("/kit/files/"+encodeURIComponent(f.n)).then(r=>{if(!r.ok)throw new Error(r.status);return r.blob();}).then(b=>{
    const blob=new Blob([b],{type:f.m});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.n;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }).catch(e=>alert("Download non riuscito ("+f.n+"): "+e.message+". Se sei offline, apri l'app almeno una volta online per salvare i template."));
}

/* ---- Progress ---- */
function updateProgress(){
  const sels=$$(".task .status-sel");
  const done=sels.filter(s=>s.value==="3"||s.value==="4").length;
  const val=$$(".gv").filter(g=>g.dataset.state==="1").length;
  const dcl=document.body.dataset.dcl==="1"?1:0;
  const pct=Math.round(((dcl + done + val*0.5)/(1 + sels.length + $$(".gv").length*0.5))*100);
  document.getElementById("progFill").style.width=pct+"%";
  document.getElementById("progTxt").textContent=pct+"% · "+done+"/"+sels.length+" doc · "+val+" validati";
}

/* ---- Export / Import ---- */
function serialize(){
  return {
    _tipo:"sgq9001-percorso-completo", _versione:3,
    azienda:document.getElementById("companyName").value,
    esportato:new Date().toISOString(),
    dcl:{c:$$(".dclc").map(c=>c.checked), f:$$(".dclf").map(f=>f.value)},
    ana:{ck:$$("input.anack").map(c=>c.checked?1:0), logo:window.__logo||null},
    task:$$(".task .status-sel").map(s=>parseInt(s.value)),
    ta:$$("textarea.fld").map(t=>t.value),
    gi:$$(".gi").map(g=>({k:g.querySelector(".gi-ok").checked?1:0,p:g.querySelector(".gi-nome").value,d:g.querySelector(".gi-data").value})),
    gv:$$(".gv").map(v=>({e:v.querySelector(".gv-esito").value,p:v.querySelector(".gv-nome").value,d:v.querySelector(".gv-data").value,n:v.querySelector(".gv-note").value})),
    tabelle:$$("table.tmpl").map(t=>$$("tr",t).filter(r=>r.querySelector("td")).map(r=>$$("td",r).map(td=>td.classList.contains("edit")?td.textContent:null)))
  };
}
function exportData(){
  const blob=new Blob([JSON.stringify(serialize(),null,1)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download="sgq-percorso-completo-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(a.href);
}
function applyData(d){
    if(d._tipo!=="sgq9001-percorso-completo") throw new Error("File non riconosciuto");
    if((d._versione||1)<3) throw new Error("export creato con la versione precedente del file (ordine dei moduli diverso): va migrato dal consulente");
    if(d.ana){$$("input.anack").forEach((c,i)=>{if(d.ana.ck&&d.ana.ck[i]!=null)c.checked=!!d.ana.ck[i];}); if(d.ana.logo){window.__logo=d.ana.logo;applyLogo();}}
    document.getElementById("companyName").value=d.azienda||"";
    if(d.dcl){ $$(".dclc").forEach((c,i)=>{if(d.dcl.c&&d.dcl.c[i]!=null)c.checked=d.dcl.c[i];}); $$(".dclf").forEach((x,i)=>{if(d.dcl.f&&d.dcl.f[i]!=null)x.value=d.dcl.f[i];}); }
    $$(".task .status-sel").forEach((s,i)=>{if(d.task&&d.task[i]!=null){s.value=d.task[i];paintSel(s);}});
    $$("textarea.fld").forEach((t,i)=>{if(d.ta&&d.ta[i]!=null)t.value=d.ta[i];});
    $$(".gi").forEach((g,i)=>{const s=d.gi&&d.gi[i]; if(!s)return;
      g.querySelector(".gi-ok").checked=!!s.k; g.querySelector(".gi-nome").value=s.p||""; g.querySelector(".gi-data").value=s.d||"";});
    $$(".gv").forEach((v,i)=>{const s=d.gv&&d.gv[i]; if(!s)return;
      v.querySelector(".gv-esito").value=s.e||"0"; v.dataset.state=s.e||"0";
      v.querySelector(".gv-nome").value=s.p||""; v.querySelector(".gv-data").value=s.d||"";
      v.querySelector(".gv-note").value=s.n||"";
      v.querySelector(".gv-go").style.display=s.e==="1"?"block":"none";
      v.querySelector(".gv-open").style.display=s.e==="2"?"block":"none";});
    if(d.tabelle){$$("table.tmpl").forEach((t,ti)=>{const sv=d.tabelle[ti];if(!sv)return;
      let rows=$$("tr",t).filter(r=>r.querySelector("td"));
      while(rows.length<sv.length){addRow(t);rows=$$("tr",t).filter(r=>r.querySelector("td"));}
      rows.forEach((r,ri)=>{if(!sv[ri])return;$$("td",r).forEach((td,ci)=>{if(sv[ri][ci]!=null&&td.classList.contains("edit"))td.textContent=sv[ri][ci];});});});}
    dclCheck(); updateProgress();
}
function importData(input){
  const f=input.files[0]; if(!f) return;
  const rd=new FileReader();
  rd.onload=()=>{try{
    const d=JSON.parse(rd.result);
    applyData(d); saveNow();
    alert("Dati importati: compilazione ripresa ("+(d.esportato||"").slice(0,10)+").");
  }catch(e){alert("Import non riuscito: "+e.message);} input.value="";};
  rd.readAsText(f);
}

/* ---- Salvataggio sul server (host Next.js) ---- */
const HOST=window.SGQ_HOST||{};
let saveTimer=null;
function setSaveState(txt,err){const el=document.getElementById("saveState");if(!el)return;el.textContent=txt;el.classList.toggle("err",!!err);}
window.SGQ_setSaveState=setSaveState;
function saveNow(){clearTimeout(saveTimer);saveTimer=null;if(HOST.save)HOST.save(serialize());}
function scheduleSave(){if(window.__sgqApplying||HOST.readOnly)return;setSaveState("Modifiche da salvare…");clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,800);}
window.SGQ_isDirty=function(){return !!saveTimer;};
window.SGQ_flush=function(){if(saveTimer)saveNow();};
window.SGQ_serialize=function(){return serialize();};
window.SGQ_apply=function(d){window.__sgqApplying=true;try{if(d){window.__logo=(d.ana&&d.ana.logo)||null;applyData(d);}}finally{window.__sgqApplying=false;}};
function resetAll(){
  if(HOST.role!=="consulente"){alert("Solo il consulente può azzerare la compilazione del percorso.");return;}
  if(!confirm("Azzerare tutta la compilazione di questo percorso, per tutte le persone che ci lavorano? Esporta prima i dati se ti servono."))return;
  clearTimeout(saveTimer);saveTimer=null;window.__resetting=true;
  if(HOST.reset)HOST.reset();
}
document.addEventListener("input",scheduleSave);
document.addEventListener("change",scheduleSave);
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".addrow"))scheduleSave();});
const _applyLogo=applyLogo; applyLogo=function(){_applyLogo();scheduleSave();};
const _loadLogo=loadLogo; loadLogo=function(input){_loadLogo(input);setTimeout(scheduleSave,300);};
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&saveTimer&&!window.__resetting)saveNow();});
window.addEventListener("beforeunload",e=>{if(!window.__resetting&&(saveTimer||(HOST.isPending&&HOST.isPending()))){e.preventDefault();e.returnValue="";}});
$$(".dclc").forEach(c=>c.addEventListener("change",dclCheck));
$$(".dclf").forEach(f=>f.addEventListener("input",dclCheck));

enhanceTasks(); enhanceTables(); dclCheck(); updateProgress();
document.body.dataset.role=HOST.role||"";
if(HOST.role==="cliente"){$$(".gv select,.gv input,.gv textarea").forEach(el=>{el.disabled=true;el.title="Lo compila il consulente";});}
if(HOST.initial){window.SGQ_apply(HOST.initial);}
else if(HOST.azienda){document.getElementById("companyName").value=HOST.azienda;}

/* ===== Shell "La linea": fermate, indice degli step, navigazione ===== */
(function(){
  const STATIONS = {
    start:{name:"Come funziona", info:true},
    m0:{name:"Anagrafica", crumb:"Anagrafica · Richiesta di offerta"},
    dpr:{name:"Autodichiarazione DPR 445", gate:true},
    m2:{name:"PQ01 · Documenti e registrazioni", mod:1},
    m3:{name:"PQ02 · Fornitori", mod:2},
    m4:{name:"PQ03 · Erogazione del servizio", mod:3},
    m5:{name:"PQ04 · Non conformità e AC", mod:4},
    m6:{name:"PQ05 · Audit interni", mod:5},
    m7:{name:"PQ06 · Misurazioni e miglioramento", mod:6},
    m8:{name:"PQ07 · Gestione risorse", mod:7},
    m1:{name:"Manuale e Allegati", mod:8},
    m9:{name:"Chiusura del percorso"}
  };
  const LAST_KEY = "sgq9001:fermata:" + ((window.SGQ_HOST || {}).id || "");
  const svg = (id,cls) => '<svg class="ico'+(cls?' '+cls:'')+'" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  /* ---- 1. raggruppa i contenuti in fermate (l'ordine del DOM resta identico) ---- */
  const wrap = document.querySelector(".wrap");
  const kids = Array.from(wrap.children);
  const stations = [];
  let cur = null;
  function open(id){
    cur = document.createElement("section");
    cur.className = "station"; cur.dataset.id = id;
    cur.setAttribute("aria-labelledby", "h-" + id);
    stations.push(cur);
  }
  kids.forEach(el => {
    let startId = null;
    if (!cur) startId = "start";
    else if (el.id === "anaSec") startId = "m0";
    else if (el.id === "dpr") startId = "dpr";
    else if (el.classList.contains("head") && el.id && STATIONS[el.id]) startId = el.id;
    if (startId) open(startId);
    cur.appendChild(el);
  });
  stations.forEach(s => wrap.appendChild(s));
  const byId = Object.fromEntries(stations.map(s => [s.dataset.id, s]));

  // intestazione di ogni fermata
  stations.forEach(s => {
    const id = s.dataset.id;
    const h = s.querySelector(".head h1, h2.block-h");
    if (h) h.id = "h-" + id;
    if (id === "start") { const h1 = s.querySelector(".head h1"); if (h1) h1.textContent = "Percorso di certificazione ISO 9001"; }
    if (s.querySelector(".head h1")) {
      const h1 = s.querySelector(".head h1");
      h1.textContent = h1.textContent.replace(/^\s*Modulo\s+\d+\s*·\s*/, "").trim();
    }
  });

  // tasks: id, firme affiancate
  const tasksOf = s => Array.from(s.querySelectorAll(".task"));
  stations.forEach(s => {
    tasksOf(s).forEach((t, i) => {
      if (!t.id) t.id = "t-" + s.dataset.id + "-" + (i + 1);
      const gi = t.querySelector(":scope > .gi"), gv = t.querySelector(":scope > .gv");
      if (gi && gv) {
        const sign = document.createElement("div"); sign.className = "sign";
        gi.parentNode.insertBefore(sign, gi); sign.appendChild(gi); sign.appendChild(gv);
        const lab = gi.querySelector(".gichk");
        if (lab) { const sp = document.createElement("span"); Array.from(lab.childNodes).forEach(n => { if (!(n.tagName === "INPUT")) sp.appendChild(n); }); lab.appendChild(sp); }
        const git = gi.querySelector(".gi-t"); if (git) git.innerHTML = "1° livello · Approvazione interna<small>Azienda o compilatore</small>";
        const gvt = gv.querySelector(".gv-t"); if (gvt) gvt.innerHTML = "2° livello · Validazione del consulente<small>Consulente o tutor</small>";
      }
    });
  });

  // meta, indice degli step e "prossima fermata"
  const order = stations.map(s => s.dataset.id);
  stations.forEach((s, idx) => {
    const id = s.dataset.id, ts = tasksOf(s);
    const head = s.querySelector(".head");
    if (ts.length && head) {
      const meta = document.createElement("div"); meta.className = "st-meta"; meta.dataset.meta = "1";
      head.appendChild(meta);
      const ol = document.createElement("ol"); ol.className = "stepindex"; ol.setAttribute("aria-label", "Step di questa fermata");
      head.parentNode.insertBefore(ol, head.nextSibling);
    }
    const pager = document.createElement("div"); pager.className = "pager";
    const nextId = order[idx + 1], prevId = order[idx - 1];
    pager.innerHTML =
      (nextId ? '<div class="nx"><small>Prossima fermata</small><b>' + esc(STATIONS[nextId].name) + '</b>' +
                (prevId ? '<a class="prev" href="#' + prevId + '">' + svg("left") + esc(STATIONS[prevId].name) + '</a>' : '') + '</div>' +
                '<a class="btn pri" href="#' + nextId + '">Continua ' + svg("right") + '</a>'
              : '<div class="nx"><small>Capolinea</small><b>Percorso completato quando tutte le fermate sono validate</b>' +
                (prevId ? '<a class="prev" href="#' + prevId + '">' + svg("left") + esc(STATIONS[prevId].name) + '</a>' : '') + '</div>' +
                '<button class="btn" type="button" onclick="window.print()">' + svg("print") + 'Stampa report</button>');
    s.appendChild(pager);
  });

  /* ---- 2. stato ---- */
  const STATI = ["Da iniziare","In lavorazione","Caricato per revisione","Completato","N.A."];
  function taskState(t){
    const sel = t.querySelector(".status-sel");
    const st = sel ? parseInt(sel.value, 10) || 0 : 0;
    const gi = !!(t.querySelector(".gi-ok") || {}).checked;
    const gv = (t.querySelector(".gv") || {dataset:{}}).dataset.state || "0";
    const ok = (st === 3 || st === 4) && gv === "1";
    return {st, gi, gv, ok, rev: gv === "2", touched: st > 0 || gi || gv !== "0"};
  }
  function splitTitle(t){
    const raw = (t.querySelector("h3") || {}).textContent || "";
    const m = raw.match(/^\s*(\d+)\s*·\s*(.*)$/);
    const clause = Array.from(t.querySelectorAll(".meta .clause")).map(c => c.textContent.trim()).join(" · ");
    return m ? {n:m[1], title:m[2].trim(), sub:clause} : {n:"", title:raw.trim(), sub:clause};
  }
  function stationState(id){
    const s = byId[id], ts = tasksOf(s).map(taskState);
    const dcl = document.body.dataset.dcl === "1";
    if (STATIONS[id].info) return {cls:"info", sub:"Leggi prima di iniziare"};
    if (STATIONS[id].gate) return dcl ? {cls:"ok", sub:"Dichiarazione resa"} : {cls:"wip", sub:"Obbligatoria · sblocca il percorso"};
    const done = ts.filter(x => x.st === 3 || x.st === 4).length, okN = ts.filter(x => x.ok).length;
    const locked = !dcl && id !== "m0" && order.indexOf(id) > order.indexOf("dpr");
    const base = {done, okN, n: ts.length};
    if (ts.some(x => x.rev)) return Object.assign(base, {cls:"rev", sub:"Revisione richiesta"});
    if (ts.length && okN === ts.length) return Object.assign(base, {cls:"ok", sub:ts.length + " di " + ts.length + " · validato"});
    if (locked) return Object.assign(base, {cls:"lock", sub:"Bloccato fino all'autodichiarazione"});
    if (ts.some(x => x.touched)) return Object.assign(base, {cls:"wip", sub:done + " di " + ts.length + " completati"});
    return Object.assign(base, {cls:"todo", sub:ts.length + " step"});
  }

  /* ---- 3. rendering ---- */
  const line = document.getElementById("line");
  line.innerHTML = order.map(id => {
    const n = tasksOf(byId[id]).length;
    return '<li data-id="' + id + '" style="--grow:' + (1 + n * 0.32).toFixed(2) + '"><a href="#' + id + '">' +
      '<span class="dot">' + svg("check") + '</span><span class="st-txt"><span class="st-name">' + esc(STATIONS[id].name) +
      '</span><span class="st-sub"></span></span></a></li>';
  }).join("");

  let active = null;
  function render(){
    order.forEach(id => {
      const li = line.querySelector('li[data-id="' + id + '"]'), st = stationState(id);
      li.className = st.cls + (id === active ? " cur" : "");
      let sub = st.sub;
      if (id === active && st.n) sub = "Sei qui · " + st.done + " di " + st.n + " completati";
      else if (id === active) sub = "Sei qui";
      li.querySelector(".st-sub").textContent = sub;
      const a = li.querySelector("a");
      if (id === active) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
      // meta e indice della fermata
      const s = byId[id], meta = s.querySelector("[data-meta]"), ol = s.querySelector(".stepindex");
      if (meta) {
        const modTxt = STATIONS[id].mod ? (STATIONS[id].mod <= 7 ? "Modulo " + STATIONS[id].mod + " di 7" : "Modulo 8 · Manuale") : null;
        meta.innerHTML = (modTxt ? "<span>" + modTxt + "</span>" : "") + "<span><b>" + st.n + "</b> step</span><span><b>" + st.done + "</b> completati</span><span><b>" + st.okN + "</b> validati dal consulente</span>";
      }
      if (ol) {
        ol.innerHTML = tasksOf(s).map(t => {
          const x = taskState(t), tt = splitTitle(t);
          const cls = x.rev ? "s-rev" : x.ok ? "s-ok" : x.st === 4 ? "s-na" : x.touched ? "s-wip" : "";
          const num = x.ok ? svg("check") : (tt.n || svg("flag"));
          return '<li class="' + cls + '"><a href="#' + t.id + '" data-task="' + t.id + '"><span class="si-n">' + num + '</span>' +
            '<span class="si-t">' + esc(tt.title) + (tt.sub ? '<small>' + esc(tt.sub) + '</small>' : '') + '</span>' +
            '<span class="pill p' + x.st + '">' + STATI[x.st] + '</span>' +
            '<span class="si-ap"><span><i class="mk' + (x.gi ? ' y' : '') + '">' + (x.gi ? svg("check") : '') + '</i>Interna</span>' +
            '<span><i class="mk' + (x.gv === "1" ? ' y' : x.gv === "2" ? ' n' : '') + '">' + (x.gv === "1" ? svg("check") : x.gv === "2" ? svg("pen") : '') + '</i>Consulente</span></span></a></li>';
        }).join("");
      }
    });
    // pannello revisioni
    const revs = [];
    order.forEach(id => tasksOf(byId[id]).forEach(t => { if (taskState(t).rev) revs.push({id, t}); }));
    const rl = document.getElementById("revList"), rc = document.getElementById("revCard");
    rc.classList.toggle("empty-rev", !revs.length);
    rl.innerHTML = revs.length
      ? revs.map(r => '<li><a href="#' + r.t.id + '">' + esc(splitTitle(r.t).title) + '<small>' + esc(STATIONS[r.id].name) + '</small></a></li>').join("")
      : '';
    document.getElementById("revEmpty").hidden = !!revs.length;
  }
  let raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
  document.addEventListener("change", schedule);
  document.addEventListener("input", schedule);

  // percentuale grande nel pannello
  const _upd = window.updateProgress;
  window.updateProgress = function(){
    _upd();
    const m = (document.getElementById("progTxt").textContent || "").match(/^(\d+)%\s*·\s*(\d+)\/(\d+)\s*doc\s*·\s*(\d+)\s*validati/);
    if (m) {
      document.getElementById("progPct").innerHTML = m[1] + "%<small>del percorso</small>";
      document.getElementById("progTxt").textContent = m[2] + " di " + m[3] + " step completati · " + m[4] + " validati";
    }
    schedule();
  };
  updateProgress = window.updateProgress;

  /* ---- 4. navigazione ---- */
  function go(hash, opts){
    opts = opts || {};
    const raw = (hash || "").replace(/^#/, "");
    let target = raw ? document.getElementById(raw) : null;
    let st = byId[raw] || (target && target.closest(".station"));
    if (!st) { st = byId[localStorage.getItem(LAST_KEY)] || byId.start; target = null; }
    const id = st.dataset.id, changed = id !== active;
    stations.forEach(s => { s.hidden = s !== st; });
    active = id;
    try { localStorage.setItem(LAST_KEY, id); } catch(e) {}
    document.getElementById("crumb").innerHTML = "Percorso › <b>" + esc(STATIONS[id].crumb || STATIONS[id].name) + "</b>";
    document.title = STATIONS[id].name + " · SGQ ISO 9001";
    toggleNav(false);
    render();
    const focusTask = target && target !== st && !byId[raw] && target.classList.contains("task");
    if (target && !byId[raw] && target !== st.querySelector(".head")) {
      target.scrollIntoView({behavior: changed || opts.instant ? "auto" : "smooth", block: "start"});
      if (focusTask) { target.classList.add("flash"); setTimeout(() => target.classList.remove("flash"), 1600); }
    } else if (changed || byId[raw]) {
      window.scrollTo(0, 0);
      setTimeout(() => window.scrollTo(0, 0), 0); // dopo lo scroll nativo verso l'ancora
      if (!opts.instant) { const h = document.getElementById("h-" + id); if (h) { h.tabIndex = -1; h.focus({preventScroll:true}); } }
    }
  }
  window.addEventListener("hashchange", () => go(location.hash));

  window.toggleNav = function(force){
    const on = typeof force === "boolean" ? force : !document.body.classList.contains("nav-open");
    document.body.classList.toggle("nav-open", on);
    const b = document.querySelector(".menu-btn"); if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
  };
  document.addEventListener("keydown", e => { if (e.key === "Escape") toggleNav(false); });

  /* ---- 5. stampa del report completo ---- */
  window.addEventListener("beforeprint", () => { if (!document.body.classList.contains("pm") && !document.body.classList.contains("pa")) document.body.classList.add("printall"); });
  window.addEventListener("afterprint", () => document.body.classList.remove("printall"));

  // il salvataggio automatico cancella lo stato della fermata solo con "Azzera"
  const _reset = window.resetAll;
  window.resetAll = function(){ try { localStorage.removeItem(LAST_KEY); } catch(e) {} _reset(); };
  resetAll = window.resetAll;

  updateProgress();
  go(location.hash, {instant:true});
})();
