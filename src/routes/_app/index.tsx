import { createFileRoute } from "@tanstack/react-router";
import { Intro } from "@/components/lab/Hud";

export const Route = createFileRoute("/_app/")({
  component: HomePage,
  head: () => ({
    meta: [{ title: "ALEVOLDON" }],
  }),
});

function HomePage() {
  return <Intro />;
}
