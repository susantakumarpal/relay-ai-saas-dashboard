"use client";
import { useState } from "react";
import { request } from "../../components/request";
import { Layers, ArrowRight } from "lucide-react";
export default function Login({ demo }: { demo: boolean }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <main className="login">
      <form
        className="panel grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            const session = await request("session", {
              password: new FormData(e.currentTarget).get("password"),
            });
            location.replace(session.role === "viewer" ? "/analytics" : "/");
          } catch (err) {
            setError((err as Error).message);
            setBusy(false);
          }
        }}
      >
        <strong className="brand">
          <Layers /> Relay
        </strong>
        <div>
          <h1>Welcome back</h1>
          <p>Sign in to your support desk.</p>
        </div>
        {demo && (
          <>
            <p>
              Try a fresh sample workspace. Changes reset on sign-out. Use
              fictional data only.
            </p>
            {["agent", "viewer"].map((role) => (
              <button
                key={role}
                type="button"
                disabled={busy}
                className={role === "agent" ? "primary" : "demo"}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await request("session", { demo: role });
                    location.replace(role === "agent" ? "/" : "/analytics");
                  } catch (err) {
                    setError((err as Error).message);
                    setBusy(false);
                  }
                }}
              >
                {role === "agent"
                  ? "Open demo as agent"
                  : "Explore as viewer · Read only"}
              </button>
            ))}
            <small>OR USE YOUR WORKSPACE PASSWORD</small>
          </>
        )}
        <label>
          Desk password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"} <ArrowRight />
        </button>
      </form>
    </main>
  );
}
