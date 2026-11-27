import type { ContractFile, Flag } from "../types";

/** The clause's full text, joined across paragraphs if it spans a break. */
export function flagText(contract: ContractFile, flag: Flag): string {
  const parts: string[] = [];
  for (let i = flag.paragraphIndex; i <= flag.endParagraphIndex; i++) {
    for (const s of contract.paragraphs[i].segments)
      if (s.flagIds.includes(flag.id)) parts.push(s.text);
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

/** Position in document order (flags are already sorted by the preprocessing script). */
export function flagPosition(contract: ContractFile, flagId: string): number {
  return contract.flags.findIndex((f) => f.id === flagId);
}
