import type { ContractFile, Flag } from "../types";
import { ContractParagraph } from "./ContractParagraph";

export function NaiveContractText({
  contract,
  flagsById,
  selectedFlagId,
  onSelectFlag,
}: {
  contract: ContractFile;
  flagsById: Map<string, Flag>;
  selectedFlagId: string | null;
  onSelectFlag: (id: string) => void;
}) {
  return (
    <div className="font-serif text-[0.95rem] leading-relaxed">
      {contract.paragraphs.map((p) => (
        <div
          key={p.index}
          className="pb-4"
          onClick={(e) => {
            const mark = (e.target as HTMLElement).closest(
              "mark[data-flag-ids]",
            );
            if (!mark) return;
            const ids = mark.getAttribute("data-flag-ids")!.split(" ");
            // Overlapping flags: clicking again cycles through them
            const i = selectedFlagId ? ids.indexOf(selectedFlagId) : -1;
            onSelectFlag(ids[(i + 1) % ids.length]);
          }}
        >
          <ContractParagraph
            paragraph={p}
            flagsById={flagsById}
            selectedFlagId={selectedFlagId}
          />
        </div>
      ))}
    </div>
  );
}
