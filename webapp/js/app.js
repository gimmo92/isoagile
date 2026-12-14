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
      if(kk){const hb=document.createElement("button");hb.type="button";hb.className="helpbtn";hb.textContent="🧭 Aiuto";hb.addEventListener("click",()=>showHelp(kk));meta.appendChild(hb);}
    }
    const ta=document.createElement("textarea"); ta.className="fld task-note";
    ta.placeholder="📝 Note: canale scelto, file caricato dove, questioni aperte per il consulente…";
    t.appendChild(ta);
    const gi=document.createElement("div"); gi.className="gi";
    gi.innerHTML='<div class="gi-t">🏢 1° livello · Approvazione di lettura — interno azienda / compilatore</div>'
      +'<label class="gichk"><input type="checkbox" class="gi-ok"> Dichiaro di aver <b>letto e approvato</b> i contenuti consegnati in questo step</label>'
      +'<div class="gv-row" style="margin-top:7px"><input class="gi-nome" placeholder="Nome e ruolo (es. compilatore, RSQ, titolare)"><input class="gi-data" placeholder="Data" style="width:110px"></div>';
    t.appendChild(gi);
    gi.querySelector(".gi-ok").addEventListener("change",()=>{updateProgress();});
    const gv=document.createElement("div"); gv.className="gv"; gv.dataset.state="0";
    gv.innerHTML='<div class="gv-t">👤 2° livello · Validazione del consulente / tutor</div>'
      +'<div class="gv-row"><select class="gv-esito"><option value="0">In attesa di revisione</option><option value="1">✔ Documento validato — si procede</option><option value="2">✎ Revisione richiesta — step aperto</option></select>'
      +'<input class="gv-nome" placeholder="Nome consulente/tutor"><input class="gv-data" placeholder="Data" style="width:110px"></div>'
      +'<textarea class="gv-note" placeholder="Esito revisione del documento, richieste, riferimenti…"></textarea>'
      +'<div class="gv-go" style="display:none">🟢 Step chiuso: approvazione di lettura interna + validazione del consulente/tutor.</div>'
      +'<div class="gv-open" style="display:none">🔴 <b>Step aperto:</b> il consulente/tutor ha richiesto una revisione. Correggere e riconsegnare — senza la sua approvazione finale non si procede allo step successivo.</div>';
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
function enhanceTables(){$$("table.tmpl").forEach(t=>{markEditable(t);const b=document.createElement("button");b.className="addrow";b.textContent="＋ riga";b.addEventListener("click",()=>addRow(t));t.parentNode.insertBefore(b,t.nextSibling);});}

/* ---- Disclaimer gating ---- */
function dclCheck(){
  const allC=$$(".dclc").every(c=>c.checked);
  const fs=$$(".dclf");
  const okF=fs[0].value.trim()!=="" && fs[4].value.trim()!=="";
  const ok=allC&&okF;
  document.body.dataset.dcl=ok?"1":"0";
  const st=document.getElementById("dclState");
  st.className="dcl-state "+(ok?"ok":"no");
  st.textContent=ok?"✅ Autodichiarazione resa da "+fs[0].value+" — percorso sbloccato. Ricorda di consegnare la versione firmata.":"🔒 Percorso bloccato: completa le 5 dichiarazioni e i dati del dichiarante per iniziare.";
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
  if(document.body.dataset.dcl!=="1"){ alert("Prima di scaricare i template va completata l'autodichiarazione DPR 445 in testa alla pagina."); return; }
  const f=SGQFILES[i];
  fetch("files/"+encodeURIComponent(f.n)).then(r=>{if(!r.ok)throw new Error(r.status);return r.blob();}).then(b=>{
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

/* ---- Salvataggio automatico (localStorage) ---- */
const STORE_KEY="sgq9001-percorso-completo:stato";
let saveTimer=null, saveFailed=false;
function setSaveState(txt,err){const el=document.getElementById("saveState");if(!el)return;el.textContent=txt;el.classList.toggle("err",!!err);}
function saveNow(){
  clearTimeout(saveTimer); saveTimer=null;
  try{
    localStorage.setItem(STORE_KEY,JSON.stringify(serialize()));
    saveFailed=false;
    setSaveState("✓ Salvato "+new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}));
  }catch(e){
    saveFailed=true;
    setSaveState("⚠ Salvataggio locale non riuscito: usa Esporta dati",true);
  }
}
function scheduleSave(){setSaveState("Salvataggio…");clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,600);}
function restoreSaved(){
  let raw=null; try{raw=localStorage.getItem(STORE_KEY);}catch(e){}
  if(!raw) return false;
  try{applyData(JSON.parse(raw));setSaveState("✓ Compilazione ripristinata");return true;}
  catch(e){console.warn("Stato salvato non valido:",e);return false;}
}
function resetAll(){
  if(!confirm("Azzerare tutto il compilato? I dati salvati in questo browser verranno cancellati (esporta prima se ti servono).")) return;
  clearTimeout(saveTimer); saveTimer=null;
  try{localStorage.removeItem(STORE_KEY);}catch(e){}
  window.__resetting=true; location.reload();
}

document.addEventListener("input",scheduleSave);
document.addEventListener("change",scheduleSave);
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".addrow"))scheduleSave();});
const _applyLogo=applyLogo; applyLogo=function(){_applyLogo();scheduleSave();};
const _loadLogo=loadLogo; loadLogo=function(input){_loadLogo(input);setTimeout(scheduleSave,300);};
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&saveTimer&&!window.__resetting)saveNow();});
window.addEventListener("pagehide",()=>{if(saveTimer&&!window.__resetting)saveNow();});
window.addEventListener("beforeunload",e=>{if(saveFailed){e.preventDefault();e.returnValue="";}});
$$(".dclc").forEach(c=>c.addEventListener("change",dclCheck));
$$(".dclf").forEach(f=>f.addEventListener("input",dclCheck));

enhanceTasks(); enhanceTables(); dclCheck(); updateProgress();
restoreSaved();
