import { createFileRoute } from "@tanstack/react-router";

import { DemoShell, demoHead } from "@/components/demo/demo-shell";
import { BarzinDemo } from "@/demos/barzin/BarzinDemo";

export const Route = createFileRoute("/demos/barzin")({
  head: () => demoHead("barzin"),
  component: () => (
    <DemoShell slug="barzin">
      <BarzinDemo />
    </DemoShell>
  ),
});
