/* Service worker: rende l'app disponibile offline (template inclusi). */
const CACHE="sgq9001-v1";
const ASSETS=[
 "./",
 "index.html",
 "css/app.css",
 "js/manuale.js",
 "js/helps.js",
 "js/app.js",
 "js/pwa.js",
 "manifest.webmanifest",
 "icons/icon.svg",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "files/MdQ_Rev.00.docx",
 "files/ALL.A1_ANALISI_DEL_CONTESTO_Rev00.docx",
 "files/ALL.B1_ANALISI_RISCHI_Rev00.xlsx",
 "files/ALL.C1_Norme_di_riferimento_Rev00.docx",
 "files/ALL.D1_Schede_di_processo_Rev0.xlsx",
 "files/ALL.E1_POLITICA_AZIENDALE_Rev00.doc",
 "files/ALL.F1_INFRASTRUTTURE.docx",
 "files/ALL.G1_Matrice_delle_competenze_Rev00.xlsx",
 "files/ORGANIGRAMMA.xlsx",
 "files/PQ01_gestione_documenti_e_registrazioni_Rev00.docx",
 "files/PQ01all01_elenco_documentazione_Rev00.xlsx",
 "files/PQ02_controllo_e_valutazione_fornitori_Rev00.docx",
 "files/PQ02all01_VALUTAZIONE_FORNITORI_Rev00.xlsx",
 "files/PQ03_erogazione_del_servizio_Rev00.docx",
 "files/PQ03all04_Scheda_cantiere.docx",
 "files/PQ04_Gestione_NC_AC_AM_Rev00.docx",
 "files/PQ04all01_Rapporto_non_conformita_Rev00.docx",
 "files/PQ04all02_Registro_NC_e_AC.xlsx",
 "files/PQ05_audit_interni_Rev00.docx",
 "files/PQ05all01_Programma_audit_interni.docx",
 "files/PQ05all02_Check_list_Audit_Interno_ISO9001.docx",
 "files/PQ05all04_Rapporto_Audit_interno.docx",
 "files/PQ06_Misurazioni_analisi_miglioramento_Rev00.docx",
 "files/PQ06all01_Verbale_Riesame_di_Direzione.docx",
 "files/PQ06all02_Obiettivi_e_Indicatori.xlsx",
 "files/PQ07_Gestione_risorse_Rev00.docx",
 "files/PQ07all02_Mansionari.docx",
 "files/PQ07all03_Elenco_dipendenti_Rev00.xlsx",
 "files/PQ07all04_Registro_Formazione_dipendenti.xlsx",
 "files/PQ07all05_Rapporto_attivita_addestramento_Rev00.docx",
 "files/PQ07all06_Elenco_mezzi_e_attrezzature_Rev00.xlsx",
 "files/PQ07all07_Registro_strumenti_e_taratura_Rev00.xlsx",
 "files/PQ07all08_Scheda_gestione_strumento_Rev00.docx"
];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>encodeURI(a)))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  e.respondWith(
    fetch(e.request).then(r=>{
      if(r.ok && new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}
      return r;
    }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html")))
  );
});
