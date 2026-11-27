import { memo } from "react";
import { Link } from "wouter";
import type { ContractSummary } from "../types";
import { loadContract } from "../data/api";

const RISK_HIGH = "oklch(0.62 0.19 28)"; // warm red

interface Props {
  contract: ContractSummary;
  maxScore: number;
  dimmed: boolean;
}

export const ContractTile = memo(function ContractTile({
  contract: c,
  maxScore,
  dimmed,
}: Props) {
  const risk = maxScore > 0 ? c.riskScore / maxScore : 0;
  const prefetch = () => void loadContract(c.id).catch(() => {});

  return (
    <li>
      <Link
        href={`/c/${c.id}`}
        onPointerEnter={prefetch}
        onFocus={prefetch}
        style={{
          // Tint scales with risk; capped at 55% so dark text keeps its contrast
          background: `color-mix(in oklch, ${RISK_HIGH} ${risk * 55}%, white)`,
          borderColor: `color-mix(in oklch, ${RISK_HIGH} ${risk * 80}%, #d8d8de)`,
        }}
        className={[
          "flex h-full flex-col gap-1.5 rounded-lg border px-4 py-3.5 text-left text-zinc-900 no-underline",
          "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-700",
          "motion-safe:transition motion-safe:hover:-translate-y-px",
          dimmed ? "opacity-30" : "",
        ].join(" ")}
      >
        <span className="line-clamp-2 font-semibold">{c.title}</span>
        <span className="text-sm text-zinc-600">
          {c.company} · ~{c.pages} pages · {c.flagCount} flags
        </span>
        <span className="mt-auto text-sm font-semibold">
          Risk score {c.riskScore}
        </span>
        {dimmed && (
          <span className="sr-only"> (doesn't match current filters)</span>
        )}
      </Link>
    </li>
  );
});
