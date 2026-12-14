"""Genera la webapp (cartella webapp/) a partire da isoagile.html.

Uso:  python tools/build_webapp.py
Il file sorgente isoagile.html non viene modificato.
"""
import base64, json, re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "isoagile.html"
OUT = ROOT / "webapp"
VERSION = "1"

html = SRC.read_text(encoding="utf-8")

# ---------- CSS ----------
styles = re.findall(r"<style>(.*?)</style>", html, flags=re.S)
assert len(styles) == 2, len(styles)
css = "\n".join(s.strip("\n") for s in styles)
css += """

/* ---- webapp ---- */
.toolbar .save-st{font-size:11.5px;color:#cfcdc6;white-space:nowrap;}
.toolbar .save-st.err{color:#fca5a5;font-weight:700;}
.toolbar #installBtn{display:none;background:#1f7a4d;border-color:#1f7a4d;}
@media print{.toolbar .save-st,.toolbar #installBtn{display:none !important;}}
"""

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

pwa_js = """/* ---- PWA: service worker + installazione ---- */
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(e=>console.warn("SW non registrato:",e)));
}
let __installEvt=null;
window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault(); __installEvt=e;
  const b=document.getElementById("installBtn"); if(b) b.style.display="inline-block";
});
function installApp(){
  if(!__installEvt) return;
  __installEvt.prompt();
  __installEvt.userChoice.finally(()=>{__installEvt=null;document.getElementById("installBtn").style.display="none";});
}
window.addEventListener("appinstalled",()=>{const b=document.getElementById("installBtn"); if(b) b.style.display="none";});
"""

# ---------- HTML ----------
page = html
head_extra = """<script>
/* Se aperta come /webapp (senza slash) i percorsi relativi si rompono: aggiunge lo slash. */
(function(p){if(location.protocol.indexOf("http")===0&&p.slice(-1)!=="/"&&!/\\.[a-z0-9]+$/i.test(p))location.replace(p+"/"+location.search+location.hash);})(location.pathname);
</script>
<meta name="theme-color" content="#37352f">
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
    page = page.replace(tag, f'<script src="{n}"></script>' + ('\n<script src="js/pwa.js"></script>' if n == "js/app.js" else ""), 1)

page = sub_once(
    r"""<button onclick="if\(confirm\('Azzerare tutto.*?location\.reload\(\)">↺ Azzera</button>""",
    """<button onclick="resetAll()">↺ Azzera</button>
  <button id="installBtn" onclick="installApp()">⬇ Installa app</button>
  <span class="save-st" id="saveState"></span>""",
    page,
)

# ---------- Scrittura ----------
if OUT.exists():
    shutil.rmtree(OUT)
for d in ["css", "js", "files", "icons"]:
    (OUT / d).mkdir(parents=True)

(OUT / "index.html").write_text(page, encoding="utf-8")
(OUT / "css/app.css").write_text(css, encoding="utf-8")
(OUT / "js/manuale.js").write_text(manuale_js, encoding="utf-8")
(OUT / "js/helps.js").write_text(helps_js, encoding="utf-8")
(OUT / "js/app.js").write_text(app_js, encoding="utf-8")
(OUT / "js/pwa.js").write_text(pwa_js, encoding="utf-8")
for f in files:
    (OUT / "files" / f["n"]).write_bytes(base64.b64decode(f["b"]))

# Icone
svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="96" fill="#37352f"/>
<path d="M150 270l70 70 142-150" fill="none" stroke="#4ade80" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>
<text x="256" y="452" font-family="Segoe UI,Arial,sans-serif" font-size="78" font-weight="800" fill="#fff" text-anchor="middle">9001</text>
</svg>
"""
(OUT / "icons/icon.svg").write_text(svg, encoding="utf-8")


def png(size, path):
    """PNG semplice (sfondo scuro + spunta verde) senza dipendenze esterne."""
    import struct, zlib
    bg, fg = (0x37, 0x35, 0x2F), (0x4A, 0xDE, 0x80)
    pts = [(150, 270), (220, 340), (362, 190)]
    w = 46 / 512 * size / 2
    def dseg(px, py, a, b):
        ax, ay = a[0] / 512 * size, a[1] / 512 * size
        bx, by = b[0] / 512 * size, b[1] / 512 * size
        dx, dy = bx - ax, by - ay
        t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
        return ((px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2) ** 0.5
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            d = min(dseg(x + .5, y + .5, pts[0], pts[1]), dseg(x + .5, y + .5, pts[1], pts[2]))
            raw.extend(fg if d <= w else bg)
    def chunk(t, data):
        c = struct.pack(">I", len(data)) + t + data
        return c + struct.pack(">I", zlib.crc32(t + data) & 0xFFFFFFFF)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
    data += chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(data)


png(192, OUT / "icons/icon-192.png")
png(512, OUT / "icons/icon-512.png")

manifest = {
    "name": "SGQ ISO 9001 · Percorso completo",
    "short_name": "SGQ 9001",
    "description": "Percorso guidato di implementazione del Sistema di Gestione per la Qualità ISO 9001:2015.",
    "lang": "it",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "background_color": "#f7f6f3",
    "theme_color": "#37352f",
    "icons": [
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"},
        {"src": "icons/icon.svg", "sizes": "any", "type": "image/svg+xml"},
    ],
}
(OUT / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

assets = ["./", "index.html", "css/app.css", "js/manuale.js", "js/helps.js", "js/app.js", "js/pwa.js",
          "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"]
assets += ["files/" + f["n"] for f in files]
sw = f"""/* Service worker: rende l'app disponibile offline (template inclusi). */
const CACHE="sgq9001-v{VERSION}";
const ASSETS={json.dumps(assets, ensure_ascii=False, indent=1)};
self.addEventListener("install",e=>{{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>encodeURI(a)))).then(()=>self.skipWaiting()));
}});
self.addEventListener("activate",e=>{{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
}});
self.addEventListener("fetch",e=>{{
  if(e.request.method!=="GET") return;
  e.respondWith(
    fetch(e.request).then(r=>{{
      if(r.ok && new URL(e.request.url).origin===location.origin){{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}}
      return r;
    }}).catch(()=>caches.match(e.request,{{ignoreSearch:true}}).then(r=>r||caches.match("index.html")))
  );
}});
"""
(OUT / "sw.js").write_text(sw, encoding="utf-8")

print(f"Webapp generata in {OUT} ({len(files)} template estratti)")
