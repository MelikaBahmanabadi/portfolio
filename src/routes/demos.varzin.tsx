import { createFileRoute } from "@tanstack/react-router";

import { DemoShell, demoHead } from "@/components/demo/demo-shell";
import { VarzinDemo } from "@/demos/varzin/VarzinDemo";

export const Route = createFileRoute("/demos/varzin")({
  head: () => demoHead("varzin"),
  component: () => (
    <DemoShell slug="varzin">
      <VarzinDemo />
    </DemoShell>
  ),
});
