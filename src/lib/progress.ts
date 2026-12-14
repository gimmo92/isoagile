/** Formato dello stato salvato: identico all'export JSON dell'app (sgq9001-percorso-completo v3). */
export type KitState = {
  _tipo?: string;
  _versione?: number;
  azienda?: string;
  dcl?: { c?: boolean[]; f?: string[] };
  task?: number[];
  gi?: { k?: number; p?: string; d?: string }[];
  gv?: { e?: string; p?: string; d?: string; n?: string }[];
  [k: string]: unknown;
};

export type Avanzamento = {
  pct: number;
  completati: number;
  totale: number;
  validati: number;
  revisioni: number;
  dichiarazione: boolean;
};

export const TOTALE_STEP = 55;

/** Stessa formula della barra di avanzamento dell'app. */
export function calcolaAvanzamento(state: KitState | null | undefined): Avanzamento {
  const task = state?.task ?? [];
  const gv = state?.gv ?? [];
  const totale = task.length || TOTALE_STEP;
  const completati = task.filter((s) => s === 3 || s === 4).length;
  const validati = gv.filter((g) => g?.e === "1").length;
  const revisioni = gv.filter((g) => g?.e === "2").length;
  const c = state?.dcl?.c ?? [];
  const f = state?.dcl?.f ?? [];
  const dichiarazione =
    c.length > 0 && c.every(Boolean) && (f[0] ?? "").trim() !== "" && (f[4] ?? "").trim() !== "";
  const gvTot = gv.length || totale;
  const pct = Math.round((((dichiarazione ? 1 : 0) + completati + validati * 0.5) / (1 + totale + gvTot * 0.5)) * 100);
  return { pct, completati, totale, validati, revisioni, dichiarazione };
}

export function isKitState(v: unknown): v is KitState {
  return !!v && typeof v === "object" && (v as KitState)._tipo === "sgq9001-percorso-completo";
}
