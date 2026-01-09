"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Report = {
  id: string;
  template_id: string | null;
  mode: string;
  raw_input_text: string;
  report_output: string | null;
  teleprompter_script: string | null;
  provider: string | null;
  created_at: string;
};

export default function HistoryPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selected, setSelected] = useState<Report | null>(null);

  const loadReports = async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("reports")
      .select(
        "id,template_id,mode,raw_input_text,report_output,teleprompter_script,provider,created_at"
      )
      .order("created_at", { ascending: false });

    if (data) {
      setReports(data as Report[]);
      setSelected((data as Report[])[0] ?? null);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="label">History</p>
        <h1 className="text-2xl font-semibold">All generated outputs</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.4fr_0.6fr]">
        <div className="card p-4">
          <div className="space-y-3">
            {reports.length === 0 ? (
              <p className="text-sm text-white/60">No reports yet.</p>
            ) : (
              reports.map((report) => (
                <button
                  key={report.id}
                  className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                    selected?.id === report.id
                      ? "border-indigo-400/60 bg-indigo-500/10"
                      : "border-white/10 hover:border-white/30"
                  }`}
                  onClick={() => setSelected(report)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{report.mode}</span>
                    <span className="text-xs text-white/50">
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-white/60">
                    {report.raw_input_text}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="card p-6">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="label">Details</p>
                  <h2 className="text-xl font-semibold">Output preview</h2>
                </div>
                <Link
                  className="btn-secondary"
                  href={`/app/teleprompter?report=${selected.id}`}
                >
                  Open teleprompter
                </Link>
              </div>
              {selected.report_output && (
                <div>
                  <p className="label">Report</p>
                  <p className="whitespace-pre-wrap text-sm text-white/70">
                    {selected.report_output}
                  </p>
                </div>
              )}
              {selected.teleprompter_script && (
                <div>
                  <p className="label">Teleprompter script</p>
                  <p className="whitespace-pre-wrap text-sm text-white/70">
                    {selected.teleprompter_script}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-white/60">Select a report to preview.</p>
          )}
        </div>
      </div>
    </div>
  );
}
