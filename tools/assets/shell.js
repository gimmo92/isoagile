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
  const LAST_KEY = "sgq9001-percorso-completo:fermata";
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
