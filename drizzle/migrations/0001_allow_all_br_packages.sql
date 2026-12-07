ALTER TABLE public.br_pix_orders DROP CONSTRAINT br_pix_orders_package_id_check;
ALTER TABLE public.br_pix_orders ADD CONSTRAINT br_pix_orders_package_id_check CHECK (package_id >= 1);