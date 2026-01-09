import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { decrypt } from "@/lib/crypto";
import { buildPrompt } from "@/lib/providers/prompt";
import { generateWithGemini } from "@/lib/providers/gemini";
import { generateWithOpenAI } from "@/lib/providers/openai";

const schema = z.object({
  template_id: z.string().uuid(),
  raw_input: z.string().min(1),
  output_format: z.enum(["markdown", "html"]),
  mode: z.enum(["report", "teleprompter", "both"]),
  provider: z.enum(["gemini", "openai"]),
});

function getDayKey() {
  return new Date().toISOString().slice(0, 10);
}

export async function POST(request: Request) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("workspace_id, workspaces(plan)")
    .eq("user_id", user.id)
    .single();

  if (profileError || !profile) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const plan = profile.workspaces?.plan ?? "free";
  const freeLimit = Number(process.env.FREE_DAILY_AI_RUNS ?? "0");

  if (plan === "free" && freeLimit <= 0) {
    return NextResponse.json({ error: "Upgrade to premium for AI generation." }, { status: 403 });
  }

  const { data: usageRow } = await supabase
    .from("usage_daily")
    .select("id, runs, input_chars, output_chars")
    .eq("workspace_id", profile.workspace_id)
    .eq("day", getDayKey())
    .maybeSingle();

  if (plan === "free" && usageRow && usageRow.runs >= freeLimit) {
    return NextResponse.json({ error: "Daily AI limit reached." }, { status: 403 });
  }

  const { data: template, error: templateError } = await supabase
    .from("templates")
    .select("id,instructions")
    .eq("id", result.data.template_id)
    .single();

  if (templateError || !template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  const { data: apiKeyRow } = await supabase
    .from("api_keys")
    .select("encrypted_key")
    .eq("workspace_id", profile.workspace_id)
    .eq("provider", result.data.provider)
    .maybeSingle();

  if (!apiKeyRow) {
    return NextResponse.json({ error: "API key not found." }, { status: 400 });
  }

  const apiKey = decrypt(apiKeyRow.encrypted_key);

  const prompt = buildPrompt({
    instructions: template.instructions,
    rawInput: result.data.raw_input,
    mode: result.data.mode,
    outputFormat: result.data.output_format,
  });

  let responseText: string;
  try {
    responseText =
      result.data.provider === "gemini"
        ? await generateWithGemini({ apiKey, prompt })
        : await generateWithOpenAI({ apiKey, prompt });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }

  let parsed: { report_output: string; teleprompter_script: string };
  try {
    parsed = JSON.parse(responseText);
  } catch (error) {
    return NextResponse.json({ error: "Invalid AI response." }, { status: 500 });
  }

  const { error: reportError } = await supabase.from("reports").insert({
    workspace_id: profile.workspace_id,
    template_id: template.id,
    mode: result.data.mode,
    raw_input_text: result.data.raw_input,
    report_output: parsed.report_output,
    teleprompter_script: parsed.teleprompter_script,
    provider: result.data.provider,
  });

  if (reportError) {
    return NextResponse.json({ error: reportError.message }, { status: 400 });
  }

  const inputChars = result.data.raw_input.length;
  const outputChars = (parsed.report_output?.length ?? 0) + (parsed.teleprompter_script?.length ?? 0);

  await supabase.from("usage_daily").upsert({
    workspace_id: profile.workspace_id,
    day: getDayKey(),
    runs: (usageRow?.runs ?? 0) + 1,
    input_chars: (usageRow?.input_chars ?? 0) + inputChars,
    output_chars: (usageRow?.output_chars ?? 0) + outputChars,
  });

  return NextResponse.json({
    report_output: parsed.report_output,
    teleprompter_script: parsed.teleprompter_script,
  });
}
