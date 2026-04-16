"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export function LoginForm() {
  const supabase = getSupabaseBrowserClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setMessage("Supabase is not configured.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
          throw error;
        }
        setMessage("Account created. If email confirmation is enabled, verify your inbox first.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          throw error;
        }
        const userId = data.user?.id;
        if (!userId) {
          throw new Error("Login failed.");
        }

        const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle();
        if (!profile?.full_name) {
          router.push("/onboarding");
          router.refresh();
          return;
        }
        router.push("/");
        router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unexpected error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card grid" style={{ maxWidth: "460px", margin: "0 auto" }}>
      <h2 style={{ margin: 0 }}>{isSignUp ? "Create Account" : "Login"}</h2>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          className="input"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={6}
        />
      </div>
      {message ? (
        <p className="meta" style={{ margin: 0 }}>
          {message}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={loading}>
        {loading ? "Please wait..." : isSignUp ? "Sign up" : "Login"}
      </button>
      <button type="button" className="button secondary" onClick={() => setIsSignUp((prev) => !prev)}>
        {isSignUp ? "Already have an account? Login" : "New user? Create account"}
      </button>
    </form>
  );
}
