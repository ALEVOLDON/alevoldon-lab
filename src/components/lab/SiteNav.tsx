import { Link, useRouterState } from "@tanstack/react-router";
import { Github, Mail, Volume2, VolumeX } from "lucide-react";
import { PROFILE } from "@/lib/profile";
import { useLab, useUi } from "@/lib/store";
import { setLabAudioMuted, startLabAudio } from "@/lib/audio";

const tab =
  "inline-flex h-11 shrink-0 items-center rounded-md px-3 font-mono text-[0.6875rem] tracking-[0.14em] uppercase text-muted transition-colors duration-150 hover:text-fg data-[status=active]:bg-accent data-[status=active]:text-accent-fg data-[status=active]:hover:text-accent-fg";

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
      className="pointer-events-none absolute inset-x-0 top-0 z-30 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6"
      aria-label="Site"
    >
      <div className="hud-panel pointer-events-auto mx-auto flex h-14 max-w-5xl items-center gap-1 rounded-xl px-2 sm:h-16 sm:px-3">
        <Link
          to="/"
          onClick={() => setLabAudioMuted(true)}
          className="flex min-h-11 min-w-11 items-center gap-2 rounded-md px-2 text-display"
          aria-label={ui.home}
        >
          <img
            src={PROFILE.avatar}
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-sm object-cover outline outline-1 -outline-offset-1 outline-accent/35"
          />
          <span className="font-display text-sm font-semibold tracking-tight">
            <span className={onLab ? "hidden sm:inline" : undefined}>{PROFILE.handle}</span>
            {onLab && (
              <span className="font-mono text-[0.6875rem] font-medium tracking-[0.16em] text-muted uppercase sm:hidden">
                {ui.home}
              </span>
            )}
          </span>
        </Link>

        <div className="ml-1 hidden items-center sm:flex">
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

        <div className="ml-auto flex items-center">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ru" : "en")}
            className="inline-flex h-11 min-w-11 items-center justify-center rounded-md px-2 font-mono text-[0.6875rem] tracking-[0.14em] text-muted uppercase"
            aria-label={lang === "en" ? "Switch to Russian" : "Переключить на английский"}
          >
            {ui.langOther}
          </button>
          {onLab && (
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex size-11 items-center justify-center rounded-md text-fg transition-transform duration-150 ease-out active:scale-[0.96]"
              aria-label={muted ? ui.unmute : ui.mute}
            >
              {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
          )}
          <Link
            to="/contact"
            className="inline-flex size-11 items-center justify-center rounded-md text-fg sm:hidden"
            aria-label={ui.contact}
          >
            <Mail className="size-4" />
          </Link>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex size-11 items-center justify-center rounded-md text-fg transition-transform duration-150 ease-out active:scale-[0.96]"
            aria-label={ui.github}
          >
            <Github className="size-4" />
          </a>
        </div>
      </div>
    </nav>
  );
}
