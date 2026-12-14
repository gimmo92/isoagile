export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Modalità demo: solo in locale, senza Supabase (archivio su file e login finto). */
export const IS_DEMO = process.env.SGQ_DEMO === "1";
export const HAS_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_KEY);
export const IS_CONFIGURED = IS_DEMO || HAS_SUPABASE;

export const DEMO_CONSULENTI = ["consulente@demo.local"];
