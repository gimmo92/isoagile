"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  DataError,
  creaPercorso,
  eliminaPercorso,
  esci,
  getPercorso,
  getPersone,
  getVersione,
  invita,
  revocaInvito,
  rimuoviPersona,
  salvaStato,
  type EsitoSalvataggio,
  type Persona,
  type Ruolo,
} from "@/lib/data";
import { isKitState, type KitState } from "@/lib/progress";

type Err = { ok: false; error: string };
const errore = (e: unknown): Err => ({
  ok: false,
  error: e instanceof DataError ? e.message : "Operazione non riuscita. Riprova tra poco.",
});

export type CreaState = { error?: string };
export async function creaPercorsoAction(_prev: CreaState, form: FormData): Promise<CreaState> {
  let id: string;
  try {
    id = await creaPercorso(String(form.get("azienda") ?? ""));
  } catch (e) {
    return { error: errore(e).error };
  }
  redirect(`/webapp/p/${id}#m0`);
}

export async function esciAction() {
  await esci();
  redirect("/webapp/login");
}

export async function salvaAction(id: string, state: KitState | null, base: number): Promise<EsitoSalvataggio | Err> {
  if (state !== null && !isKitState(state)) return { ok: false, error: "Dati non riconosciuti." };
  try {
    const r = await salvaStato(id, state, base);
    if (r.ok) revalidatePath("/webapp");
    return r;
  } catch (e) {
    return errore(e);
  }
}

export async function versioneAction(id: string) {
  try {
    return await getVersione(id);
  } catch {
    return null;
  }
}

export async function statoAction(id: string) {
  const p = await getPercorso(id);
  return p ? { state: p.state, version: p.version } : null;
}

export async function personeAction(id: string): Promise<Persona[] | Err> {
  try {
    return await getPersone(id);
  } catch (e) {
    return errore(e);
  }
}

export async function invitaAction(id: string, email: string, ruolo: Ruolo): Promise<{ ok: true } | Err> {
  try {
    await invita(id, email, ruolo);
    return { ok: true };
  } catch (e) {
    return errore(e);
  }
}

export async function revocaAction(id: string, email: string): Promise<{ ok: true } | Err> {
  try {
    await revocaInvito(id, email);
    return { ok: true };
  } catch (e) {
    return errore(e);
  }
}

export async function rimuoviAction(id: string, userId: string): Promise<{ ok: true } | Err> {
  try {
    await rimuoviPersona(id, userId);
    return { ok: true };
  } catch (e) {
    return errore(e);
  }
}

export async function eliminaAction(id: string): Promise<Err | never> {
  try {
    await eliminaPercorso(id);
  } catch (e) {
    return errore(e);
  }
  revalidatePath("/webapp");
  redirect("/webapp");
}
