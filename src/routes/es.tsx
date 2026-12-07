import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";

export const Route = createFileRoute("/es")({
  head: () => ({
    meta: [
      { title: "Desafío COD Mobile — Quiz" },
      { name: "description", content: "Supera el reto y obtén hasta 90% OFF en paquetes de CP." },
      { property: "og:title", content: "Desafío COD Mobile — Quiz" },
      { property: "og:description", content: "Supera el reto y obtén hasta 90% OFF en paquetes de CP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Rajdhani:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  component: Index,
});
