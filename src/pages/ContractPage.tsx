import { Suspense, use, useCallback, useEffect, useMemo, useRef } from "react";
import { Link, useParams, useSearchParams } from "wouter";
import { loadContract } from "../data/api";
import { NaiveContractText } from "../components/NaiveContractText";
import { VirtualContractText } from "../components/VirtualContractText";

import { Minimap } from "../components/Minimap";
import { useViewer } from "../state/viewer";
import { ClausePanel } from "../components/ClausePanel";
import { useFlagKeys } from "../hooks/useFlagKeys";
import { CATEGORY_BY_ID } from "../categories";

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
  const [params, setSearchParams] = useSearchParams();
  const selectedFlagId = params.get("flag");
  const flagsById = useMemo(
    () => new Map(contract.flags.map((f) => [f.id, f])),
    [contract],
  );
  const { summary } = contract;
  const naive = params.get("naive") === "1";

  const selectedFlag = selectedFlagId
    ? (flagsById.get(selectedFlagId) ?? null)
    : null;

  const selectFlag = useCallback(
    (id: string | null) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (id) next.set("flag", id);
          else next.delete("flag");
          return next;
        },
        { replace: true }, // selecting flags shouldn't fill up the back-button history
      ),
    [setSearchParams],
  );

  useFlagKeys(contract, selectedFlag, selectFlag);

  // Scroll to the selected flag, but only if it's not already on screen,
  // so clicking a visible highlight doesn't make the page jump
  const scrollToParagraph = useViewer((s) => s.scrollToParagraph);
  useEffect(() => {
    if (!selectedFlag || !scrollToParagraph) return;
    const { start, end } = useViewer.getState().range;
    if (
      selectedFlag.paragraphIndex < start + 2 ||
      selectedFlag.paragraphIndex > end - 2
    ) {
      scrollToParagraph(selectedFlag.paragraphIndex);
    }
  }, [selectedFlag, scrollToParagraph]);

  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, [id]);

  const announcement = selectedFlag
    ? `Flag ${contract.flags.indexOf(selectedFlag) + 1} of ${contract.flags.length}: ${
        CATEGORY_BY_ID.get(selectedFlag.category)?.label ??
        selectedFlag.category
      }`
    : "";

  return (
    <article>
      <Link
        href="/"
        className="text-sm text-blue-700 underline underline-offset-2"
      >
        ← Portfolio
      </Link>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-2 text-2xl font-semibold outline-none"
      >
        {summary.title}
      </h1>
      {/* Always in the page, so changes to its text get announced */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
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
              onSelectFlag={selectFlag}
            />
          ) : (
            <VirtualContractText
              contract={contract}
              flagsById={flagsById}
              selectedFlagId={selectedFlagId}
              onSelectFlag={selectFlag}
            />
          )}
        </div>
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <ClausePanel
            contract={contract}
            flag={selectedFlag}
            onSelect={selectFlag}
          />
          {!naive && <Minimap contract={contract} />}
        </aside>
      </div>
    </article>
  );
}
