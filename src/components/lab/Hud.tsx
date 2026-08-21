import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, ExternalLink, Github, X } from "lucide-react";
import { PILLARS, PROFILE, PROJECTS, projectById, type Pillar, type Project } from "@/lib/profile";
import { useLab, useUi, type Filter } from "@/lib/store";
import { cn } from "@/lib/cn";
import { cueLabFilter, cueLabSelect, setLabAudioMuted, startLabAudio } from "@/lib/audio";
import { LabHint } from "@/components/lab/LabHint";

const FILTERS: { id: Filter }[] = [{ id: "all" }, { id: "ai" }, { id: "three" }, { id: "audio" }];

function pillarText(id: Pillar) {
  if (id === "ai") return "text-magenta";
  if (id === "audio") return "text-coral";
  return "text-accent";
}

function filterLabel(id: Filter, ui: ReturnType<typeof useUi>, short: boolean) {
  if (id === "all") return short ? ui.all : ui.allSystems;
  return short ? ui.pillars[id] : ui.pillarLabels[id];
}

export function Hud() {
  const selectedId = useLab((s) => s.selectedId);
  const hoveredId = useLab((s) => s.hoveredId);
  const filter = useLab((s) => s.filter);
  const muted = useLab((s) => s.muted);
  const lang = useLab((s) => s.lang);
  const stats = useLab((s) => s.stats);
  const select = useLab((s) => s.select);
  const setFilter = useLab((s) => s.setFilter);
  const toggleMute = useLab((s) => s.toggleMute);
  const navigate = useNavigate();
  const ui = useUi();
  const filterReady = useRef(false);

  const active = projectById(selectedId ?? hoveredId);
  const listed = useMemo(
    () => (filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.pillar === filter)),
    [filter],
  );

  useEffect(() => {
    setLabAudioMuted(muted);
  }, [muted]);

  useEffect(() => {
    if (!selectedId) return;
    const project = projectById(selectedId);
    if (project) cueLabSelect(project.pillar);
  }, [selectedId]);

  useEffect(() => {
    if (!filterReady.current) {
      filterReady.current = true;
      return;
    }
    cueLabFilter(filter);
  }, [filter]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedId) {
          select(null);
          return;
        }
        setLabAudioMuted(true);
        void navigate({ to: "/" });
        return;
      }
      if (e.key === "1") setFilter("ai");
      if (e.key === "2") setFilter("three");
      if (e.key === "3") setFilter("audio");
      if (e.key === "0") setFilter("all");
      if (e.key === "m" || e.key === "M") toggleMute();
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const ids = listed.map((p) => p.id);
        if (!ids.length) return;
        const current = selectedId ? ids.indexOf(selectedId) : -1;
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = ids[(current + dir + ids.length) % ids.length];
        if (next) select(next);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listed, navigate, select, selectedId, setFilter, toggleMute]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 text-fg">
      <LabHint />

      <div className="pointer-events-auto absolute top-[5.75rem] right-4 hidden w-44 sm:block">
        <dl className="hud-panel space-y-2 rounded-lg p-3">
          {[
            [ui.repos, String(stats.publicRepos)],
            [ui.followers, String(stats.followers)],
            [ui.since, String(PROFILE.since)],
            [ui.status, PROFILE.hireable ? ui.statusOpen : ui.statusBusy],
          ].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-3">
              <dt className="font-mono text-[0.625rem] tracking-[0.16em] text-subtle uppercase">{k}</dt>
              <dd className="font-mono text-xs tabular-nums text-fg">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <nav className="pointer-events-auto absolute bottom-6 left-6 hidden sm:block sm:max-w-sm">
        <div className="flex gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                "h-11 shrink-0 rounded-md px-4 font-mono text-[0.6875rem] tracking-[0.14em] uppercase transition-[box-shadow,background-color,color] duration-150 ease-out active:scale-[0.96]",
                filter === item.id
                  ? "bg-accent text-accent-fg"
                  : "text-muted shadow-[var(--shadow-border)] hover:text-fg hover:shadow-[var(--shadow-border-hover)]",
              )}
            >
              {filterLabel(item.id, ui, false)}
            </button>
          ))}
        </div>
        <p className="mt-3 font-mono text-[0.625rem] tracking-[0.14em] text-subtle uppercase">{ui.homeExit}</p>
      </nav>

      {!selectedId && (
        <div className="pointer-events-auto absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
          <div className="hud-panel rounded-xl p-1">
            <div className="flex">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={cn(
                    "h-11 flex-1 rounded-lg font-mono text-[0.6875rem] tracking-[0.12em] uppercase transition-colors duration-150",
                    filter === item.id ? "bg-accent text-accent-fg" : "text-muted",
                  )}
                >
                  {filterLabel(item.id, ui, true)}
                </button>
              ))}
            </div>
            <p className="px-2 py-1.5 text-center font-mono text-[0.625rem] tracking-[0.14em] text-subtle uppercase">
              {ui.tapNode}
            </p>
          </div>
        </div>
      )}

      <div className="pointer-events-auto absolute top-[5.75rem] bottom-28 left-6 hidden w-48 overflow-y-auto sm:block">
        <p className="mb-2 font-mono text-[0.625rem] tracking-[0.18em] text-subtle uppercase">{ui.works}</p>
        <ul className="space-y-0.5">
          {listed.map((project) => (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => select(project.id === selectedId ? null : project.id)}
                className={cn(
                  "flex min-h-11 w-full items-center rounded-sm px-2 text-left text-sm transition-colors duration-150",
                  selectedId === project.id
                    ? pillarText(project.pillar)
                    : hoveredId === project.id
                      ? "text-fg"
                      : "text-muted hover:text-fg",
                )}
              >
                {project.title}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {active && (
        <ProjectCard
          project={active}
          lang={lang}
          selected={Boolean(selectedId)}
          preview={!selectedId}
          onClose={() => select(null)}
          onOpen={() => {
            if (!selectedId) select(active.id);
          }}
        />
      )}
    </div>
  );
}

function ProjectCover({ src }: { src: string }) {
  const [ok, setOk] = useState(true);
  if (!ok) {
    return <div className="h-28 rounded-md bg-elevated sm:h-32" aria-hidden="true" />;
  }
  return (
    <img
      src={src}
      alt=""
      width={640}
      height={320}
      onError={() => setOk(false)}
      className="h-28 w-full rounded-md object-cover outline outline-1 -outline-offset-1 outline-accent/20 sm:h-32"
    />
  );
}

function ProjectCard({
  project,
  lang,
  selected,
  preview,
  onClose,
  onOpen,
}: {
  project: Project;
  lang: "en" | "ru";
  selected: boolean;
  preview: boolean;
  onClose: () => void;
  onOpen: () => void;
}) {
  const ui = useUi();

  return (
    <aside
      className={cn(
        "pointer-events-auto",
        preview && "hidden sm:block",
        "absolute inset-x-0 bottom-0 sm:inset-auto sm:top-[5.75rem] sm:right-6 sm:left-auto sm:w-[24rem] sm:bottom-auto",
      )}
    >
      <div
        className={cn(
          "hud-panel max-h-[min(72dvh,36rem)] overflow-y-auto p-4 sm:rounded-xl sm:p-5",
          "rounded-t-2xl pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-5",
          !preview && "sheet-up",
        )}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-fg/20 sm:hidden" />
        <ProjectCover src={project.image} />
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <p className={cn("font-mono text-[0.625rem] tracking-[0.18em] uppercase", pillarText(project.pillar))}>
              {ui.pillarLabels[project.pillar]} · {project.year}
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-display">{project.title}</h2>
          </div>
          {selected ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:text-fg"
              aria-label={ui.closeProject}
            >
              <X className="size-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:text-fg"
              aria-label={ui.focusProject}
            >
              <ArrowUpRight className="size-4" />
            </button>
          )}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-fg">{project.hook[lang]}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">{project.description[lang]}</p>
        <p className="mt-3 font-mono text-[0.625rem] tracking-[0.08em] text-subtle uppercase">
          {ui.role} · {project.role[lang]}
        </p>
        <p className="mt-2 font-mono text-[0.625rem] tracking-[0.08em] text-subtle uppercase sm:hidden">
          {project.tags.join(" · ")}
        </p>
        <ul className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
          {project.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-sm px-2 py-1 font-mono text-[0.625rem] tracking-[0.08em] text-subtle uppercase shadow-[var(--shadow-border)]"
            >
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-2">
          <a
            href={project.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-accent px-4 font-medium text-accent-fg transition-transform duration-150 ease-out active:scale-[0.96] sm:flex-none"
          >
            <Github className="size-3.5" />
            {ui.repository}
          </a>
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-fg shadow-[var(--shadow-border)] transition-transform duration-150 ease-out hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96]"
            >
              <ExternalLink className="size-3.5" />
              {ui.live}
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}

function enterLab() {
  try {
    startLabAudio();
  } catch {
    /* audio is optional */
  }
}

export function Intro() {
  const ui = useUi();

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto sm:overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_20%,color-mix(in_oklab,var(--color-bg)_40%,transparent)_58%,var(--color-bg)_100%)] sm:bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-bg)_82%,transparent)_0%,color-mix(in_oklab,var(--color-bg)_35%,transparent)_48%,transparent_100%)]" />

      <div className="relative flex min-h-dvh items-end sm:hidden">
        <div className="relative w-full px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="hud-panel stagger-in rounded-2xl p-5">
            <p className="font-mono text-[0.6875rem] tracking-[0.22em] text-accent uppercase">{ui.kicker}</p>
            <h1 className="mt-3 font-display text-[2.25rem] leading-none font-semibold tracking-tight text-display">
              {PROFILE.handle}
            </h1>
            <p className="mt-2 text-sm text-muted">{PROFILE.name}</p>
            <p className="mt-4 text-sm leading-relaxed text-muted">{ui.manifesto}</p>
            <p className="mt-4 font-mono text-[0.6875rem] tracking-[0.12em] uppercase">
              {PILLARS.map((pillar, i) => (
                <span key={pillar.id}>
                  {i > 0 && <span className="mx-2 text-subtle">·</span>}
                  <span className={pillarText(pillar.id)}>{ui.pillars[pillar.id]}</span>
                </span>
              ))}
            </p>
            <Link
              to="/lab"
              onClick={enterLab}
              className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent font-display text-sm font-semibold tracking-wide text-accent-fg transition-transform duration-150 ease-out active:scale-[0.96]"
            >
              {ui.enterLab}
            </Link>
            <Link
              to="/contact"
              className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-lg text-sm text-muted"
            >
              {ui.hire}
            </Link>
          </div>
        </div>
      </div>

      <div className="relative hidden min-h-dvh items-center sm:flex">
        <div className="relative w-full max-w-xl px-10 pt-28">
          <div className="stagger-in">
            <p className="font-mono text-[0.6875rem] tracking-[0.24em] text-accent uppercase">{ui.kicker}</p>
            <h1 className="mt-5 font-display text-5xl font-semibold tracking-tight text-display">{PROFILE.handle}</h1>
            <p className="mt-2 text-sm text-muted">{PROFILE.name}</p>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted">{ui.manifesto}</p>
            <p className="mt-5 font-mono text-[0.6875rem] tracking-[0.14em] uppercase">
              {PILLARS.map((pillar, i) => (
                <span key={pillar.id}>
                  {i > 0 && <span className="mx-3 text-subtle">·</span>}
                  <span className={pillarText(pillar.id)}>{ui.pillars[pillar.id]}</span>
                </span>
              ))}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2">
              {ui.stack.map((row) => (
                <p key={row.group} className="font-mono text-[0.6875rem] text-subtle">
                  <span className="text-muted">{row.group}</span>
                  <span className="mx-2 text-border-strong">/</span>
                  {row.items}
                </p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/lab"
                onClick={enterLab}
                className="inline-flex h-12 min-w-44 items-center justify-center rounded-md bg-accent px-6 font-display text-sm font-semibold tracking-wide text-accent-fg transition-transform duration-150 ease-out active:scale-[0.96]"
              >
                {ui.enterLab}
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-12 items-center px-4 text-sm text-fg shadow-[var(--shadow-border)] transition-transform duration-150 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96]"
              >
                {ui.hire}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
