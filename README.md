# IsoAgile

- `index.html` — landing page.
- `webapp/` — **SGQ ISO 9001 · Percorso completo**, web app installabile (PWA) e utilizzabile offline.
- `isoagile.html` — sorgente originale in un unico file (template incorporati in base64).
- `tools/build_webapp.py` — rigenera `webapp/` da `isoagile.html`.

## Web app

Funzionalità rispetto al file singolo:

- **Salvataggio automatico** della compilazione nel browser (localStorage) e ripristino all'apertura; "Azzera" cancella anche i dati salvati. Export/Import JSON invariati.
- **Installabile** (manifest + service worker, pulsante "Installa app") e **funzionante offline**, compresi i 33 template.
- Template estratti come file reali in `webapp/files/`, CSS/JS separati in `webapp/css` e `webapp/js`.

### Avvio in locale

Il service worker richiede http(s), non `file://`:

```bash
cd webapp
python -m http.server 8000
# apri http://localhost:8000
```

Per la pubblicazione basta un hosting statico qualsiasi (es. GitHub Pages su `/webapp/`).

### Rigenerare dopo modifiche a isoagile.html

```bash
python tools/build_webapp.py
```

Se cambiano i file, aumenta `VERSION` nello script per invalidare la cache offline.
