import { Outlet, ScrollRestoration, useLocation } from "react-router";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";

export function RootLayout() {
  // The machine page is a full-screen scene with its own HUD, so it skips the site chrome.
  const immersive = useLocation().pathname === "/";

  return (
    <>
      {!immersive && <SiteHeader />}
      <Outlet />
      {!immersive && <SiteFooter />}
      <ScrollRestoration />
    </>
  );
}
