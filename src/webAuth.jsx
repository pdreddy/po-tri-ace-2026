import React, { useState } from "react";
import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  signInWithPopup,
  getAuth,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signOut,
} from "firebase/auth";
import config from "../firebase.config.json";
import { apiFetch, setIdentity } from "./store";

let auth,
  returnLink = false,
  notice = "";
const key = "triace2:email";
export async function startAuth() {
  const { path, ...options } = config;
  auth = getAuth(initializeApp(options));
  await auth.authStateReady();
  returnLink = isSignInWithEmailLink(auth, location.href);
  if (returnLink && localStorage.getItem(key)) {
    try {
      await finish(localStorage.getItem(key));
    } catch {
      notice = "Check your email address or request a fresh link.";
    }
  }
  if (auth.currentUser && !returnLink) {
    setIdentity(null, () => auth.currentUser.getIdToken());
    const response = await apiFetch("/api/session");
    if (!response.ok) throw Error("Session unavailable");
    const { role } = await response.json();
    if (!role) {
      notice = "This email has no tournament access. Contact the organizer.";
      await signOut(auth);
      setIdentity(null, null);
    } else setIdentity(role, () => auth.currentUser.getIdToken());
  }
}
async function finish(email) {
  await signInWithEmailLink(auth, email, location.href);
  localStorage.removeItem(key);
  history.replaceState(null, "", location.pathname);
  returnLink = false;
}
export function Login({ role }) {
  const [email, setEmail] = useState(""),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(notice),
    [open, setOpen] = useState(
      returnLink || !!notice || /scoring|scorecard/.test(location.pathname),
    );
  async function login(e) {
    e.preventDefault();
    setBusy(true);
    try {
      if (returnLink) {
        await finish(email.trim());
        location.reload();
        return;
      }
      await sendSignInLinkToEmail(auth, email.trim(), {
        url: location.origin + "/scoring.html",
        handleCodeInApp: true,
      });
      localStorage.setItem(key, email.trim());
      setStatus("Check your inbox for a one-time sign-in link.");
    } catch {
      setStatus(
        "Could not sign in. Check the address or request a fresh link.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function google() {
    setBusy(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      location.reload();
    } catch {
      setStatus("Google sign-in unavailable. Try an email link.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="web-login">
      {role ? (
        <>
          <strong>{role === "ADMIN" ? "Administrator" : "Team " + role}</strong>
          <button
            onClick={async () => {
              await signOut(auth);
              location.reload();
            }}
          >
            Sign out
          </button>
        </>
      ) : !open ? (
        <button onClick={() => setOpen(true)}>Team &amp; admin sign in</button>
      ) : (
        <form onSubmit={login}>
          <strong>
            {returnLink ? "Confirm your email" : "Team & admin sign in"}
          </strong>
          {!returnLink && document.body.dataset.google === "true" && (
            <button type="button" disabled={busy} onClick={google}>
              Continue with Google
            </button>
          )}
          <input
            aria-label="Email address"
            type="email"
            required
            autoComplete="email"
            placeholder="Your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button disabled={busy}>
            {returnLink ? "Complete sign in" : "Email me a link"}
          </button>
          {returnLink && <a href="/scoring.html">Request new link</a>}
          {status && <span role="status">{status}</span>}
        </form>
      )}
    </section>
  );
}
