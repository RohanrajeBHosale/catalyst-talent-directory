"use client";

import { useId, useState } from "react";
import { inputClass } from "./ui";

/** Free-text chips: type and press Enter or comma; suggestions are one click away. */
export function TagInput({
  label, hint, value, onChange, suggestions = [], error, max = 25,
}: {
  label: string;
  hint?: string;
  value: string[];
  onChange: (next: string[]) => void;
  suggestions?: string[];
  error?: string;
  max?: number;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const v = raw.trim().replace(/,$/, "").slice(0, 60);
    if (!v || value.length >= max) return;
    if (value.some((x) => x.toLowerCase() === v.toLowerCase())) return;
    onChange([...value, v]);
  };

  const remaining = suggestions.filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()));

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      {hint && <p className="mb-1.5 text-xs text-slate-500">{hint}</p>}
      <div className={`${inputClass} flex flex-wrap items-center gap-1.5 py-1.5 ${error ? "border-rose-400" : ""}`}>
        {value.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-800">
            {v}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== v))} aria-label={`Remove ${v}`} className="text-indigo-500 hover:text-indigo-900">
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          className="min-w-[8rem] flex-1 border-0 bg-transparent py-1 text-sm outline-none"
          value={draft}
          placeholder={value.length ? "" : "Type and press Enter"}
          onChange={(e) => {
            if (e.target.value.endsWith(",")) {
              add(e.target.value);
              setDraft("");
            } else setDraft(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
              setDraft("");
            } else if (e.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => {
            if (draft) {
              add(draft);
              setDraft("");
            }
          }}
        />
      </div>
      {remaining.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {remaining.slice(0, 14).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="rounded-full border border-dashed border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:border-indigo-400 hover:text-indigo-700"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
      {error && <p className="mt-1 text-xs text-rose-700">{error}</p>}
    </div>
  );
}
