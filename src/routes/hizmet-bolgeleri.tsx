import { Outlet, createFileRoute } from "@tanstack/react-router";

/** Yalnızca sarmalayıcı; head alt sayfalarda (bkz. hizmetler.tsx). */
export const Route = createFileRoute("/hizmet-bolgeleri")({
  component: () => <Outlet />,
});
