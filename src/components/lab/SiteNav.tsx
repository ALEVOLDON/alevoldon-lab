import { Link, useRouterState } from "@tanstack/react-router";
import { Github, Mail, Volume2, VolumeX } from "lucide-react";
import { PROFILE } from "@/lib/profile";
import { assetUrl } from "@/lib/asset-url";
import { useLab, useUi } from "@/lib/store";
import { setLabAudioMuted, startLabAudio } from "@/lib/audio";

const tab =
  "inline-flex h-11 items-center px-1 font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-muted transition-colors duration-150 hover:text-fg data-[status=active]:text-fg";

const iconBtn =
  "inline-flex size-11 items-center justify-center text-muted transition-colors duration-150 hover:text-fg";

function enterLab() {
  try {
    startLabAudio();
  } catch {
    /* audio is optional */
  }
}

export function SiteNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const onLab = path === "/lab";
  const muted = useLab((s) => s.muted);
  const lang = useLab((s) => s.lang);
  const toggleMute = useLab((s) => s.toggleMute);
  const setLang = useLab((s) => s.setLang);
  const ui = useUi();

  return (
    <nav
      className="pointer-events-none absolute inset-x-0 top-0 z-30 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-bg)_72%,transparent)_0%,transparent_100%)]"
      aria-label="Site"
    >
      <div className="pointer-events-auto relative mx-auto flex h-16 max-w-6xl items-center justify-between px-5 pt-[max(0.25rem,env(safe-area-inset-top))] sm:h-20 sm:px-8 lg:px-10">
        <Link
          to="/"
          onClick={() => setLabAudioMuted(true)}
          className="flex min-h-11 items-center gap-3 text-display"
          aria-label={ui.home}
        >
          <img
            src={assetUrl(PROFILE.avatar)}
            alt=""
            width={28}
            height={28}
            className="size-7 rounded-sm object-cover outline outline-1 -outline-offset-1 outline-fg/15"
          />
          <span className="font-display text-sm font-semibold tracking-tight">
            <span className={onLab ? "hidden sm:inline" : undefined}>{PROFILE.handle}</span>
            {onLab && (
              <span className="font-mono text-[0.6875rem] font-medium tracking-[0.18em] text-muted uppercase sm:hidden">
                {ui.home}
              </span>
            )}
          </span>
        </Link>

        <div className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-8 sm:flex lg:gap-10">
          <Link to="/" onClick={() => setLabAudioMuted(true)} className={tab} activeOptions={{ exact: true }}>
            {ui.home}
          </Link>
          <Link to="/lab" onClick={enterLab} className={tab}>
            {ui.lab}
          </Link>
          <Link to="/contact" className={tab}>
            {ui.contact}
          </Link>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ru" : "en")}
            className="inline-flex h-11 min-w-11 items-center justify-center px-2 font-mono text-[0.6875rem] tracking-[0.18em] text-muted uppercase transition-colors duration-150 hover:text-fg"
            aria-label={lang === "en" ? "Switch to Russian" : "Переключить на английский"}
          >
            {ui.langOther}
          </button>
          {onLab && (
            <button
              type="button"
              onClick={toggleMute}
              className={iconBtn}
              aria-label={muted ? ui.unmute : ui.mute}
            >
              {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
          )}
          <Link to="/contact" className={`${iconBtn} sm:hidden`} aria-label={ui.contact}>
            <Mail className="size-4" />
          </Link>
          <a href={PROFILE.github} target="_blank" rel="noreferrer" className={iconBtn} aria-label={ui.github}>
            <Github className="size-4" />
          </a>
        </div>
      </div>
    </nav>
  );
}
