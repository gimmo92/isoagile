/**
 * Unione a tre vie dello stato del percorso, campo per campo.
 * base = ultima versione condivisa, mine = locale, theirs = sul server.
 * Dove solo una parte ha cambiato vince quella; dove hanno cambiato entrambe in modo diverso
 * vince la versione locale e il campo viene contato come sovrapposto.
 */
type J = unknown;
const same = (a: J, b: J) => JSON.stringify(a) === JSON.stringify(b);
const isObj = (v: J): v is Record<string, J> => !!v && typeof v === "object" && !Array.isArray(v);

export function merge3(base: J, mine: J, theirs: J): { value: J; overlaps: number } {
  if (same(mine, theirs)) return { value: mine, overlaps: 0 };
  if (same(mine, base)) return { value: theirs, overlaps: 0 };
  if (same(theirs, base)) return { value: mine, overlaps: 0 };

  if (Array.isArray(mine) && Array.isArray(theirs) && Array.isArray(base) && mine.length === theirs.length && mine.length === base.length) {
    let overlaps = 0;
    const value = mine.map((m, i) => {
      const r = merge3(base[i], m, theirs[i]);
      overlaps += r.overlaps;
      return r.value;
    });
    return { value, overlaps };
  }
  if (isObj(mine) && isObj(theirs) && isObj(base)) {
    let overlaps = 0;
    const value: Record<string, J> = {};
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
      const r = merge3(base[k], mine[k], theirs[k]);
      overlaps += r.overlaps;
      if (r.value !== undefined) value[k] = r.value;
    }
    return { value, overlaps };
  }
  return { value: mine, overlaps: 1 };
}
