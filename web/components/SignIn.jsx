import React, { useState } from "react";
import { signIn } from "../api/session.js";
import { useAction } from "../lib/useAction.js";

export default function SignIn({ note, onDone }) {
  const [code, setCode] = useState("");
  const action = useAction();
  async function submit(e) {
    e.preventDefault();
    if (await action.run(() => signIn(code))) onDone?.();
  }
  return (
    <form className="sign-in" onSubmit={submit}>
      <p>{note || "Captains use their team password. Admins use the admin password."}</p>
      <label className="field">
        <span>Password</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </label>
      <button className="button" disabled={!code || action.busy}>
        {action.busy ? "Checking…" : "Sign in"}
      </button>
      {action.error && (
        <p className="feedback error" role="alert">
          {action.error}
        </p>
      )}
    </form>
  );
}
