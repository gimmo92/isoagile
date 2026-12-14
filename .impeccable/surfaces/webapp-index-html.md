---
version: 1
slug: "webapp-index-html"
primary_target: "webapp/index.html"
related_targets: []
---

# Surface: SGQ ISO 9001 web app (webapp/index.html)

Mode: Operate. Users: azienda cliente (non-expert) and consulente, alternating. Task: work through 11 modules / 55 steps sequentially, set status, notes, two-level approval, download templates, print. Constraints: static PWA, DOM order of form fields must be preserved (JSON export v3), content comes from isoagile.html via tools/build_webapp.py.

## Direction contract

THESIS: The path is a railway line with eleven stations; you always know where you are and what the next stop is. Refuses the long single scroll and the grey checklist-SaaS sidebar.

OWN-WORLD: Petrol rail (#12403c) carrying a vertical line with station dots (empty / validated green / current ringed in signal yellow); light grey-green ground #f3f4f1, white work surfaces, ink #18201f. Titillium Web throughout. Green = completed/validated, amber = in lavorazione/da rivedere, red only for revision requested. The saturated teal action colour appears only on clickable things.

STORY: The user opens the app, sees the line and their station, reads the module's steps as rows with status and two approval marks, works one step, and follows "Prossima fermata" to the next module. The consultant sees validations at a glance.

FIRST VIEWPORT: 300px petrol rail left (brand, company, line of 11 stations with segment lengths proportional to step count, save state + export at foot); top bar with breadcrumb, save state, Importa/Stampa/Esporta; main column: kicker "Modulo n di 7", h1 module title, lead, step index rows, then the step cards; right column progress card and revision alerts. "Prossima fermata" block closes each module.

FORM: candidate 4 of 7 (linea ferroviaria / orario di linea). seed:749c567079be8806. Raises: segment length ∝ steps (manuale acetati); state changes restyle without layout shift (tabellone a palette); saturated colour only on actionable (app consumer).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
