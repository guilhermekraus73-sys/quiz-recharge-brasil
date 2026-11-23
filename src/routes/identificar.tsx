import { createFileRoute } from "@tanstack/react-router";
import Identificar from "@/pages/Identificar";

export const Route = createFileRoute("/identificar")({
  head: () => ({
    meta: [
      { title: "Identificar Cuenta — COD Mobile" },
      { name: "description", content: "Ingresa tu ID de jugador para recibir tus CP." },
      { property: "og:title", content: "Identificar Cuenta — COD Mobile" },
      { property: "og:description", content: "Ingresa tu ID de jugador para recibir tus CP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Identificar,
});
