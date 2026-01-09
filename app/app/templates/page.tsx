"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Template = {
  id: string;
  title: string;
  instructions: string;
  output_format: "markdown" | "html";
  created_at: string;
};

const initialForm = {
  title: "",
  instructions: "",
  output_format: "markdown" as "markdown" | "html",
};

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const loadTemplates = async () => {
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("templates")
      .select("id,title,instructions,output_format,created_at")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setTemplates(data as Template[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const supabase = createSupabaseBrowserClient();

    if (editingId) {
      const { error } = await supabase
        .from("templates")
        .update({
          title: form.title,
          instructions: form.instructions,
          output_format: form.output_format,
        })
        .eq("id", editingId);

      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
    } else {
      const { error } = await supabase.from("templates").insert({
        title: form.title,
        instructions: form.instructions,
        output_format: form.output_format,
      });

      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
    }

    setForm(initialForm);
    setEditingId(null);
    await loadTemplates();
    setSaving(false);
  };

  const handleEdit = (template: Template) => {
    setEditingId(template.id);
    setForm({
      title: template.title,
      instructions: template.instructions,
      output_format: template.output_format,
    });
  };

  const handleDelete = async (templateId: string) => {
    const supabase = createSupabaseBrowserClient();
    await supabase.from("templates").delete().eq("id", templateId);
    await loadTemplates();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="label">Templates</p>
          <h1 className="text-2xl font-semibold">Reusable generation blueprints</h1>
        </div>
      </div>

      <div className="card p-6">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="label">Title</label>
              <input
                className="input"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="label">Output format</label>
              <select
                className="input"
                value={form.output_format}
                onChange={(event) =>
                  setForm({
                    ...form,
                    output_format: event.target.value as "markdown" | "html",
                  })
                }
              >
                <option value="markdown">Markdown</option>
                <option value="html">HTML</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="label">Instructions</label>
            <textarea
              className="input min-h-[140px]"
              value={form.instructions}
              onChange={(event) => setForm({ ...form, instructions: event.target.value })}
              required
            />
          </div>
          {error && <p className="text-sm text-rose-300">{error}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update template" : "Create template"}
            </button>
            {editingId && (
              <button
                className="btn-secondary"
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(initialForm);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <p className="text-sm text-white/60">Loading templates...</p>
        ) : templates.length === 0 ? (
          <p className="text-sm text-white/60">No templates yet. Create your first one.</p>
        ) : (
          templates.map((template) => (
            <div key={template.id} className="card p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{template.title}</h3>
                  <p className="mt-2 text-sm text-white/70">{template.instructions}</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-indigo-300">
                    {template.output_format}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button className="btn-secondary" onClick={() => handleEdit(template)}>
                    Edit
                  </button>
                  <button className="btn-secondary" onClick={() => handleDelete(template.id)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
