CREATE TABLE public.project_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL,
  company text,
  service text,
  budget text,
  timeline text,
  message text NOT NULL,
  source text,
  flagged_as_bot boolean NOT NULL DEFAULT false
);
CREATE INDEX project_inquiries_created_at_idx ON public.project_inquiries (created_at DESC);
GRANT ALL ON public.project_inquiries TO service_role;
ALTER TABLE public.project_inquiries ENABLE ROW LEVEL SECURITY;