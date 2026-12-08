ALTER TABLE public.br_pix_orders
  ADD COLUMN utm jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN paid_at timestamptz,
  ADD COLUMN refunded_at timestamptz;

CREATE TABLE public.br_utmify_notifications (
  order_id uuid NOT NULL REFERENCES public.br_pix_orders(id) ON DELETE CASCADE,
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (order_id, status)
);
GRANT ALL ON public.br_utmify_notifications TO service_role;
ALTER TABLE public.br_utmify_notifications ENABLE ROW LEVEL SECURITY;