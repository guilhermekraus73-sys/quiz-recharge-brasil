CREATE TABLE public.br_cakto_auth (
  id text PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  access_token text NOT NULL,
  expires_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.br_cakto_auth TO service_role;
ALTER TABLE public.br_cakto_auth ENABLE ROW LEVEL SECURITY;