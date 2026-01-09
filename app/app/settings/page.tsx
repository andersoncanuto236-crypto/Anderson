"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Plan = "free" | "premium";

type ApiKeyRow = {
  id: string;
  provider: "gemini" | "openai";
  encrypted_key: string;
};

type UsageRow = {
  day: string;
  runs: number;
  input_chars: number;
  output_chars: number;
};

export default function SettingsPage() {
  const [plan, setPlan] = useState<Plan>("free");
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [usage, setUsage] = useState<UsageRow | null>(null);
  const [provider, setProvider] = useState<ApiKeyRow["provider"]>("openai");
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const loadSettings = async () => {
    const supabase = createSupabaseBrowserClient();
    const { data: profileData } = await supabase
      .from("profiles")
      .select("workspace_id, workspaces(plan)")
      .single();

    if (profileData?.workspaces?.plan) {
      setPlan(profileData.workspaces.plan as Plan);
    }

    const { data: keyData } = await supabase
      .from("api_keys")
      .select("id, provider, encrypted_key");

    setKeys((keyData as ApiKeyRow[]) ?? []);

    const { data: usageData } = await supabase
      .from("usage_daily")
      .select("day, runs, input_chars, output_chars")
      .order("day", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (usageData) setUsage(usageData as UsageRow);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveKey = async () => {
    setStatus(null);
    const response = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, apiKey }),
    });

    if (!response.ok) {
      const data = await response.json();
      setStatus(data.error ?? "Unable to save key.");
      return;
    }

    setApiKey("");
    setStatus("Key saved.");
    await loadSettings();
  };

  const handleDeleteKey = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    await supabase.from("api_keys").delete().eq("id", id);
    await loadSettings();
  };

  const handleTogglePlan = async () => {
    const supabase = createSupabaseBrowserClient();
    const { data: profileData } = await supabase
      .from("profiles")
      .select("workspace_id")
      .single();

    if (!profileData) return;

    const nextPlan = plan === "free" ? "premium" : "free";
    await supabase.from("workspaces").update({ plan: nextPlan }).eq("id", profileData.workspace_id);
    setPlan(nextPlan);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="label">Settings</p>
        <h1 className="text-2xl font-semibold">Plans, keys, and usage</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Plan</h2>
            <p className="text-sm text-white/70">Current plan: {plan}</p>
          </div>
          <button className="btn-secondary" onClick={handleTogglePlan}>
            Toggle plan (admin)
          </button>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold">Usage today</h2>
          {usage ? (
            <div className="text-sm text-white/70">
              <p>Runs: {usage.runs}</p>
              <p>Input chars: {usage.input_chars}</p>
              <p>Output chars: {usage.output_chars}</p>
            </div>
          ) : (
            <p className="text-sm text-white/60">No usage yet.</p>
          )}
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold">BYO API Keys</h2>
          <p className="text-sm text-white/70">
            Keys are encrypted at rest. For security, we never display full keys.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-[0.4fr_0.6fr]">
          <select
            className="input"
            value={provider}
            onChange={(event) => setProvider(event.target.value as ApiKeyRow["provider"])}
          >
            <option value="openai">OpenAI</option>
            <option value="gemini">Gemini</option>
          </select>
          <input
            className="input"
            type="password"
            placeholder="sk-..."
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
          />
        </div>
        <button className="btn-primary" onClick={handleSaveKey}>
          Save key
        </button>
        {status && <p className="text-sm text-white/70">{status}</p>}
        <div className="space-y-2">
          {keys.length === 0 ? (
            <p className="text-sm text-white/60">No keys saved yet.</p>
          ) : (
            keys.map((key) => (
              <div key={key.id} className="flex items-center justify-between rounded-xl border border-white/10 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">{key.provider.toUpperCase()}</p>
                  <p className="text-white/50">••••••••</p>
                </div>
                <button className="btn-secondary" onClick={() => handleDeleteKey(key.id)}>
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
