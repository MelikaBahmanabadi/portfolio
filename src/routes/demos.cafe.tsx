import { createFileRoute } from "@tanstack/react-router";

import { DemoShell, demoHead } from "@/components/demo/demo-shell";
import { CafeDemo } from "@/demos/cafe/CafeDemo";

export const Route = createFileRoute("/demos/cafe")({
  head: () => demoHead("cafe"),
  component: () => (
    <DemoShell slug="cafe">
      <CafeDemo />
    </DemoShell>
  ),
});
