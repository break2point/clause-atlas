import { Suspense, use, useMemo } from "react";
import { Link, useParams, useSearchParams } from "wouter";
import { loadContract } from "../data/api";
import { NaiveContractText } from "../components/NaiveContractText";
import { VirtualContractText } from "../components/VirtualContractText";
import { useViewer } from "../state/viewer";
import { Minimap } from "../components/Minimap";

export function ContractPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <Suspense fallback={<ContractSkeleton />}>
      <ContractContent id={id} />
    </Suspense>
  );
}

function ContractSkeleton() {
  return (
    <div aria-busy="true" className="space-y-3">
      <p role="status" className="sr-only">
        Loading contract…
      </p>
      <div className="h-8 w-1/2 rounded bg-zinc-200" />
      {Array.from({ length: 8 }, (_, i) => (
        <div
          key={i}
          className="h-4 rounded bg-zinc-200 motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}

function ContractContent({ id }: { id: string }) {
  const contract = use(loadContract(id));
  const [params] = useSearchParams();
  const selectedFlagId = params.get("flag");
  const flagsById = useMemo(
    () => new Map(contract.flags.map((f) => [f.id, f])),
    [contract],
  );
  const { summary } = contract;
  const naive = params.get("naive") === "1";

  return (
    <article>
      <Link
        href="/"
        className="text-sm text-blue-700 underline underline-offset-2"
      >
        ← Portfolio
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">{summary.title}</h1>
      <p className="mb-6 text-sm text-zinc-600">
        {summary.company} · ~{summary.pages} pages · {summary.flagCount} flags ·
        risk score {summary.riskScore}
      </p>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="max-w-prose">
          {naive ? (
            <NaiveContractText
              contract={contract}
              flagsById={flagsById}
              selectedFlagId={selectedFlagId}
            />
          ) : (
            <VirtualContractText
              contract={contract}
              flagsById={flagsById}
              selectedFlagId={selectedFlagId}
            />
          )}
        </div>
        <aside className="lg:sticky lg:top-4 lg:self-start">
          {/* Minimap (M5) and clause panel (M6) go here */}

          <aside className="lg:sticky lg:top-4 lg:self-start">
            {!naive && <Minimap contract={contract} />}
          </aside>
        </aside>
      </div>
    </article>
  );
}
