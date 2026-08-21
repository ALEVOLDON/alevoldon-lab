import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Hud } from "@/components/lab/Hud";
import { startLabAudio, setLabAudioMuted } from "@/lib/audio";
import { projectById } from "@/lib/profile";
import { useLab } from "@/lib/store";

type LabSearch = { p?: string };

export const Route = createFileRoute("/_app/lab")({
  validateSearch: (raw: Record<string, unknown>): LabSearch => ({
    p: typeof raw.p === "string" && raw.p.length > 0 ? raw.p : undefined,
  }),
  component: LabPage,
  head: ({ match }) => {
    const id = match.search.p;
    const project = id ? projectById(id) : undefined;
    return {
      meta: [{ title: project ? `${project.title} · ALEVOLDON` : "Lab · ALEVOLDON" }],
    };
  },
});

function LabPage() {
  const { p } = Route.useSearch();
  const navigate = useNavigate({ from: "/lab" });

  useEffect(() => {
    useLab.setState({ muted: false });
    const unlock = () => {
      try {
        startLabAudio();
      } catch {
        /* audio is optional */
      }
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      setLabAudioMuted(true);
    };
  }, []);

  useEffect(() => {
    if (p && !projectById(p)) {
      void navigate({ search: {}, replace: true });
      return;
    }
    const id = p && projectById(p) ? p : null;
    if (useLab.getState().selectedId !== id) useLab.getState().select(id);
  }, [navigate, p]);

  useEffect(() => {
    return useLab.subscribe((state, prev) => {
      if (state.selectedId === prev.selectedId) return;
      const next = state.selectedId ?? undefined;
      const current = new URL(window.location.href).searchParams.get("p") ?? undefined;
      if (next === current) return;
      void navigate({ search: next ? { p: next } : {}, replace: true });
    });
  }, [navigate]);

  return <Hud />;
}
