import { createFileRoute } from "@tanstack/react-router";

import { DemoShell, demoHead } from "@/components/demo/demo-shell";
import { PlateDemo } from "@/demos/plates/PlateDemo";

export const Route = createFileRoute("/demos/car-plate-detector")({
  head: () => demoHead("car-plate-detector"),
  component: () => (
    <DemoShell slug="car-plate-detector">
      <PlateDemo />
    </DemoShell>
  ),
});
