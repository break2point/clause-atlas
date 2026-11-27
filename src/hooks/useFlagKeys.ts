import { useEffect } from "react";
import type { ContractFile, Flag } from "../types";

/** Move focus to a flag's highlight. It may not be rendered until the virtualiser catches up. */
export function focusFlag(id: string) {
  let tries = 0;
  const tick = () => {
    const el = document.querySelector<HTMLElement>(
      `mark[data-flag-ids~="${id}"]`,
    );
    if (el)
      el.focus({ preventScroll: true }); // the virtualiser already scrolled
    else if (tries++ < 10) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function useFlagKeys(
  contract: ContractFile,
  selectedFlag: Flag | null,
  selectFlag: (id: string | null) => void,
) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (
        (e.target as HTMLElement).closest(
          'input, textarea, select, [contenteditable="true"]',
        )
      )
        return;

      const { flags } = contract;
      if (flags.length === 0) return;
      const pos = selectedFlag
        ? flags.findIndex((f) => f.id === selectedFlag.id)
        : -1;

      let target: Flag | undefined;
      if (e.key === "n" || e.key === "j")
        target = flags[Math.min(flags.length - 1, pos + 1)];
      else if ((e.key === "p" || e.key === "k") && pos > 0)
        target = flags[pos - 1];
      else if (e.key === "Escape" && selectedFlag) {
        selectFlag(null);
        return;
      }

      if (target) {
        e.preventDefault();
        selectFlag(target.id);
        focusFlag(target.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [contract, selectedFlag, selectFlag]);
}
