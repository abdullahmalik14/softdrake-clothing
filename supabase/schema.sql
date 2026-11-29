-- SoftDrake Clothing — Supabase schema
-- Dashboard → SQL Editor → New query → paste this file → Run.
-- Run once on an empty project. The browser never queries these tables;
-- the Next.js server uses the service role key, which bypasses row level security.

create extension if not exists pgcrypto;

do $$ begin
  create type public.order_status as enum (
    'PENDING',
    'CONFIRMED',
    'PACKED',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'RETURNED'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  details text[] not null default '{}',
  price integer not null,
  compare_at_price integer,
  images text[] not null default '{}',
  garment text not null default 'tshirt',
  color text not null default '#2b2b2b',
  featured boolean not null default false,
  active boolean not null default true,
  category_id uuid references public.categories (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  size text not null,
  color_name text not null,
  color_hex text not null default '#2b2b2b',
  stock integer not null default 0,
  sku text unique,
  unique (product_id, size, color_name)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  email text,
  city text not null default '',
  address text not null default '',
  notes text not null default '',
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  access_key text not null,
  customer_id uuid references public.customers (id) on delete set null,
  name text not null,
  email text,
  phone text not null,
  address text not null,
  city text not null,
  postal_code text not null default '',
  customer_note text not null default '',
  subtotal integer not null,
  shipping_fee integer not null,
  total integer not null,
  payment_method text not null default 'COD',
  payment_status text not null default 'UNPAID',
  status public.order_status not null default 'PENDING',
  courier text not null default '',
  tracking_number text not null default '',
  tracking_url text not null default '',
  admin_notes text not null default '',
  restocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.variants (id) on delete set null,
  name text not null,
  size text not null,
  color_name text not null,
  garment text not null default 'tshirt',
  color text not null default '#2b2b2b',
  image text not null default '',
  price integer not null,
  quantity integer not null
);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_active_featured_idx on public.products (active, featured);
create index if not exists variants_product_id_idx on public.variants (product_id);
create index if not exists variants_stock_idx on public.variants (stock);
create index if not exists customers_email_idx on public.customers (email);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_customer_id_idx on public.orders (customer_id);
create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_events_order_id_idx on public.order_events (order_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists categories_updated_at on public.categories;
create trigger categories_updated_at before update on public.categories
for each row execute function public.set_updated_at();

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists customers_updated_at on public.customers;
create trigger customers_updated_at before update on public.customers
for each row execute function public.set_updated_at();

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists settings_updated_at on public.settings;
create trigger settings_updated_at before update on public.settings
for each row execute function public.set_updated_at();

-- Checkout is one transaction: lock variants, decrement stock, upsert the customer, write the order.
create or replace function public.place_order(payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_item record;
  v_row record;
  v_lines jsonb := '[]'::jsonb;
  v_seen integer := 0;
  v_subtotal integer := 0;
  v_shipping integer;
  v_phone text;
  v_email text;
  v_customer_id uuid;
  v_order_id uuid;
  v_number text;
  v_prefix text;
  v_try integer;
  v_result jsonb;
begin
  if payload->'items' is null or jsonb_typeof(payload->'items') <> 'array' or jsonb_array_length(payload->'items') = 0 then
    raise exception 'CHECKOUT:Your bag is empty';
  end if;

  if coalesce((payload->'order'->>'shippingFee')::integer, 0) < 0 then
    raise exception 'CHECKOUT:Invalid shipping fee';
  end if;

  for v_item in
    select (e->>'variantId')::uuid as variant_id,
           sum((e->>'quantity')::integer) as quantity
    from jsonb_array_elements(payload->'items') e
    group by 1
  loop
    if v_item.quantity is null or v_item.quantity < 1 or v_item.quantity > 40 then
      raise exception 'CHECKOUT:Invalid quantity';
    end if;

    select
      v.id as variant_id,
      v.stock,
      v.size,
      v.color_name,
      v.color_hex,
      v.product_id,
      p.name as product_name,
      p.price,
      p.active,
      p.garment,
      p.images
    into v_row
    from public.variants v
    join public.products p on p.id = v.product_id
    where v.id = v_item.variant_id
    for update of v;

    if not found then
      raise exception 'CHECKOUT:Some items in your bag are no longer available. Please review your bag.';
    end if;

    if not v_row.active then
      raise exception 'CHECKOUT:% is no longer available.', v_row.product_name;
    end if;

    if v_row.stock < v_item.quantity then
      raise exception 'CHECKOUT:Sorry, only % left of % (%, %).', v_row.stock, v_row.product_name, v_row.size, v_row.color_name;
    end if;

    update public.variants
    set stock = stock - v_item.quantity
    where id = v_row.variant_id;

    v_subtotal := v_subtotal + v_row.price * v_item.quantity;
    v_seen := v_seen + 1;
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'productId', v_row.product_id,
      'variantId', v_row.variant_id,
      'name', v_row.product_name,
      'size', v_row.size,
      'colorName', v_row.color_name,
      'garment', v_row.garment,
      'color', v_row.color_hex,
      'image', coalesce(v_row.images[1], ''),
      'price', v_row.price,
      'quantity', v_item.quantity
    ));
  end loop;

  if v_seen = 0 then
    raise exception 'CHECKOUT:Your bag is empty';
  end if;

  v_shipping := case
    when v_subtotal <= 0 then 0
    when v_subtotal >= coalesce((payload->'order'->>'freeShippingThreshold')::integer, 0) then 0
    else coalesce((payload->'order'->>'shippingFee')::integer, 0)
  end;

  v_phone := payload->'customer'->>'phone';
  v_email := nullif(payload->'customer'->>'email', '');

  insert into public.customers (name, phone, email, city, address)
  values (
    payload->'customer'->>'name',
    v_phone,
    v_email,
    coalesce(payload->'customer'->>'city', ''),
    coalesce(payload->'customer'->>'address', '')
  )
  on conflict (phone) do update set
    name = excluded.name,
    email = coalesce(excluded.email, customers.email),
    city = excluded.city,
    address = excluded.address,
    updated_at = now()
  returning id into v_customer_id;

  v_prefix := coalesce(nullif(payload->'order'->>'numberPrefix', ''), 'SDC');
  v_number := null;
  for v_try in 1..6 loop
    v_number := v_prefix || '-' || lpad((floor(random() * 1000000))::integer::text, 6, '0');
    exit when not exists (select 1 from public.orders where number = v_number);
    v_number := null;
  end loop;
  if v_number is null then
    v_number := v_prefix || '-' || right((extract(epoch from clock_timestamp()) * 1000)::bigint::text, 8);
  end if;

  insert into public.orders (
    number, access_key, customer_id, name, email, phone, address, city,
    postal_code, customer_note, subtotal, shipping_fee, total, payment_method, payment_status, status
  ) values (
    v_number,
    payload->'order'->>'accessKey',
    v_customer_id,
    payload->'customer'->>'name',
    v_email,
    v_phone,
    payload->'customer'->>'address',
    payload->'customer'->>'city',
    coalesce(payload->'order'->>'postalCode', ''),
    coalesce(payload->'order'->>'customerNote', ''),
    v_subtotal,
    v_shipping,
    v_subtotal + v_shipping,
    coalesce(nullif(payload->'order'->>'paymentMethod', ''), 'COD'),
    'UNPAID',
    'PENDING'
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id, product_id, variant_id, name, size, color_name, garment, color, image, price, quantity
  )
  select
    v_order_id,
    (l->>'productId')::uuid,
    (l->>'variantId')::uuid,
    l->>'name',
    l->>'size',
    l->>'colorName',
    coalesce(l->>'garment', 'tshirt'),
    coalesce(l->>'color', '#2b2b2b'),
    coalesce(l->>'image', ''),
    (l->>'price')::integer,
    (l->>'quantity')::integer
  from jsonb_array_elements(v_lines) l;

  insert into public.order_events (order_id, status, note)
  values (
    v_order_id,
    'PENDING',
    coalesce(nullif(payload->'order'->>'eventNote', ''), 'Order placed online (Cash on Delivery)')
  );

  select jsonb_build_object(
    'id', o.id,
    'number', o.number,
    'accessKey', o.access_key,
    'status', o.status,
    'name', o.name,
    'email', o.email,
    'phone', o.phone,
    'address', o.address,
    'city', o.city,
    'customerNote', o.customer_note,
    'subtotal', o.subtotal,
    'shippingFee', o.shipping_fee,
    'total', o.total,
    'paymentMethod', o.payment_method,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', i.name,
        'size', i.size,
        'colorName', i.color_name,
        'price', i.price,
        'quantity', i.quantity
      ))
      from public.order_items i
      where i.order_id = o.id
    ), '[]'::jsonb)
  )
  into v_result
  from public.orders o
  where o.id = v_order_id;

  return v_result;
end;
$$;

-- Status changes that cancel or re-open an order also move stock, in one transaction.
create or replace function public.update_order(payload jsonb)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_id uuid := (payload->>'id')::uuid;
  v_status public.order_status := (payload->>'status')::public.order_status;
  v_order public.orders%rowtype;
  v_was_closed boolean;
  v_now_closed boolean;
  v_bad record;
begin
  select * into v_order from public.orders where id = v_id for update;
  if not found then
    raise exception 'CHECKOUT:Order not found';
  end if;

  v_was_closed := v_order.status in ('CANCELLED', 'RETURNED');
  v_now_closed := v_status in ('CANCELLED', 'RETURNED');

  if (not v_was_closed and v_now_closed and not v_order.restocked)
     or (v_was_closed and not v_now_closed and v_order.restocked) then
    perform 1
    from public.variants v
    join public.order_items i on i.variant_id = v.id
    where i.order_id = v_id
    for update of v;
  end if;

  if not v_was_closed and v_now_closed and not v_order.restocked then
    update public.variants v
    set stock = v.stock + i.quantity
    from public.order_items i
    where i.order_id = v_id
      and i.variant_id is not null
      and v.id = i.variant_id;
    update public.orders set restocked = true where id = v_id;
  end if;

  if v_was_closed and not v_now_closed and v_order.restocked then
    select i.name, i.size
    into v_bad
    from public.order_items i
    join public.variants v on v.id = i.variant_id
    where i.order_id = v_id
      and v.stock < i.quantity
    limit 1;

    if found then
      raise exception 'CHECKOUT:Not enough stock to re-open (% %)', v_bad.name, v_bad.size;
    end if;

    update public.variants v
    set stock = v.stock - i.quantity
    from public.order_items i
    where i.order_id = v_id
      and i.variant_id is not null
      and v.id = i.variant_id;
    update public.orders set restocked = false where id = v_id;
  end if;

  update public.orders set
    status = v_status,
    courier = coalesce(payload->>'courier', ''),
    tracking_number = coalesce(payload->>'trackingNumber', ''),
    tracking_url = coalesce(payload->>'trackingUrl', ''),
    admin_notes = coalesce(payload->>'adminNotes', ''),
    payment_status = coalesce(nullif(payload->>'paymentStatus', ''), payment_status)
  where id = v_id;

  if coalesce((payload->>'recordEvent')::boolean, false) then
    insert into public.order_events (order_id, status, note)
    values (v_id, v_status, coalesce(payload->>'eventNote', ''));
  end if;
end;
$$;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.settings enable row level security;
alter table public.subscribers enable row level security;

grant all on table public.categories, public.products, public.variants, public.customers, public.orders, public.order_items, public.order_events, public.settings, public.subscribers to service_role;
revoke all on table public.categories, public.products, public.variants, public.customers, public.orders, public.order_items, public.order_events, public.settings, public.subscribers from anon, authenticated;

-- Product + variant edits roll back together if a SKU or size/colour clashes.
create or replace function public.save_product(payload jsonb)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_id uuid;
  v_variants jsonb := coalesce(payload->'variants', '[]'::jsonb);
  v_index integer;
  v_variant jsonb;
  v_variant_id uuid;
  v_details text[];
  v_images text[];
begin
  v_id := nullif(payload->>'id', '')::uuid;
  v_details := array(select value from jsonb_array_elements_text(coalesce(payload->'product'->'details', '[]'::jsonb)));
  v_images := array(select value from jsonb_array_elements_text(coalesce(payload->'product'->'images', '[]'::jsonb)));

  if v_id is null then
    insert into public.products (
      name, slug, description, details, images, price, compare_at_price,
      category_id, garment, color, featured, active
    ) values (
      payload->'product'->>'name',
      payload->'product'->>'slug',
      coalesce(payload->'product'->>'description', ''),
      v_details,
      v_images,
      (payload->'product'->>'price')::integer,
      nullif(payload->'product'->>'compareAtPrice', '')::integer,
      nullif(payload->'product'->>'categoryId', '')::uuid,
      coalesce(payload->'product'->>'garment', 'tshirt'),
      coalesce(payload->'product'->>'color', '#2b2b2b'),
      coalesce((payload->'product'->>'featured')::boolean, false),
      coalesce((payload->'product'->>'active')::boolean, true)
    )
    returning id into v_id;
  else
    update public.products set
      name = payload->'product'->>'name',
      slug = payload->'product'->>'slug',
      description = coalesce(payload->'product'->>'description', ''),
      details = v_details,
      images = v_images,
      price = (payload->'product'->>'price')::integer,
      compare_at_price = nullif(payload->'product'->>'compareAtPrice', '')::integer,
      category_id = nullif(payload->'product'->>'categoryId', '')::uuid,
      garment = coalesce(payload->'product'->>'garment', 'tshirt'),
      color = coalesce(payload->'product'->>'color', '#2b2b2b'),
      featured = coalesce((payload->'product'->>'featured')::boolean, false),
      active = coalesce((payload->'product'->>'active')::boolean, true)
    where id = v_id;
    if not found then
      raise exception 'CHECKOUT:Product not found';
    end if;
  end if;

  delete from public.variants
  where product_id = v_id
    and not (id = any (
      select (e->>'id')::uuid
      from jsonb_array_elements(v_variants) e
      where coalesce(e->>'id', '') <> ''
    ));

  if jsonb_array_length(v_variants) > 0 then
    for v_index in 0 .. jsonb_array_length(v_variants) - 1 loop
      v_variant := v_variants->v_index;
      v_variant_id := nullif(v_variant->>'id', '')::uuid;
      if v_variant_id is null then
        insert into public.variants (product_id, size, color_name, color_hex, stock, sku)
        values (
          v_id,
          v_variant->>'size',
          v_variant->>'colorName',
          coalesce(v_variant->>'colorHex', '#2b2b2b'),
          coalesce((v_variant->>'stock')::integer, 0),
          nullif(v_variant->>'sku', '')
        );
      else
        update public.variants set
          size = v_variant->>'size',
          color_name = v_variant->>'colorName',
          color_hex = coalesce(v_variant->>'colorHex', '#2b2b2b'),
          stock = coalesce((v_variant->>'stock')::integer, 0),
          sku = nullif(v_variant->>'sku', '')
        where id = v_variant_id and product_id = v_id;
        if not found then
          raise exception 'CHECKOUT:Variant not found';
        end if;
      end if;
    end loop;
  end if;

  return v_id;
end;
$$;

revoke all on function public.place_order(jsonb) from public, anon, authenticated;
revoke all on function public.update_order(jsonb) from public, anon, authenticated;
revoke all on function public.save_product(jsonb) from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
grant execute on function public.place_order(jsonb), public.update_order(jsonb), public.save_product(jsonb) to service_role;
