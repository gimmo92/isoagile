import { redirect } from "next/navigation";
import { getPercorsi, getUtente } from "@/lib/data";
import { esciAction } from "./actions";
import NuovoPercorso from "./NuovoPercorso";

export const metadata = { title: "I miei percorsi · SGQ ISO 9001" };
export const dynamic = "force-dynamic";

const dataBreve = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function Dashboard() {
  const utente = await getUtente();
  if (!utente) redirect("/webapp/login");
  const percorsi = await getPercorsi();

  return (
    <div className="dash">
      <header className="dash-top">
        <a className="dash-brand" href="/webapp">
          <img src="/kit/icon.svg" alt="" />
          <span>
            <b>SGQ ISO 9001</b>
            <small>Percorso di certificazione</small>
          </span>
        </a>
        <span className="dash-user">
          {utente.email}
          <small>{utente.consulente ? "Consulente" : "Azienda"}</small>
        </span>
        <form action={esciAction}>
          <button type="submit" className="btn">
            Esci
          </button>
        </form>
      </header>

      <main className="dash-main">
        <div className="dash-head">
          <h1>I miei percorsi</h1>
          {utente.consulente && <NuovoPercorso />}
        </div>

        {percorsi.length === 0 ? (
          <section className="dash-empty">
            <h2>{utente.consulente ? "Nessun percorso ancora" : "Non sei ancora stato invitato a un percorso"}</h2>
            <p>
              {utente.consulente
                ? "Crea il percorso di un'azienda cliente, poi invita i suoi referenti dalla pagina del percorso (pulsante Persone)."
                : `Chiedi al tuo consulente di invitare ${utente.email}: il percorso comparirà qui al prossimo accesso.`}
            </p>
          </section>
        ) : (
          <ul className="dash-list">
            {percorsi.map((p) => {
              const a = p.avanzamento;
              return (
                <li key={p.id}>
                  {/* Caricamento completo: il motore del kit si avvia una volta per pagina. */}
                  <a href={`/webapp/p/${p.id}`} className="dash-row">
                    <span className="dash-name">
                      <b>{p.azienda}</b>
                      <small>
                        {p.ruolo === "consulente" ? "Sei il consulente" : "Sei referente dell'azienda"} · aggiornato{" "}
                        {dataBreve.format(new Date(p.updatedAt))}
                        {p.updatedBy ? ` da ${p.updatedBy}` : ""}
                      </small>
                    </span>
                    <span className="dash-prog">
                      <span className="dash-pct">{a.pct}%</span>
                      <span className="prog-bar">
                        <i style={{ width: `${a.pct}%` }} />
                      </span>
                      <small>
                        {a.completati} di {a.totale} step · {a.validati} validati
                      </small>
                    </span>
                    <span className="dash-flags">
                      {!a.dichiarazione && <span className="pill">Autodichiarazione da rendere</span>}
                      {a.revisioni > 0 && (
                        <span className="pill p-rev">
                          {a.revisioni} {a.revisioni === 1 ? "revisione richiesta" : "revisioni richieste"}
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
