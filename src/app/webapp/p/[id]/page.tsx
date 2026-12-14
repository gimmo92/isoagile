import { redirect } from "next/navigation";
import { getPercorso, getUtente } from "@/lib/data";
import Workspace from "./Workspace";

export const dynamic = "force-dynamic";
export const metadata = { title: "Percorso · SGQ ISO 9001" };

export default async function PercorsoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const utente = await getUtente();
  if (!utente) redirect("/webapp/login");
  const p = /^[0-9a-f-]{36}$/i.test(id) ? await getPercorso(id) : null;

  if (!p) {
    return (
      <main className="gate">
        <section className="gate-card">
          <h1>Percorso non disponibile</h1>
          <p>Il percorso non esiste oppure non sei tra le persone invitate. Chiedi al consulente di invitare {utente.email}.</p>
          <a className="btn pri" href="/webapp">
            Torna ai miei percorsi
          </a>
        </section>
      </main>
    );
  }

  return (
    <Workspace
      id={p.id}
      azienda={p.azienda}
      ruolo={p.ruolo}
      email={utente.email}
      initialState={p.state}
      initialVersion={p.version}
    />
  );
}
