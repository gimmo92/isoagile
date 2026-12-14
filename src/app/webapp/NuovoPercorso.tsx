"use client";

import { useActionState, useState } from "react";
import { creaPercorsoAction, type CreaState } from "./actions";

export default function NuovoPercorso() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<CreaState, FormData>(creaPercorsoAction, {});

  if (!open) {
    return (
      <button type="button" className="btn pri" onClick={() => setOpen(true)}>
        Nuovo percorso
      </button>
    );
  }
  return (
    <form action={action} className="new-form">
      <label htmlFor="azienda">Ragione sociale dell&apos;azienda</label>
      <div className="new-row">
        <input id="azienda" name="azienda" className="fld" required autoFocus placeholder="es. Edil Rossi S.r.l." />
        <button type="submit" className="btn pri" disabled={pending}>
          {pending ? "Creazione…" : "Crea percorso"}
        </button>
        <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
          Annulla
        </button>
      </div>
      {state.error && <p className="form-err">{state.error}</p>}
    </form>
  );
}
