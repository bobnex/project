import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/avatar-studio")({
  beforeLoad: () => {
    throw redirect({ to: "/clans", replace: true, statusCode: 301 });
  },
  head: () => ({
    meta: [
      { title: "Clan Headquarters | Juvora Esports" },
      {
        name: "description",
        content: "Open your Juvora clan headquarters, discover clans, and enter the War Arena.",
      },
      { property: "og:title", content: "Clan Headquarters | Juvora Esports" },
      {
        property: "og:description",
        content: "Open your Juvora clan headquarters, discover clans, and enter the War Arena.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});