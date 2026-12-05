import { createFileRoute, redirect } from "@tanstack/react-router";

/** Sign-in for the operations console lives at /admin. */
export const Route = createFileRoute("/adminlogin")({
  beforeLoad: () => {
    throw redirect({ to: "/admin" });
  },
});
