import { IS_DEMO, DEMO_CONSULENTI } from "@/lib/config";
import LoginForm from "./LoginForm";

export const metadata = { title: "Accedi · SGQ ISO 9001" };

const FERMATE = [
  "Anagrafica",
  "Autodichiarazione DPR 445",
  "PQ01 · Documenti e registrazioni",
  "PQ02 · Fornitori",
  "PQ03 · Erogazione del servizio",
  "PQ04 · Non conformità e AC",
  "PQ05 · Audit interni",
  "PQ06 · Misurazioni e miglioramento",
  "PQ07 · Gestione risorse",
  "Manuale e Allegati",
  "Chiusura del percorso",
];

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ errore?: string }> }) {
  const { errore } = await searchParams;
  return (
    <main className="login">
      <aside className="login-rail" aria-hidden="true">
        <div className="rail-brand">
          <img src="/kit/icon.svg" alt="" />
          <div>
            <b>SGQ ISO 9001</b>
            <small>Percorso di certificazione</small>
          </div>
        </div>
        <ol className="line line-static">
          {FERMATE.map((f) => (
            <li key={f} className="todo">
              <span className="line-item">
                <span className="dot" />
                <span className="st-txt">
                  <span className="st-name">{f}</span>
                </span>
              </span>
            </li>
          ))}
        </ol>
      </aside>
      <section className="login-main">
        <div className="login-card">
          <h1>Accedi al percorso</h1>
          <p className="login-lead">
            Azienda e consulente lavorano sullo stesso percorso. Inserisci la tua email: ti mandiamo un link per entrare,
            senza password.
          </p>
          {errore && <p className="form-err">Il link non è valido o è scaduto. Richiedine uno nuovo.</p>}
          <LoginForm demo={IS_DEMO} />
          {IS_DEMO && (
            <p className="login-note">
              <b>Modalità demo locale.</b> Nessuna email viene inviata: entri subito. Usa <code>{DEMO_CONSULENTI[0]}</code>{" "}
              per essere consulente; qualsiasi altro indirizzo entra come cliente invitato.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
