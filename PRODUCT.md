# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two roles share the same app, in alternation:

- **Azienda cliente** (titolare, impiegato, RSQ di una PMI, often not ISO experts): fills in the company data, works through each procedure step, downloads/fills the official templates, gives the 1st-level "read and approved" sign-off.
- **Consulente / tutor**: reviews what the client delivered, gives the 2nd-level validation (validated / revision requested), and closes modules.

State passes between them via JSON export/import (no backend).

## Product Purpose

Guided path to implement and certify a Quality Management System to ISO 9001:2015: Anagrafica (request for quote to the Certification Body) → self-declaration DPR 445 (gate) → procedures PQ01–PQ07 → Manuale e Allegati → Chiusura (print of the Manual, surveillance plan). Success: every step completed and validated by the consultant, Manual printed with the client's logo.

## Operating Context

- Desktop browser at the office, long sessions spread over weeks; returns many times.
- Official consultant templates (.docx/.xlsx/.doc, 33 files in `webapp/files/`) downloaded, filled in Word/Excel, re-uploaded elsewhere; or filled online in the in-page editable tables.
- Printing matters: Anagrafica print (sent to the Certification Body), Manuale print with logo, full report print.
- Italian language only.

## Capabilities and Constraints

- Static site, no backend; deployed on Vercel at `/webapp/`. PWA, offline, autosave in localStorage, JSON export/import (format `sgq9001-percorso-completo` v3 — field order matters: data is serialized by DOM order of `.task`, `textarea.fld`, `table.tmpl`, `.gi`, `.gv`, `.dclc`, `.dclf`, `input.anack`).
- Source of truth for content is `isoagile.html`; `tools/build_webapp.py` generates `webapp/`.
- 55 tasks, each: status (Da iniziare / In lavorazione / Caricato per revisione / Completato / N.A.), notes, 1st-level read approval, 2nd-level consultant validation, optional "Aiuto" guide.
- DPR 445 self-declaration gates template downloads and the Manual print.

## Brand Commitments

None binding for the SGQ app. The root landing page (IsoAgile) has its own look; the app is free to be sober and professional.

## Evidence on Hand

Real content: all step texts, help guides (`js/helps.js`), 33 official templates. No testimonials or client data; do not fabricate any.

## Product Principles

1. Always show where you are and what comes next — the path is long and sequential.
2. Make the two approval levels and their state unmistakable; a step is closed only with both.
3. Never lose work: saving is automatic and visible, export is easy to find.
4. Explain without overwhelming: guidance is available on demand, not a wall of text.
5. Printed outputs are first-class deliverables.

## Accessibility & Inclusion

Non-expert, possibly older office users: readable type sizes, clear contrast, plain labels, keyboard usable.
