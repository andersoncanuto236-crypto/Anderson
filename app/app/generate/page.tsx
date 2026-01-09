"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Template = {
  id: string;
  title: string;
  output_format: "markdown" | "html";
};

type Plan = "free" | "premium";

type ReportPayload = {
  report_output: string;
  teleprompter_script: string;
};

const modes = [
  { value: "report", label: "Report" },
  { value: "teleprompter", label: "Teleprompter" },
  { value: "both", label: "Both" },
] as const;

export default function GeneratePage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [rawInput, setRawInput] = useState("");
  const [mode, setMode] = useState<(typeof modes)[number]["value"]>("both");
  const [plan, setPlan] = useState<Plan>("free");
  const [manualOutput, setManualOutput] = useState<ReportPayload>({
    report_output: "",
    teleprompter_script: "",
  });
  const [provider, setProvider] = useState<"gemini" | "openai">("openai");
  const [result, setResult] = useState<ReportPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedTemplateObj = useMemo(
    () => templates.find((template) => template.id === selectedTemplate) ?? null,
    [templates, selectedTemplate]
  );

  const loadInitial = async () => {
    const supabase = createSupabaseBrowserClient();
    const { data: templateData } = await supabase
      .from("templates")
      .select("id,title,output_format")
      .order("created_at", { ascending: false });

    if (templateData) {
      setTemplates(templateData as Template[]);
      if (templateData.length > 0) {
        setSelectedTemplate(templateData[0].id);
      }
    }

    const { data: profileData } = await supabase
      .from("profiles")
      .select("workspace_id, workspaces(plan)")
      .single();

    if (profileData?.workspaces?.plan) {
      setPlan(profileData.workspaces.plan as Plan);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const handleManualSave = async () => {
    if (!selectedTemplateObj) return;
    setLoading(true);
    setError(null);

    const supabase = createSupabaseBrowserClient();
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("workspace_id")
      .single();

    if (profileError || !profileData) {
      setError(profileError?.message ?? "No workspace found.");
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from("reports").insert({
      workspace_id: profileData.workspace_id,
      template_id: selectedTemplateObj.id,
      mode,
      raw_input_text: rawInput,
      report_output: manualOutput.report_output,
      teleprompter_script: manualOutput.teleprompter_script,
      provider: "manual",
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setResult({ ...manualOutput });
    setLoading(false);
  };

  const handleAiGenerate = async () => {
    if (!selectedTemplateObj) return;
    setLoading(true);
    setError(null);

    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        template_id: selectedTemplateObj.id,
        raw_input: rawInput,
        output_format: selectedTemplateObj.output_format,
        mode,
        provider,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error ?? "Unable to generate output.");
      setLoading(false);
      return;
    }

    setResult({
      report_output: data.report_output,
      teleprompter_script: data.teleprompter_script,
    });
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="label">Generate</p>
        <h1 className="text-2xl font-semibold">Create reports and scripts on demand</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.55fr_0.45fr]">
        <div className="space-y-6">
          <div className="card p-6 space-y-4">
            <div className="space-y-2">
              <label className="label">Template</label>
              <select
                className="input"
                value={selectedTemplate}
                onChange={(event) => setSelectedTemplate(event.target.value)}
              >
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="label">Mode</label>
              <div className="flex flex-wrap gap-2">
                {modes.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={
                      mode === option.value ? "btn-primary" : "btn-secondary"
                    }
                    onClick={() => setMode(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="label">Raw input</label>
              <textarea
                className="input min-h-[180px]"
                value={rawInput}
                onChange={(event) => setRawInput(event.target.value)}
                placeholder="Paste meeting notes, outline, or talking points..."
              />
            </div>
          </div>

          {plan === "free" ? (
            <div className="card p-6 space-y-4">
              <div>
                <h2 className="text-lg font-semibold">Manual workflow</h2>
                <p className="text-sm text-white/70">
                  Free workspaces can save manually written outputs or enable limited AI runs in
                  settings.
                </p>
              </div>
              <div className="space-y-2">
                <label className="label">Report output</label>
                <textarea
                  className="input min-h-[140px]"
                  value={manualOutput.report_output}
                  onChange={(event) =>
                    setManualOutput({ ...manualOutput, report_output: event.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="label">Teleprompter script</label>
                <textarea
                  className="input min-h-[140px]"
                  value={manualOutput.teleprompter_script}
                  onChange={(event) =>
                    setManualOutput({ ...manualOutput, teleprompter_script: event.target.value })
                  }
                />
              </div>
              <button
                className="btn-primary"
                type="button"
                onClick={handleManualSave}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save to history"}
              </button>
            </div>
          ) : (
            <div className="card p-6 space-y-4">
              <div>
                <h2 className="text-lg font-semibold">AI generation</h2>
                <p className="text-sm text-white/70">
                  Premium workspaces can generate and refine with your saved API keys.
                </p>
              </div>
              <div className="space-y-2">
                <label className="label">Provider</label>
                <select
                  className="input"
                  value={provider}
                  onChange={(event) =>
                    setProvider(event.target.value as "gemini" | "openai")
                  }
                >
                  <option value="openai">OpenAI</option>
                  <option value="gemini">Gemini</option>
                </select>
              </div>
              <button
                className="btn-primary"
                type="button"
                onClick={handleAiGenerate}
                disabled={loading}
              >
                {loading ? "Generating..." : "Generate with AI"}
              </button>
            </div>
          )}

          {error && <p className="text-sm text-rose-300">{error}</p>}
        </div>

        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="text-lg font-semibold">Preview</h2>
            {result ? (
              <div className="mt-4 space-y-4 text-sm text-white/70">
                {result.report_output && (
                  <div>
                    <p className="label">Report</p>
                    <p className="whitespace-pre-wrap">{result.report_output}</p>
                  </div>
                )}
                {result.teleprompter_script && (
                  <div>
                    <p className="label">Teleprompter</p>
                    <p className="whitespace-pre-wrap">{result.teleprompter_script}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm text-white/60">
                Generate or save to preview output here.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
