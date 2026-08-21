import { ExternalLink, Github } from "lucide-react";
import { PROFILE } from "@/lib/profile";
import { useUi } from "@/lib/store";

export function ContactPanel() {
  const ui = useUi();

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto sm:overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_20%,color-mix(in_oklab,var(--color-bg)_40%,transparent)_58%,var(--color-bg)_100%)] sm:bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-bg)_82%,transparent)_0%,color-mix(in_oklab,var(--color-bg)_35%,transparent)_48%,transparent_100%)]" />
      <div className="relative flex min-h-dvh items-end sm:items-center">
        <div className="relative w-full px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:max-w-xl sm:px-10 sm:pt-28 sm:pb-0">
          <div className="hud-panel stagger-in rounded-2xl p-5 sm:bg-transparent sm:p-0 sm:shadow-none">
            <p className="font-mono text-[0.6875rem] tracking-[0.22em] text-accent uppercase">{ui.hire}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-display sm:text-5xl">
              {ui.contactTitle}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">{ui.contactBody}</p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <a
                href={PROFILE.site}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-5 font-display text-sm font-semibold text-accent-fg transition-transform duration-150 ease-out active:scale-[0.96]"
              >
                <ExternalLink className="size-4" />
                {ui.contactSite}
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg px-5 text-sm text-fg shadow-[var(--shadow-border)] transition-transform duration-150 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96]"
              >
                <Github className="size-4" />
                {ui.github}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
