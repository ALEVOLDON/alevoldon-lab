import { createFileRoute } from "@tanstack/react-router";
import { ContactPanel } from "@/components/lab/ContactPanel";

export const Route = createFileRoute("/_app/contact")({
  component: ContactPage,
  head: () => ({
    meta: [{ title: "Contact · ALEVOLDON" }],
  }),
});

function ContactPage() {
  return <ContactPanel />;
}
