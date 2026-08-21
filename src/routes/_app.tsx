import { useEffect } from "react";
import { Outlet, createFileRoute } from "@tanstack/react-router";
import { LabCanvas } from "@/components/lab/LabCanvas";
import { SiteNav } from "@/components/lab/SiteNav";
import { useLab } from "@/lib/store";
import { refreshGithubStats } from "@/lib/github";

export const Route = createFileRoute("/_app")({
  component: AppShell,
});

function AppShell() {
  const setReducedMotion = useLab((s) => s.setReducedMotion);
  const hydrate = useLab((s) => s.hydrate);

  useEffect(() => {
    hydrate();
    void refreshGithubStats();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [hydrate, setReducedMotion]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-bg text-fg">
      <LabCanvas />
      <SiteNav />
      <Outlet />
    </main>
  );
}
