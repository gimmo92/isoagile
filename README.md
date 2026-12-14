# IsoAgile

App Next.js con la landing su `/` e il percorso **SGQ ISO 9001** su `/webapp`. Consulente e azienda lavorano sullo stesso percorso: accesso via email (magic link) e dati condivisi su Supabase.

- `public/landing.html`: la landing page, servita su `/`.
- `src/app/webapp/`: accesso, elenco dei percorsi, area di lavoro (`/webapp/p/<id>`).
- `src/lib/data.ts`: livello dati, con Supabase oppure con un archivio demo su file.
- `supabase/migrations/0001_sgq.sql`: tabelle, regole di accesso (RLS) e funzioni.
- `isoagile.html`: il kit originale in un unico file. È la fonte dei contenuti.
- `tools/build_webapp.py`: genera dal kit `public/kit/` (motore, 33 template, font) e `src/kit/` (markup e stile). I file generati vanno committati.

## Ruoli

- **Consulente**: l'email deve stare nella tabella `consulenti`. Crea i percorsi, invita le persone, dà la validazione di 2° livello, può azzerare o eliminare un percorso.
- **Azienda**: viene invitata dal consulente. Compila e approva il 1° livello. La validazione del consulente la vede ma non la può modificare; il blocco è applicato anche dal database.

Se due persone salvano lo stesso percorso nello stesso momento, le modifiche vengono unite campo per campo. Se entrambe hanno cambiato lo stesso campo, resta la versione di chi salva per ultimo e compare un avviso. Chi ha la pagina aperta riceve le modifiche degli altri entro circa 20 secondi.

## Messa in produzione

1. **Supabase**: crea un progetto, poi apri SQL Editor, incolla `supabase/migrations/0001_sgq.sql` ed esegui.
2. **Consulenti**: aggiungi le email con
   `insert into public.consulenti (email) values ('nome@studio.it');` (in minuscolo).
3. **Auth**: in Authentication → URL Configuration imposta come Site URL il dominio (es. `https://isoagile-chi.vercel.app`) e aggiungi `https://<dominio>/webapp/auth/confirm` ai Redirect URLs.
4. **Email**: l'SMTP predefinito di Supabase manda pochissime email l'ora. Per l'uso reale configura un SMTP tuo (Authentication → SMTP Settings).
5. **Vercel**: imposta Framework Preset su *Next.js*. In Environment Variables aggiungi `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Supabase → Project Settings → API).

Le chiavi vanno solo nelle variabili d'ambiente (`.env.local` in locale, Vercel in produzione), mai nel repository.

## In locale

```bash
npm install
cp .env.example .env.local   # inserisci le chiavi Supabase
npm run dev                  # http://localhost:3000/webapp
```

**Modalità demo senza Supabase**: metti `SGQ_DEMO=1` in `.env.local`. I dati finiscono in `.data/demo.json` e il login non manda email. `consulente@demo.local` entra come consulente; ogni altro indirizzo entra come azienda e vede i percorsi a cui è stato invitato.

## Aggiornare i contenuti del kit

Dopo aver modificato `isoagile.html`, `tools/assets/app.css` o `tools/assets/shell.js`:

```bash
npm run kit     # = python tools/build_webapp.py
```

Lo stato salvato ha lo stesso formato dell'export JSON del kit (`sgq9001-percorso-completo` v3), quindi Importa ed Esporta continuano a funzionare.
