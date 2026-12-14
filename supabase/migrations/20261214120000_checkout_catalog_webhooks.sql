-- Server-side source of truth for prices, coupons and webhook idempotency.
create table public.catalog_prices (
  product_id text primary key,
  price_cents integer not null check (price_cents > 0)
);
create table public.coupons (
  code text primary key,
  pct integer not null check (pct between 1 and 100)
);
create table public.webhook_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

-- RLS on with no policies: only the service role (Edge Functions) can touch them.
alter table public.catalog_prices enable row level security;
alter table public.coupons enable row level security;
alter table public.webhook_events enable row level security;

insert into public.catalog_prices (product_id, price_cents) values
  ('rbx-400', 1791),
  ('rbx-800', 3141),
  ('rbx-1700', 6561),
  ('rbx-4500', 16641),
  ('rbx-10000', 35991),
  ('psn-150', 13500),
  ('psn-300', 27000),
  ('psn-360', 32400),
  ('psn-400', 36000),
  ('gta-6-standard', 27900),
  ('gta-6-ultimate', 31900),
  ('fifa-29-standard', 19990),
  ('fifa-29-ultimate', 29990),
  ('ff-1060', 3765),
  ('ff-2180', 7365),
  ('ff-5600', 17575),
  ('ff-22400', 70304),
  ('xbox-200', 18000),
  ('xbox-combo', 27000),
  ('gp-ultimate', 6921),
  ('gp-premium', 5391),
  ('lol-50', 4320),
  ('lol-100', 8640),
  ('val-50', 4320),
  ('val-100', 8640),
  ('lol-20', 1728);

insert into public.coupons (code, pct) values
  ('FLOW20', 20),
  ('PLAYNASFERIAS', 10);

-- Allocates stock codes to a paid order atomically.
-- All-or-nothing: if any line lacks stock the order becomes 'awaiting_stock'.
create or replace function public.fulfill_order(p_order_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_item jsonb;
  v_ids uuid[];
  v_found uuid[];
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'order_not_found'; end if;
  if v_order.status not in ('paid', 'awaiting_stock') then return v_order.status; end if;

  v_ids := '{}';
  for v_item in select * from jsonb_array_elements(v_order.items) loop
    select coalesce(array_agg(id), '{}') into v_found from (
      select id from public.product_codes
      where product_id = v_item->>'id' and status = 'available'
      order by created_at
      limit (v_item->>'qty')::int
      for update skip locked
    ) s;
    if coalesce(array_length(v_found, 1), 0) < (v_item->>'qty')::int then
      update public.orders set status = 'awaiting_stock' where id = p_order_id;
      return 'awaiting_stock';
    end if;
    v_ids := v_ids || v_found;
  end loop;

  update public.product_codes
     set status = 'delivered', order_id = p_order_id, delivered_at = now()
   where id = any (v_ids);
  update public.orders set status = 'fulfilled', fulfilled_at = now() where id = p_order_id;
  return 'fulfilled';
end;
$$;

revoke all on function public.fulfill_order(uuid) from public, anon, authenticated;
grant execute on function public.fulfill_order(uuid) to service_role;
