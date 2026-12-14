import "@/kit/kit.css";
import "./webapp.css";
import { IS_CONFIGURED } from "@/lib/config";

export default function WebappLayout({ children }: { children: React.ReactNode }) {
  if (!IS_CONFIGURED) {
    return (
      <main className="gate">
        <section className="gate-card">
          <h1>Configurazione mancante</h1>
          <p>
            L&apos;app ha bisogno di Supabase per login e dati condivisi. Imposta le variabili{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> e <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (vedi{" "}
            <code>.env.example</code>), oppure in locale <code>SGQ_DEMO=1</code> per la modalità demo.
          </p>
        </section>
      </main>
    );
  }
  return children;
}
