import { createFileRoute } from "@tanstack/react-router";

import { DemoShell, demoHead } from "@/components/demo/demo-shell";
import { EstateDemo, type EstateSearch } from "@/demos/estate/EstateDemo";

const KEYS = ["q", "location", "type", "maxPrice", "beds", "baths", "sort", "property"] as const;

export const Route = createFileRoute("/demos/real-estate-website")({
  validateSearch: (search: Record<string, unknown>): EstateSearch => {
    const out: EstateSearch = {};
    for (const key of KEYS) {
      const value = search[key];
      if (typeof value === "string" && value) out[key] = value;
      else if (typeof value === "number") out[key] = String(value);
    }
    return out;
  },
  head: () => demoHead("real-estate-website"),
  component: () => (
    <DemoShell slug="real-estate-website">
      <EstateDemo />
    </DemoShell>
  ),
});
