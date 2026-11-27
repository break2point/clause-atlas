import type { ContractFile, Flag } from "../types";
import { ContractParagraph } from "./ContractParagraph";

export function NaiveContractText({
  contract,
  flagsById,
  selectedFlagId,
}: {
  contract: ContractFile;
  flagsById: Map<string, Flag>;
  selectedFlagId: string | null;
}) {
  return (
    <div className="font-serif text-[0.95rem] leading-relaxed">
      {contract.paragraphs.map((p) => (
        <ContractParagraph
          key={p.index}
          paragraph={p}
          flagsById={flagsById}
          selectedFlagId={selectedFlagId}
        />
      ))}
    </div>
  );
}
