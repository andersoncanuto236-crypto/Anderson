export function buildPrompt({
  instructions,
  rawInput,
  mode,
  outputFormat,
}: {
  instructions: string;
  rawInput: string;
  mode: "report" | "teleprompter" | "both";
  outputFormat: "markdown" | "html";
}) {
  return `You are Gera, a concise content engine.\n\nInstructions:\n${instructions}\n\nRaw Input:\n${rawInput}\n\nReturn a JSON object with keys: report_output, teleprompter_script.\n- If mode is ${mode}, leave the other field empty string.\n- report_output must be in ${outputFormat}.\n- teleprompter_script should be conversational, short sentences, and readable aloud.\n- Do not include markdown fences. Only return JSON.`;
}
