"""Genera la webapp (cartella webapp/) a partire da isoagile.html.

Uso:  python tools/build_webapp.py
Il file sorgente isoagile.html non viene modificato.
"""
import base64, json, re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "isoagile.html"
OUT = ROOT / "webapp"
VERSION = "2"

html = SRC.read_text(encoding="utf-8")

# ---------- CSS ----------
styles = re.findall(r"<style>(.*?)</style>", html, flags=re.S)
assert len(styles) == 2, len(styles)
# Lo stile originale è sostituito dal design "La linea" (tools/assets/app.css).
ASSETS = ROOT / "tools" / "assets"
css = (ASSETS / "app.css").read_text(encoding="utf-8")
shell_js = (ASSETS / "shell.js").read_text(encoding="utf-8")
FONTS = sorted(p.name for p in (ASSETS / "fonts").glob("*.woff2"))

# Le emoji usate come icone vengono tolte: le icone sono SVG.
EMOJI = re.compile(r"[\U0001F000-\U0001FAFF☀-➿⬀-⯿⌀-⏿][️‍]?\s?|️|‍")


def strip_emoji(text):
    return EMOJI.sub("", text)

# ---------- Scripts ----------
scripts = re.findall(r"<script>(.*?)</script>", html, flags=re.S)
assert len(scripts) == 3, len(scripts)
manuale_js, helps_js, app_js = (s.strip("\n") + "\n" for s in scripts)

# Template incorporati -> file reali
m = re.search(r"^const SGQFILES = (\[.*\]);\s*$", app_js, flags=re.M)
assert m, "SGQFILES non trovato"
files = json.loads(m.group(1))
meta = [{"n": f["n"], "m": f["m"]} for f in files]
app_js = app_js[: m.start()] + "const SGQFILES = " + json.dumps(meta, ensure_ascii=False, indent=1) + ";" + app_js[m.end():]


def sub_once(pattern, repl, text):
    new, n = re.subn(pattern, lambda _m: repl, text, count=1, flags=re.S)
    assert n == 1, f"pattern non trovato: {pattern[:60]}"
    return new


# dlFile: fetch dal file statico invece che decodificare base64
app_js = sub_once(
    r"function dlFile\(i\)\{.*?\n\}\n",
    """function dlFile(i){
  if(document.body.dataset.dcl!=="1"){ alert("Prima di scaricare i template va completata l'autodichiarazione DPR 445 in testa alla pagina."); return; }
  const f=SGQFILES[i];
  fetch("files/"+encodeURIComponent(f.n)).then(r=>{if(!r.ok)throw new Error(r.status);return r.blob();}).then(b=>{
    const blob=new Blob([b],{type:f.m});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.n;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }).catch(e=>alert("Download non riuscito ("+f.n+"): "+e.message+". Se sei offline, apri l'app almeno una volta online per salvare i template."));
}
""",
    app_js,
)

# importData -> applyData(d) riusabile + importData
app_js = sub_once(
    r"function importData\(input\)\{.*?\n  rd.readAsText\(f\);\n\}\n",
    """function applyData(d){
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
""",
    app_js,
)

app_js_base = app_js

# Variante Next.js: lo stato si salva sul server tramite window.SGQ_HOST
app_js_next = sub_once(
    r"let dirty=false;.*$",
    """/* ---- Salvataggio sul server (host Next.js) ---- */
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
""",
    app_js,
).replace('fetch("files/"+encodeURIComponent(f.n))', 'fetch("/kit/files/"+encodeURIComponent(f.n))')
assert "/kit/files/" in app_js_next

# Avvio: dirty/beforeunload -> salvataggio automatico locale
app_js = sub_once(
    r"let dirty=false;.*$",
    """/* ---- Salvataggio automatico (localStorage) ---- */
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
""",
    app_js,
)

# ---------- HTML ----------
page = html
head_extra = """<script>
/* Se aperta come /webapp (senza slash) i percorsi relativi si rompono: aggiunge lo slash. */
(function(p){if(location.protocol.indexOf("http")===0&&p.slice(-1)!=="/"&&!/\\.[a-z0-9]+$/i.test(p))location.replace(p+"/"+location.search+location.hash);})(location.pathname);
</script>
<meta name="theme-color" content="#12403c">
<link rel="preload" href="fonts/titillium-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/titillium-700-latin.woff2" as="font" type="font/woff2" crossorigin>
<meta name="description" content="Percorso guidato di implementazione del Sistema di Gestione per la Qualità ISO 9001:2015.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icons/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<link rel="stylesheet" href="css/app.css">"""
page = page.replace("<style>" + styles[0] + "</style>", head_extra, 1)
page = page.replace("<style>" + styles[1] + "</style>", "", 1)
names = ["js/manuale.js", "js/helps.js", "js/app.js"]
for s, n in zip(scripts, names):
    tag = "<script>" + s + "</script>"
    assert page.count(tag) == 1
    page = page.replace(tag, f'<script src="{n}"></script>' + ('\n<script src="js/shell.js"></script>' if n == "js/app.js" else ""), 1)

# ---- Guscio dell'app: barra della linea, barra superiore, pannello ----
SPRITE = """<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
 <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
 <symbol id="i-left" viewBox="0 0 24 24"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></symbol>
 <symbol id="i-right" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></symbol>
 <symbol id="i-print" viewBox="0 0 24 24"><path d="M6 9V3h12v6"/><rect x="6" y="14" width="12" height="7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/></symbol>
 <symbol id="i-pen" viewBox="0 0 24 24"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></symbol>
 <symbol id="i-flag" viewBox="0 0 24 24"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></symbol>
 <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></symbol>
 <symbol id="i-upload" viewBox="0 0 24 24"><path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></symbol>
 <symbol id="i-export" viewBox="0 0 24 24"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></symbol>
 <symbol id="i-reset" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></symbol>
 <symbol id="i-install" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="m9 9 3 3 3-3M12 6v6"/></symbol>
</svg>"""
SHELL_TOP = SPRITE + """
<div class="app">
<aside class="rail" id="rail" aria-label="Percorso">
  <div class="rail-brand"><img src="icons/icon.svg" alt=""><div><b>SGQ ISO 9001</b><small>Percorso di certificazione</small></div></div>
  <label class="rail-firm"><span>Azienda</span><input class="company" id="companyName" value="" placeholder="Nome dell'azienda" autocomplete="organization"></label>
  <nav aria-label="Fermate del percorso"><ol class="line" id="line"></ol></nav>
  <div class="rail-foot">
    <button type="button" id="installBtn" hidden onclick="installApp()"><svg class="ico" aria-hidden="true"><use href="#i-install"/></svg>Installa l'app</button>
    <button type="button" onclick="resetAll()"><svg class="ico" aria-hidden="true"><use href="#i-reset"/></svg>Azzera compilazione</button>
  </div>
</aside>
<div class="scrim" onclick="toggleNav(false)"></div>
<div class="main">
  <header class="topbar">
    <button type="button" class="btn ghost menu-btn" onclick="toggleNav()" aria-label="Mostra il percorso" aria-expanded="false" aria-controls="rail"><svg class="ico" aria-hidden="true"><use href="#i-menu"/></svg></button>
    <div class="crumb" id="crumb"></div>
    <span class="save-st" id="saveState" role="status"></span>
    <button type="button" class="btn" onclick="document.getElementById('importFile').click()" title="Riprendi da un file esportato"><svg class="ico" aria-hidden="true"><use href="#i-upload"/></svg><span class="lbl">Importa</span></button>
    <input type="file" id="importFile" accept=".json" hidden onchange="importData(this)">
    <button type="button" class="btn" onclick="window.print()" title="Stampa tutto il compilato"><svg class="ico" aria-hidden="true"><use href="#i-print"/></svg><span class="lbl">Stampa report</span></button>
    <button type="button" class="btn pri" onclick="exportData()" title="Scarica un file con tutti i dati, da inviare al consulente o reimportare"><svg class="ico" aria-hidden="true"><use href="#i-export"/></svg><span class="lbl">Esporta dati</span></button>
  </header>
  <div class="layout">
<div class="wrap">"""
PANEL = """
<aside class="panel" aria-label="Riepilogo">
  <section class="pcard"><h2>Avanzamento</h2><div class="prog-big" id="progPct">0%</div><div class="prog-bar"><i id="progFill"></i></div><p class="prog-txt" id="progTxt">0%</p></section>
  <section class="pcard" id="revCard"><h2>Revisioni richieste</h2><ul class="revlist" id="revList"></ul><p id="revEmpty" style="font-size:14px;color:var(--ink-3)">Nessuna: il consulente non ha chiesto correzioni.</p></section>
  <section class="pcard legendcard"><h2>Le due firme di ogni step</h2><div class="legend"><span><b>1° livello</b> · chi compila in azienda dichiara di aver letto e approvato.</span><span><b>2° livello</b> · il consulente valida oppure chiede una revisione.</span><span>Lo step è chiuso solo con entrambe.</span></div></section>
</aside>
  </div>
</div>
</div>
"""
page = sub_once(r'<div class="toolbar">.*?<div class="wrap">', SHELL_TOP, page)
page = sub_once(r'</div>\s*<script src="js/manuale.js"></script>', '</div>' + PANEL + '\n<script src="js/manuale.js"></script>', page)
page = page.replace('class="dlbtn" onclick="stampa', 'class="dlbtn print" onclick="stampa')
page = page.replace('<button class="help-x" onclick="closeHelp()">', '<button class="help-x" onclick="closeHelp()" aria-label="Chiudi">')
page = page.replace('<html lang="it">', '<html lang="it">', 1)

# Testi che parlavano della vecchia pagina unica
LOCKED = re.compile(r'<div class="locked-note">[^<]*?Compila prima l\'autodichiarazione DPR 445 in testa alla pagina\.</div>')
page, nlock = LOCKED.subn('<div class="locked-note"><span>Per scaricare i template serve prima l\'<a href="#dpr">autodichiarazione DPR 445</a>.</span></div>', page)
assert nlock > 30, nlock
page = page.replace("indicata nella barra in alto", "indicata nel campo Azienda")
body_start = page.index("<body")
page = page[:body_start] + strip_emoji(page[body_start:])
for name in ("app_js", "app_js_next", "manuale_js", "helps_js"):
    src = globals()[name].replace(" in testa alla pagina", "").replace("＋ riga", "Aggiungi riga")
    src = src.replace("📝 Note: canale scelto, file caricato dove, questioni aperte per il consulente…", "Note: canale scelto, dove avete caricato il file, domande aperte per il consulente…")
    globals()[name] = strip_emoji(src)

# ---------- Scrittura: risorse per l'app Next.js ----------
PUBLIC_KIT = ROOT / "public" / "kit"
SRC_KIT = ROOT / "src" / "kit"
PUBLIC_KIT.mkdir(parents=True, exist_ok=True)
for child in PUBLIC_KIT.iterdir():
    shutil.rmtree(child) if child.is_dir() else child.unlink()
SRC_KIT.mkdir(parents=True, exist_ok=True)
for d in ["files", "fonts"]:
    (PUBLIC_KIT / d).mkdir()
for fn in FONTS:
    shutil.copyfile(ASSETS / "fonts" / fn, PUBLIC_KIT / "fonts" / fn)
for f in files:
    (PUBLIC_KIT / "files" / f["n"]).write_bytes(base64.b64decode(f["b"]))

ICON = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="104" fill="#12403c"/>
<path d="M150 266l72 72 140-150" fill="none" stroke="#86d6ab" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
"""
(PUBLIC_KIT / "icon.svg").write_text(ICON, encoding="utf-8")
(ROOT / "src" / "app").mkdir(parents=True, exist_ok=True)
(ROOT / "src" / "app" / "icon.svg").write_text(ICON, encoding="utf-8")

# Motore: un unico script classico, caricato una volta per pagina
shell_next = shell_js.replace('const LAST_KEY = "sgq9001-percorso-completo:fermata";',
                              'const LAST_KEY = "sgq9001:fermata:" + ((window.SGQ_HOST || {}).id || "");')
assert shell_next != shell_js
engine = "/* Generato da tools/build_webapp.py: non modificare a mano. */\n" + "\n".join([manuale_js, helps_js, app_js_next, shell_next])
(PUBLIC_KIT / "engine.js").write_text(engine, encoding="utf-8")
import hashlib
(SRC_KIT / "version.ts").write_text(
    "// Generato da tools/build_webapp.py\nexport const ENGINE_VERSION = \"" + hashlib.sha1(engine.encode("utf-8")).hexdigest()[:10] + "\";\n",
    encoding="utf-8")

# Markup del percorso (guscio + contenuti del kit + finestra di aiuto)
a0 = page.index('<svg xmlns="http://www.w3.org/2000/svg" style="display:none">')
a1 = page.index('<script src="js/manuale.js"></script>')
h0 = page.index('<div id="helpOv"')
h1 = page.index('<script src="js/helps.js"></script>')
kit = page[a0:a1] + page[h0:h1]


def must_replace(text, old, new):
    assert old in text, old
    return text.replace(old, new, 1)


kit = must_replace(kit, '<img src="icons/icon.svg" alt="">', '<img src="/kit/icon.svg" alt="">')
kit = re.sub(r'\s*<button type="button" id="installBtn".*?</button>', "", kit, count=1, flags=re.S)
kit = must_replace(kit, '<button type="button" onclick="resetAll()">', '<button type="button" class="reset-btn" onclick="resetAll()">')
kit = must_replace(kit, '<div class="crumb" id="crumb"></div>', '<div id="hostLeft" class="host-slot"></div>\n    <div class="crumb" id="crumb"></div>')
kit = must_replace(kit, '<span class="lbl">Esporta dati</span></button>', '<span class="lbl">Esporta dati</span></button>\n    <div id="hostRight" class="host-slot"></div>')
(SRC_KIT / "kit-html.ts").write_text(
    "// Generato da tools/build_webapp.py: non modificare a mano.\nexport const KIT_HTML = " + json.dumps(kit, ensure_ascii=False) + ";\n",
    encoding="utf-8")
(SRC_KIT / "kit.css").write_text(css.replace("url(../fonts/", "url(/kit/fonts/"), encoding="utf-8")
(SRC_KIT / "files.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")

print(f"Kit generato: public/kit ({len(files)} template), src/kit (markup e stile)")
