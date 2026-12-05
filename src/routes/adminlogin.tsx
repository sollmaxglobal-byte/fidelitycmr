import { createFileRoute, redirect } from "@tanstack/react-router";

/** The operations console now lives at its private address. */
export const Route = createFileRoute("/adminlogin")({
  beforeLoad: () => {
    throw redirect({ to: "/ops-console-9x4k" });
  },
});
