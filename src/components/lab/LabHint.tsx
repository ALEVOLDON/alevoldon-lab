import { useLab, useUi } from "@/lib/store";

export function LabHint() {
  const hintSeen = useLab((s) => s.hintSeen);
  const hydrated = useLab((s) => s.hydrated);
  const dismissHint = useLab((s) => s.dismissHint);
  const ui = useUi();
  if (!hydrated || hintSeen) return null;

  return (
    <div className="pointer-events-auto absolute inset-x-3 top-[5.75rem] z-20 sm:inset-x-auto sm:left-1/2 sm:w-[22rem] sm:-translate-x-1/2">
      <div className="hud-panel sheet-up rounded-xl p-4 sm:p-5">
        <p className="font-mono text-[0.625rem] tracking-[0.18em] text-accent uppercase">{ui.lab}</p>
        <p className="mt-2 text-sm text-fg">{ui.hintOrbit}</p>
        <p className="mt-1 text-sm text-muted">{ui.hintTap}</p>
        <button
          type="button"
          onClick={dismissHint}
          className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-md bg-accent font-display text-sm font-semibold text-accent-fg transition-transform duration-150 ease-out active:scale-[0.96]"
        >
          {ui.hintOk}
        </button>
      </div>
    </div>
  );
}
