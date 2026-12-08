-- TETA COFFEE workflow functions and starter catalog
-- Applied to Supabase project jlzidfsudpwzhkxqwxkc on 2026-12-08.

create or replace function public.teta_get_table(p_table_token uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'table_id', t.id,
    'table_number', t.table_number,
    'label', coalesce(t.label, 'Meja ' || t.table_number)
  )
  from public.teta_tables t
  where t.qr_token = p_table_token and t.is_active = true;
$$;
grant execute on function public.teta_get_table(uuid) to anon, authenticated;

create or replace function public.teta_get_bestsellers(p_limit integer default 3)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
  from (
    select i.product_id, i.product_name as name, sum(i.quantity)::integer as sold
    from public.teta_order_items i
    join public.teta_orders o on o.id = i.order_id
    where o.status <> 'dibatalkan'
    group by i.product_id, i.product_name
    order by sum(i.quantity) desc, i.product_name
    limit greatest(1, least(coalesce(p_limit, 3), 10))
  ) x;
$$;
grant execute on function public.teta_get_bestsellers(integer) to anon, authenticated;

create or replace function public.teta_complete_order(p_order_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_order public.teta_orders%rowtype;
begin
  if not private.teta_has_role(array['owner', 'barista']) then
    raise exception 'Akses ditolak';
  end if;
  select * into v_order from public.teta_orders where id = p_order_id for update;
  if not found then raise exception 'Pesanan tidak ditemukan'; end if;
  update public.teta_orders
    set status = 'selesai', payment_status = 'lunas'
    where id = p_order_id;
  insert into public.teta_transactions(order_id, amount, method, status)
    values (p_order_id, v_order.total, 'cash', 'lunas')
    on conflict (order_id) do update
      set amount = excluded.amount, status = 'lunas', method = 'cash', paid_at = now();
end;
$$;
grant execute on function public.teta_complete_order(uuid) to authenticated;

insert into public.teta_categories (name, slug, sort_order, is_active)
values
  ('Signature', 'signature', 1, true),
  ('Kopi', 'kopi', 2, true),
  ('Non-Kopi', 'non-kopi', 3, true)
on conflict (slug) do update
set name = excluded.name, sort_order = excluded.sort_order, is_active = true;

insert into public.teta_products
  (category_id, name, description, price, stock, is_available, is_active, sort_order)
select c.id, v.name, v.description, v.price, null, true, true, v.sort_order
from (values
  ('signature','Butterscotch','Espresso lembut dengan sentuhan butterscotch',15000,1),
  ('signature','Honey Berry','Perpaduan manis madu dan berry yang segar',23000,2),
  ('kopi','Americano','Espresso dan air, sederhana dan bold',13000,1),
  ('kopi','Lychee Americano','Americano dengan aroma leci yang segar',20000,2),
  ('kopi','Karamel','Kopi susu dengan karamel creamy',15000,3),
  ('kopi','Hazelnut','Kopi susu dengan aroma hazelnut',15000,4),
  ('kopi','Vanilla','Kopi susu vanilla yang smooth',15000,5),
  ('kopi','Gula Aren','Kopi susu dengan gula aren khas',15000,6),
  ('kopi','Pandan','Kopi susu dengan aroma pandan',15000,7),
  ('kopi','Pistachio','Kopi creamy dengan pistachio',15000,8),
  ('non-kopi','Blue Ocean','Minuman soda biru yang menyegarkan',15000,1),
  ('non-kopi','Lychee Squash','Soda leci dengan sensasi sparkling',15000,2),
  ('non-kopi','Matcha','Matcha creamy dengan rasa earthy',15000,3),
  ('non-kopi','Red Velvet','Minuman red velvet yang lembut',15000,4),
  ('non-kopi','Taro','Taro milk dengan rasa manis lembut',15000,5),
  ('non-kopi','Melon Squash','Squash melon segar dan ringan',15000,6),
  ('non-kopi','Coklat','Coklat creamy untuk segala suasana',15000,7)
) as v(category_slug, name, description, price, sort_order)
join public.teta_categories c on c.slug = v.category_slug
where not exists (
  select 1 from public.teta_products p where lower(p.name) = lower(v.name)
);
