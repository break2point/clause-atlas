import { memo } from "react";
import type { Paragraph, Flag } from "../types";
import { CATEGORY_BY_ID } from "../categories";

interface Props {
  paragraph: Paragraph;
  flagsById: Map<string, Flag>;
  selectedFlagId?: string | null;
}

export const ContractParagraph = memo(function ContractParagraph({
  paragraph,
  flagsById,
  selectedFlagId,
}: Props) {
  return (
    <p className="mb-4 whitespace-pre-wrap">
      {paragraph.segments.map((seg, i) => {
        if (seg.flagIds.length === 0) return seg.text;
        const primary = flagsById.get(seg.flagIds[0]);
        const style = primary ? CATEGORY_BY_ID.get(primary.category)?.mark : "";
        const selected =
          selectedFlagId != null && seg.flagIds.includes(selectedFlagId);
        return (
          <mark
            key={i}
            data-flag-ids={seg.flagIds.join(" ")}
            className={[
              "rounded-sm text-inherit underline underline-offset-4",
              seg.flagIds.length > 1 ? "decoration-[3px]" : "decoration-2", // overlap = thicker line
              style,
              selected ? "ring-2 ring-blue-700" : "",
            ].join(" ")}
          >
            {seg.text}
          </mark>
        );
      })}
    </p>
  );
});
