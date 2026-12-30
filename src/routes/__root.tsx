import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import { LanguageProvider } from "@/lib/i18n";
import "../styles.css";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Igor Cabral — Design & Art Direction" },
      { name: "description", content: "Igor Cabral’s portfolio: graphic design and art direction." },
      { name: "author", content: "Igor Cabral" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700;800;900&family=Great+Vibes&display=swap",
      },
    ],
  }),
  component: RootComponent,
  errorComponent: RootError,
});

function RootError() {
  return (
    <LanguageProvider>
      <p style={{ padding: 24 }}>Something went wrong. Please reload.</p>
    </LanguageProvider>
  );
}

// Keep this root providers-only: canvas preview routes (/__mockup,
// /__component) render inside it, so any chrome leaks into every frame.
function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <><HeadContent /><QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <LanguageProvider>
        <Outlet />
      </LanguageProvider>
    </QueryClientProvider></>
  );
}
