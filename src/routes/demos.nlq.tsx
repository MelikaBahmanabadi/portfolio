import { createFileRoute } from "@tanstack/react-router";

import { DemoShell, demoHead } from "@/components/demo/demo-shell";
import { NlqDemo } from "@/demos/nlq/NlqDemo";

export const Route = createFileRoute("/demos/nlq")({
  head: () => demoHead("nlq"),
  component: () => (
    <DemoShell slug="nlq">
      <NlqDemo />
    </DemoShell>
  ),
});
