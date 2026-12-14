"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { KIT_HTML } from "@/kit/kit-html";
import { ENGINE_VERSION } from "@/kit/version";
import type { KitState } from "@/lib/progress";
import { merge3 } from "@/lib/merge";
import type { Ruolo } from "@/lib/data";
import { salvaAction, statoAction, versioneAction } from "../../actions";
import People from "./People";

type Avviso = { text: string; warn?: boolean };

declare global {
  interface Window {
    SGQ_HOST?: Record<string, unknown>;
    SGQ_apply?: (d: KitState) => void;
    SGQ_serialize?: () => KitState;
    SGQ_isDirty?: () => boolean;
    SGQ_flush?: () => void;
    SGQ_setSaveState?: (txt: string, err?: boolean) => void;
    __sgqEngine?: boolean;
    __resetting?: boolean;
  }
}

/** Il markup del kit viene montato una sola volta: da lì in poi lo gestisce il motore. */
const KitMarkup = memo(function KitMarkup() {
  return <div className="kit-root" dangerouslySetInnerHTML={{ __html: KIT_HTML }} />;
});

/** Il campo "esportato" è solo l'ora di serializzazione: non conta come modifica. */
const senzaData = (s: KitState | null) => {
  if (!s) return s;
  const { esportato: _ignora, ...resto } = s;
  return resto;
};

const ora = () => new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });

export default function Workspace(props: {
  id: string;
  azienda: string;
  ruolo: Ruolo;
  email: string;
  initialState: KitState | null;
  initialVersion: number;
}) {
  const { id, ruolo } = props;
  const version = useRef(props.initialVersion);
  const inflight = useRef(false);
  const queued = useRef<KitState | null | undefined>(undefined);
  const retry = useRef<ReturnType<typeof setTimeout> | null>(null);
  // ultima versione condivisa con il server: serve per unire le modifiche fatte in parallelo
  const base = useRef<KitState | null>(props.initialState);
  const [notice, setNotice] = useState<Avviso | null>(null);
  const [slots, setSlots] = useState<{ left: HTMLElement; right: HTMLElement } | null>(null);
  const [peopleOpen, setPeopleOpen] = useState(false);

  const status = (txt: string, err = false) => window.SGQ_setSaveState?.(txt, err);

  const pump = useCallback(async () => {
    if (inflight.current) return;
    while (queued.current !== undefined) {
      const state = queued.current;
      queued.current = undefined;
      inflight.current = true;
      status("Salvataggio…");
      let r: Awaited<ReturnType<typeof salvaAction>>;
      try {
        r = await salvaAction(id, state, version.current);
      } catch {
        r = { ok: false, error: "rete" };
      }
      inflight.current = false;
      if (r.ok) {
        version.current = r.version;
        base.current = state && r.gv ? ({ ...state, gv: r.gv } as KitState) : state;
        status("Salvato alle " + ora());
        continue;
      }
      if ("conflict" in r) {
        // Qualcun altro ha salvato nel frattempo: si uniscono le due versioni campo per campo.
        const chi = r.by ?? "un'altra persona";
        if (!r.state) {
          alert("Il consulente ha azzerato questo percorso: la pagina verrà ricaricata.");
          window.__resetting = true;
          location.reload();
          return;
        }
        const mine = queued.current ?? window.SGQ_serialize?.() ?? state;
        const m = merge3(senzaData(base.current), senzaData(mine), senzaData(r.state));
        const merged = m.value as KitState;
        if (JSON.stringify(merged) !== JSON.stringify(senzaData(window.SGQ_serialize?.() ?? null))) window.SGQ_apply?.(merged);
        version.current = r.version;
        base.current = r.state;
        queued.current = merged;
        setNotice(
          m.overlaps
            ? {
                warn: true,
                text: `${chi} ha modificato anche ${m.overlaps === 1 ? "un campo" : m.overlaps + " campi"} su cui stavi lavorando: è stata tenuta la tua versione. Il resto delle sue modifiche è stato unito.`,
              }
            : { text: `Unite le modifiche di ${chi}` },
        );
        continue;
      }
      // errore: riprova più tardi senza perdere le modifiche
      if (queued.current === undefined) queued.current = state;
      status(
        r.error === "rete"
          ? "Connessione assente: le modifiche verranno salvate appena possibile"
          : "Salvataggio non riuscito: " + r.error,
        true,
      );
      if (retry.current) clearTimeout(retry.current);
      retry.current = setTimeout(() => void pump(), 8000);
      return;
    }
  }, [id]);

  // Avvio del motore del kit
  useEffect(() => {
    const left = document.getElementById("hostLeft");
    const right = document.getElementById("hostRight");
    if (left && right) setSlots({ left, right });
    if (window.__sgqEngine) return;
    window.__sgqEngine = true;
    window.SGQ_HOST = {
      id,
      role: ruolo,
      azienda: props.azienda,
      initial: props.initialState,
      save(state: KitState) {
        queued.current = state;
        void pump();
      },
      reset() {
        void salvaAction(id, null, version.current).then((r) => {
          if (r.ok) location.reload();
          else {
            window.__resetting = false;
            alert("Azzeramento non riuscito: " + ("error" in r ? r.error : "il percorso è stato modificato da un'altra persona"));
          }
        });
      },
      isPending: () => inflight.current || queued.current !== undefined,
    };
    const s = document.createElement("script");
    s.src = "/kit/engine.js?v=" + ENGINE_VERSION;
    s.onload = () => {
      if (!base.current) base.current = window.SGQ_serialize?.() ?? null;
      status(props.initialState ? "Tutto salvato" : "");
    };
    s.onerror = () => alert("Non è stato possibile caricare l'app. Ricarica la pagina.");
    document.body.appendChild(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Aggiornamenti fatti da altre persone
  useEffect(() => {
    const t = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      if (inflight.current || queued.current !== undefined || window.SGQ_isDirty?.()) return;
      const v = await versioneAction(id).catch(() => null);
      if (!v || v.version <= version.current) return;
      const fresh = await statoAction(id).catch(() => null);
      if (!fresh || inflight.current || queued.current !== undefined || window.SGQ_isDirty?.()) return;
      if (!fresh.state) {
        window.__resetting = true;
        location.reload();
        return;
      }
      window.SGQ_apply?.(fresh.state);
      version.current = fresh.version;
      base.current = fresh.state;
      setNotice({ text: "Percorso aggiornato con le modifiche di " + (v.by ?? "un'altra persona") });
      status("Aggiornato alle " + ora());
    }, 20000);
    return () => clearInterval(t);
  }, [id]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), notice.warn ? 14000 : 6000);
    return () => clearTimeout(t);
  }, [notice]);

  return (
    <>
      <KitMarkup />
      {slots &&
        createPortal(
          <a className="btn ghost host-back" href="/webapp" title="Torna all'elenco dei percorsi">
            <svg className="ico" aria-hidden="true">
              <use href="#i-left" />
            </svg>
            <span className="lbl">I miei percorsi</span>
          </a>,
          slots.left,
        )}
      {slots &&
        createPortal(
          <button type="button" className="btn" onClick={() => setPeopleOpen(true)} title="Chi lavora su questo percorso">
            <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="9" cy="8" r="3.5" />
              <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
              <path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6" />
            </svg>
            <span className="lbl">Persone</span>
          </button>,
          slots.right,
        )}
      {peopleOpen && <People id={id} ruolo={ruolo} email={props.email} onClose={() => setPeopleOpen(false)} />}
      {notice && (
        <div className={"host-toast" + (notice.warn ? " warn" : "")} role={notice.warn ? "alert" : "status"}>
          <p>{notice.text}</p>
          {notice.warn && (
            <div className="host-toast-act">
              <button type="button" className="btn" onClick={() => setNotice(null)}>
                Ho capito
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
