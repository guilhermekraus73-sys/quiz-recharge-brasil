import { createFileRoute } from "@tanstack/react-router";
import Recharge from "@/pages/Recharge";

export const Route = createFileRoute("/recharge")({
  head: () => ({
    meta: [
      { title: "Recarga CP — COD Mobile" },
      { name: "description", content: "Elige tu paquete de CP con bonus 2X." },
      { property: "og:title", content: "Recarga CP — COD Mobile" },
      { property: "og:description", content: "Elige tu paquete de CP con bonus 2X." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Recharge,
});
