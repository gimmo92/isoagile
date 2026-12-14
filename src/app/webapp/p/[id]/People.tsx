"use client";

import { useEffect, useRef, useState } from "react";
import type { Persona, Ruolo } from "@/lib/data";
import { eliminaAction, invitaAction, personeAction, revocaAction, rimuoviAction } from "../../actions";

export default function People({ id, ruolo, email, onClose }: { id: string; ruolo: Ruolo; email: string; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [persone, setPersone] = useState<Persona[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const consulente = ruolo === "consulente";

  async function carica() {
    const r = await personeAction(id);
    if ("error" in r) setErrore(r.error);
    else setPersone(r);
  }
  useEffect(() => {
    dlg.current?.showModal();
    void carica();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function esegui(fn: () => Promise<{ ok: true } | { ok: false; error: string }>) {
    setBusy(true);
    setErrore(null);
    const r = await fn();
    setBusy(false);
    if (!r.ok) setErrore(r.error);
    else await carica();
    return r.ok;
  }

  async function onInvita(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const ok = await esegui(() => invitaAction(id, String(fd.get("email") ?? ""), fd.get("ruolo") as Ruolo));
    if (ok) form.reset();
  }

  const nome = (r: Ruolo) => (r === "consulente" ? "Consulente" : "Azienda");

  return (
    <dialog ref={dlg} className="people" onClose={onClose} aria-labelledby="people-h">
      <div className="people-head">
        <h2 id="people-h">Persone del percorso</h2>
        <button type="button" className="help-x" onClick={() => dlg.current?.close()} aria-label="Chiudi" />
      </div>
      <div className="people-body">
        <p className="people-lead">
          Chi è invitato accede con la propria email da <b>{typeof location !== "undefined" ? location.origin : ""}/webapp</b>. Chi ha il
          ruolo Azienda compila e approva il 1° livello; solo il consulente dà la validazione di 2° livello.
        </p>
        {persone === null && !errore && <p className="people-lead">Caricamento…</p>}
        {persone && (
          <ul className="people-list">
            {persone.map((p) => (
              <li key={(p.invito ? "i:" : "m:") + p.email}>
                <span className="pp-who">
                  <b>{p.email}</b>
                  <small>
                    {nome(p.ruolo)}
                    {p.invito ? " · invito in attesa del primo accesso" : ""}
                    {p.email === email ? " · tu" : ""}
                  </small>
                </span>
                {consulente && p.invito && (
                  <button type="button" className="btn ghost" disabled={busy} onClick={() => esegui(() => revocaAction(id, p.email))}>
                    Annulla invito
                  </button>
                )}
                {consulente && !p.invito && p.userId && p.email !== email && (
                  <button
                    type="button"
                    className="btn ghost"
                    disabled={busy}
                    onClick={() => confirm(`Togliere l'accesso a ${p.email}?`) && esegui(() => rimuoviAction(id, p.userId!))}
                  >
                    Rimuovi
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {consulente && (
          <form className="people-form" onSubmit={onInvita}>
            <h3>Invita una persona</h3>
            <div className="new-row">
              <label className="sr" htmlFor="inv-email">
                Email
              </label>
              <input id="inv-email" name="email" type="email" className="fld" required placeholder="nome@azienda.it" />
              <label className="sr" htmlFor="inv-ruolo">
                Ruolo
              </label>
              <select id="inv-ruolo" name="ruolo" className="fld" defaultValue="cliente">
                <option value="cliente">Azienda</option>
                <option value="consulente">Consulente</option>
              </select>
              <button type="submit" className="btn pri" disabled={busy}>
                Invita
              </button>
            </div>
            <p className="people-hint">
              L&apos;invito non manda email: avvisa tu la persona. Al primo accesso con questa email vedrà il percorso.
            </p>
          </form>
        )}
        {errore && (
          <p className="form-err" role="alert">
            {errore}
          </p>
        )}
        {consulente && (
          <div className="people-danger">
            <button
              type="button"
              className="btn danger"
              disabled={busy}
              onClick={async () => {
                if (!confirm("Eliminare definitivamente questo percorso e tutti i suoi dati, per tutte le persone?")) return;
                setBusy(true);
                const r = await eliminaAction(id);
                setBusy(false);
                if (r && "error" in r) setErrore(r.error);
              }}
            >
              Elimina percorso
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
