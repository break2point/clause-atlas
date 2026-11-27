import type { ContractFile, Flag } from "../types";
import { CATEGORY_BY_ID } from "../categories";
import { flagText, flagPosition } from "../lib/flags";
import { useDecisions } from "../state/decisions";

interface Props {
  contract: ContractFile;
  flag: Flag | null;
  onSelect: (id: string | null) => void;
}

export function ClausePanel({ contract, flag, onSelect }: Props) {
  const decisions = useDecisions((s) => s.decisions);
  const decide = useDecisions((s) => s.decide);
  const { flags } = contract;

  const reviewed = flags.filter((f) => decisions[f.id]).length;
  const progress = (
    <p className="text-xs text-zinc-600">
      {reviewed} of {flags.length} flags reviewed
    </p>
  );

  if (!flag) {
    return (
      <section
        aria-label="Clause details"
        className="mb-6 rounded-lg border border-zinc-200 bg-white p-4"
      >
        <p className="mb-3 text-sm">
          Select a highlighted clause to see what it means.
        </p>
        {flags.length > 0 && (
          <button
            type="button"
            onClick={() => onSelect(flags[0].id)}
            className="mb-3 rounded bg-zinc-900 px-3 py-1.5 text-sm text-white"
          >
            Start with the first flag
          </button>
        )}
        {progress}
      </section>
    );
  }

  const cat = CATEGORY_BY_ID.get(flag.category);
  const pos = flagPosition(contract, flag.id);
  const prev = flags[pos - 1];
  const next = flags[pos + 1];
  const decision = decisions[flag.id];

  const btn =
    "rounded border px-3 py-1.5 text-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

  return (
    <section
      aria-label="Clause details"
      className="mb-6 rounded-lg border border-zinc-200 bg-white p-4"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <span
            aria-hidden="true"
            className="inline-block size-3 rounded-full"
            style={{ background: cat?.color }}
          />
          {cat?.label ?? flag.category}
        </h2>
        <button
          type="button"
          onClick={() => onSelect(null)}
          aria-label="Close clause details"
          className="text-zinc-500 hover:text-zinc-900"
        >
          ×
        </button>
      </div>

      <p className="mb-2 text-xs text-zinc-600">
        Flag {pos + 1} of {flags.length}
      </p>
      <p className="mb-3 text-sm">{cat?.blurb}</p>

      <blockquote
        className="mb-4 max-h-48 overflow-auto border-l-4 pl-3 font-serif text-sm text-zinc-800"
        style={{ borderColor: cat?.color }}
      >
        {flagText(contract, flag)}
      </blockquote>

      <div className="mb-3 flex gap-2">
        <button
          type="button"
          aria-pressed={decision === "accepted"}
          onClick={() => decide(flag.id, "accepted")}
          className={`${btn} ${decision === "accepted" ? "border-green-700 bg-green-700 text-white" : "border-zinc-300"}`}
        >
          Accept
        </button>
        <button
          type="button"
          aria-pressed={decision === "dismissed"}
          onClick={() => decide(flag.id, "dismissed")}
          className={`${btn} ${decision === "dismissed" ? "border-zinc-700 bg-zinc-700 text-white" : "border-zinc-300"}`}
        >
          Dismiss
        </button>
      </div>

      <div className="mb-3 flex justify-between">
        <button
          type="button"
          disabled={!prev}
          onClick={() => prev && onSelect(prev.id)}
          className={`${btn} border-zinc-300 disabled:opacity-40`}
        >
          ← Previous
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={() => next && onSelect(next.id)}
          className={`${btn} border-zinc-300 disabled:opacity-40`}
        >
          Next →
        </button>
      </div>
      <p className="mb-2 text-xs text-zinc-600">
        Keyboard: <kbd className="rounded border px-1">n</kbd> next ·{" "}
        <kbd className="rounded border px-1">p</kbd> previous ·{" "}
        <kbd className="rounded border px-1">Esc</kbd> close
      </p>
      {progress}
    </section>
  );
}
