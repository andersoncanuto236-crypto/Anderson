"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/AuthCard";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      setLoading(false);
      setError(signUpError.message);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setLoading(false);
      setError(signInError.message);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      setError("Unable to create session.");
      return;
    }

    const { data: workspace, error: workspaceError } = await supabase
      .from("workspaces")
      .insert({ owner_user_id: user.id, plan: "free" })
      .select("id")
      .single();

    if (workspaceError) {
      setLoading(false);
      setError(workspaceError.message);
      return;
    }

    const { error: profileError } = await supabase.from("profiles").insert({
      user_id: user.id,
      workspace_id: workspace.id,
      display_name: displayName || "Creator",
    });

    setLoading(false);

    if (profileError) {
      setError(profileError.message);
      return;
    }

    router.push("/app/templates");
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start with a free workspace in minutes."
      footer={
        <>
          Already have an account?{" "}
          <Link className="text-indigo-300" href="/login">
            Log in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSignup}>
        <div className="space-y-2">
          <label className="label">Display name</label>
          <input
            className="input"
            type="text"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="Jamie"
          />
        </div>
        <div className="space-y-2">
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
          />
        </div>
        <div className="space-y-2">
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
          />
        </div>
        {error && <p className="text-sm text-rose-300">{error}</p>}
        <button className="btn-primary w-full" type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create account"}
        </button>
      </form>
    </AuthCard>
  );
}
