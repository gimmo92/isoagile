"use client";

import { useActionState } from "react";
import { inviaLink, type LoginState } from "./actions";

export default function LoginForm({ demo }: { demo: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(inviaLink, {});

  if (state.ok) {
    return (
      <div className="login-sent" role="status">
        <h2>Controlla la posta</h2>
        <p>
          Abbiamo inviato il link di accesso a <b>{state.email}</b>. Aprilo da questo dispositivo; se non lo trovi, guarda
          anche nella cartella spam.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="login-form" noValidate>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.email}
        placeholder="nome@azienda.it"
        aria-invalid={state.error ? true : undefined}
        aria-describedby={state.error ? "email-err" : undefined}
        className="fld"
      />
      {state.error && (
        <p id="email-err" className="form-err">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn pri btn-lg" disabled={pending}>
        {pending ? "Invio in corso…" : demo ? "Entra" : "Inviami il link di accesso"}
      </button>
    </form>
  );
}
