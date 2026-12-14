import "server-only";
import { cookies } from "next/headers";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { DEMO_CONSULENTI, IS_DEMO } from "@/lib/config";
import { calcolaAvanzamento, type Avanzamento, type KitState } from "@/lib/progress";
import { createClient } from "@/lib/supabase/server";

export type Ruolo = "consulente" | "cliente";
export type Utente = { id: string; email: string; consulente: boolean };
export type PercorsoRiga = {
  id: string;
  azienda: string;
  ruolo: Ruolo;
  updatedAt: string;
  updatedBy: string | null;
  avanzamento: Avanzamento;
};
export type Percorso = { id: string; azienda: string; ruolo: Ruolo; state: KitState | null; version: number };
export type Persona = { email: string; ruolo: Ruolo; userId: string | null; invito: boolean };
export type EsitoSalvataggio =
  | { ok: true; version: number; gv?: unknown }
  | { ok: false; conflict: true; version: number; state: KitState | null; by: string | null };

export class DataError extends Error {}

const normEmail = (e: string) => e.trim().toLowerCase();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ======================= Supabase ======================= */
const supa = {
  async utente(): Promise<Utente | null> {
    const sb = await createClient();
    const { data } = await sb.auth.getUser();
    if (!data.user) return null;
    const { data: cons } = await sb.rpc("sono_consulente");
    return { id: data.user.id, email: data.user.email ?? "", consulente: cons === true };
  },
  async percorsi(): Promise<PercorsoRiga[]> {
    const sb = await createClient();
    await sb.rpc("accetta_inviti");
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return [];
    const { data, error } = await sb
      .from("membri")
      .select("ruolo, percorsi(id, azienda, updated_at, updated_by_email, avanzamento)")
      .eq("user_id", u.user.id);
    if (error) throw new DataError(error.message);
    type Row = {
      ruolo: Ruolo;
      percorsi: { id: string; azienda: string; updated_at: string; updated_by_email: string | null; avanzamento: Avanzamento | null } | null;
    };
    return ((data ?? []) as unknown as Row[])
      .filter((r) => r.percorsi)
      .map((r) => ({
        id: r.percorsi!.id,
        azienda: r.percorsi!.azienda,
        ruolo: r.ruolo,
        updatedAt: r.percorsi!.updated_at,
        updatedBy: r.percorsi!.updated_by_email,
        avanzamento: r.percorsi!.avanzamento ?? calcolaAvanzamento(null),
      }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async crea(azienda: string): Promise<string> {
    const sb = await createClient();
    const { data, error } = await sb.rpc("crea_percorso", { p_azienda: azienda });
    if (error) throw new DataError(error.message);
    return data as string;
  },
  async percorso(id: string): Promise<Percorso | null> {
    const sb = await createClient();
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return null;
    const { data: m } = await sb.from("membri").select("ruolo").eq("percorso_id", id).eq("user_id", u.user.id).maybeSingle();
    if (!m) return null;
    const { data: p } = await sb.from("percorsi").select("id, azienda, state, version").eq("id", id).maybeSingle();
    if (!p) return null;
    return { id: p.id, azienda: p.azienda, ruolo: m.ruolo as Ruolo, state: p.state as KitState | null, version: p.version };
  },
  async salva(id: string, state: KitState | null, base: number): Promise<EsitoSalvataggio> {
    const sb = await createClient();
    const { data, error } = await sb.rpc("salva_stato", {
      p_id: id,
      p_state: state,
      p_base: base,
      p_avanzamento: calcolaAvanzamento(state),
    });
    if (error) throw new DataError(error.message);
    return data as EsitoSalvataggio;
  },
  async versione(id: string): Promise<{ version: number; by: string | null } | null> {
    const sb = await createClient();
    const { data } = await sb.from("percorsi").select("version, updated_by_email").eq("id", id).maybeSingle();
    return data ? { version: data.version, by: data.updated_by_email } : null;
  },
  async persone(id: string): Promise<Persona[]> {
    const sb = await createClient();
    const [{ data: m }, { data: i }] = await Promise.all([
      sb.from("membri").select("user_id, email, ruolo").eq("percorso_id", id),
      sb.from("inviti").select("email, ruolo").eq("percorso_id", id),
    ]);
    return [
      ...(m ?? []).map((r) => ({ email: r.email, ruolo: r.ruolo as Ruolo, userId: r.user_id, invito: false })),
      ...(i ?? []).map((r) => ({ email: r.email, ruolo: r.ruolo as Ruolo, userId: null, invito: true })),
    ];
  },
  async invita(id: string, email: string, ruolo: Ruolo) {
    const sb = await createClient();
    const { data: u } = await sb.auth.getUser();
    const { error } = await sb.from("inviti").insert({ percorso_id: id, email, ruolo, invitato_da: u.user?.id });
    if (error) throw new DataError(error.code === "23505" ? "Questa persona è già stata invitata." : error.message);
  },
  async revocaInvito(id: string, email: string) {
    const sb = await createClient();
    const { error } = await sb.from("inviti").delete().eq("percorso_id", id).eq("email", email);
    if (error) throw new DataError(error.message);
  },
  async rimuovi(id: string, userId: string) {
    const sb = await createClient();
    const { error } = await sb.from("membri").delete().eq("percorso_id", id).eq("user_id", userId);
    if (error) throw new DataError(error.message);
  },
  async elimina(id: string) {
    const sb = await createClient();
    const { error, count } = await sb.from("percorsi").delete({ count: "exact" }).eq("id", id);
    if (error) throw new DataError(error.message);
    if (!count) throw new DataError("Solo il consulente può eliminare il percorso.");
  },
  async esci() {
    const sb = await createClient();
    await sb.auth.signOut();
  },
};

/* ======================= Demo su file (solo locale) ======================= */
type DemoDb = {
  percorsi: Record<string, { id: string; azienda: string; state: KitState | null; version: number; updatedAt: string; updatedBy: string | null }>;
  membri: { percorsoId: string; email: string; ruolo: Ruolo }[];
  inviti: { percorsoId: string; email: string; ruolo: Ruolo }[];
};
const DEMO_FILE = path.join(process.cwd(), ".data", "demo.json");
export const DEMO_COOKIE = "sgq_demo_user";

async function leggi(): Promise<DemoDb> {
  try {
    return JSON.parse(await fs.readFile(DEMO_FILE, "utf8")) as DemoDb;
  } catch {
    return { percorsi: {}, membri: [], inviti: [] };
  }
}
async function scrivi(db: DemoDb) {
  await fs.mkdir(path.dirname(DEMO_FILE), { recursive: true });
  await fs.writeFile(DEMO_FILE, JSON.stringify(db), "utf8");
}
async function demoUtente(): Promise<Utente | null> {
  const email = (await cookies()).get(DEMO_COOKIE)?.value;
  return email ? { id: email, email, consulente: DEMO_CONSULENTI.includes(email) } : null;
}
async function demoRuolo(db: DemoDb, id: string): Promise<Ruolo | null> {
  const u = await demoUtente();
  return (u && db.membri.find((m) => m.percorsoId === id && m.email === u.email)?.ruolo) || null;
}
async function demoRichiedi(id: string, ruolo?: Ruolo) {
  const db = await leggi();
  const r = await demoRuolo(db, id);
  if (!r || (ruolo && r !== ruolo)) throw new DataError("Accesso negato");
  return { db, ruolo: r };
}

const demo = {
  utente: demoUtente,
  async percorsi(): Promise<PercorsoRiga[]> {
    const u = await demoUtente();
    if (!u) return [];
    const db = await leggi();
    const mie = db.inviti.filter((i) => i.email === u.email);
    if (mie.length) {
      mie.forEach((i) => {
        if (!db.membri.some((m) => m.percorsoId === i.percorsoId && m.email === u.email)) db.membri.push({ ...i });
      });
      db.inviti = db.inviti.filter((i) => i.email !== u.email);
      await scrivi(db);
    }
    return db.membri
      .filter((m) => m.email === u.email && db.percorsi[m.percorsoId])
      .map((m) => {
        const p = db.percorsi[m.percorsoId];
        return { id: p.id, azienda: p.azienda, ruolo: m.ruolo, updatedAt: p.updatedAt, updatedBy: p.updatedBy, avanzamento: calcolaAvanzamento(p.state) };
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async crea(azienda: string) {
    const u = await demoUtente();
    if (!u?.consulente) throw new DataError("Solo un consulente può creare un percorso");
    const db = await leggi();
    const id = randomUUID();
    db.percorsi[id] = { id, azienda, state: null, version: 0, updatedAt: new Date().toISOString(), updatedBy: u.email };
    db.membri.push({ percorsoId: id, email: u.email, ruolo: "consulente" });
    await scrivi(db);
    return id;
  },
  async percorso(id: string): Promise<Percorso | null> {
    const db = await leggi();
    const r = await demoRuolo(db, id);
    const p = db.percorsi[id];
    return r && p ? { id, azienda: p.azienda, ruolo: r, state: p.state, version: p.version } : null;
  },
  async salva(id: string, state: KitState | null, base: number): Promise<EsitoSalvataggio> {
    const { db, ruolo } = await demoRichiedi(id);
    const p = db.percorsi[id];
    if (p.version !== base) return { ok: false, conflict: true, version: p.version, state: p.state, by: p.updatedBy };
    if (!state && ruolo !== "consulente") throw new DataError("Solo il consulente può azzerare il percorso");
    if (state && ruolo === "cliente") {
      state = { ...state, gv: p.state?.gv ?? (state.gv ?? []).map(() => ({ e: "0", p: "", d: "", n: "" })) };
    }
    const u = await demoUtente();
    Object.assign(p, {
      state,
      version: p.version + 1,
      azienda: (state?.azienda ?? "").trim() || p.azienda,
      updatedAt: new Date().toISOString(),
      updatedBy: u?.email ?? null,
    });
    await scrivi(db);
    return { ok: true, version: p.version, gv: state?.gv };
  },
  async versione(id: string) {
    const db = await leggi();
    const p = db.percorsi[id];
    return p && (await demoRuolo(db, id)) ? { version: p.version, by: p.updatedBy } : null;
  },
  async persone(id: string): Promise<Persona[]> {
    const { db } = await demoRichiedi(id);
    return [
      ...db.membri.filter((m) => m.percorsoId === id).map((m) => ({ email: m.email, ruolo: m.ruolo, userId: m.email, invito: false })),
      ...db.inviti.filter((i) => i.percorsoId === id).map((i) => ({ email: i.email, ruolo: i.ruolo, userId: null, invito: true })),
    ];
  },
  async invita(id: string, email: string, ruolo: Ruolo) {
    const { db } = await demoRichiedi(id, "consulente");
    if (db.inviti.some((i) => i.percorsoId === id && i.email === email)) throw new DataError("Questa persona è già stata invitata.");
    db.inviti.push({ percorsoId: id, email, ruolo });
    await scrivi(db);
  },
  async revocaInvito(id: string, email: string) {
    const { db } = await demoRichiedi(id, "consulente");
    db.inviti = db.inviti.filter((i) => !(i.percorsoId === id && i.email === email));
    await scrivi(db);
  },
  async rimuovi(id: string, userId: string) {
    const { db } = await demoRichiedi(id, "consulente");
    const u = await demoUtente();
    if (userId === u?.email) throw new DataError("Non puoi rimuovere te stesso.");
    db.membri = db.membri.filter((m) => !(m.percorsoId === id && m.email === userId));
    await scrivi(db);
  },
  async elimina(id: string) {
    const { db } = await demoRichiedi(id, "consulente");
    delete db.percorsi[id];
    db.membri = db.membri.filter((m) => m.percorsoId !== id);
    db.inviti = db.inviti.filter((i) => i.percorsoId !== id);
    await scrivi(db);
  },
  async esci() {
    (await cookies()).delete(DEMO_COOKIE);
  },
};

const impl = IS_DEMO ? demo : supa;

export const getUtente = () => impl.utente();
export const getPercorsi = () => impl.percorsi();
export const getPercorso = (id: string) => impl.percorso(id);
export const getVersione = (id: string) => impl.versione(id);
export const getPersone = (id: string) => impl.persone(id);
export const esci = () => impl.esci();

export async function creaPercorso(azienda: string) {
  const a = azienda.trim();
  if (!a) throw new DataError("Indica il nome dell'azienda.");
  if (a.length > 160) throw new DataError("Il nome dell'azienda è troppo lungo.");
  return impl.crea(a);
}
export const salvaStato = (id: string, state: KitState | null, base: number) => impl.salva(id, state, base);
export async function invita(id: string, emailRaw: string, ruolo: Ruolo) {
  const email = normEmail(emailRaw);
  if (!EMAIL_RE.test(email)) throw new DataError("Controlla l'indirizzo email.");
  if (ruolo !== "cliente" && ruolo !== "consulente") throw new DataError("Ruolo non valido.");
  return impl.invita(id, email, ruolo);
}
export const revocaInvito = (id: string, email: string) => impl.revocaInvito(id, normEmail(email));
export const rimuoviPersona = (id: string, userId: string) => impl.rimuovi(id, userId);
export const eliminaPercorso = (id: string) => impl.elimina(id);
