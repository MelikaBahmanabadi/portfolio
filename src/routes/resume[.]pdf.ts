import { createFileRoute } from "@tanstack/react-router";

import { buildResumePdf } from "@/lib/resume-pdf";

/** Generates the résumé PDF from the same data as the résumé page. */
export const Route = createFileRoute("/resume.pdf")({
  server: {
    handlers: {
      GET: async () => {
        const pdf = buildResumePdf();
        return new Response(pdf as BodyInit, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'attachment; filename="Melika-Bahmanabadi-Resume.pdf"',
            "Content-Length": String(pdf.byteLength),
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
