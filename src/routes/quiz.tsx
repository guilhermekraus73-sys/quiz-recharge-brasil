import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "Quiz — Desafío COD Mobile" },
      { name: "description", content: "Responde el quiz de COD Mobile y desbloquea descuentos." },
      { property: "og:title", content: "Quiz — Desafío COD Mobile" },
      { property: "og:description", content: "Responde el quiz de COD Mobile y desbloquea descuentos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
