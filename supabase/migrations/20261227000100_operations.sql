-- Goods from India into the US warehouse: duty by customs code, the import checklist, and counting the shelves.

-- What the customs broker answered. The code is kept as digits, and a short code also covers the longer codes below it.
create table public.duty_rates (
  id uuid primary key default gen_random_uuid(),
  hs_code text not null unique check (hs_code ~ '^[0-9]{4,10}$'),
  duty_bp int not null check (duty_bp between 0 and 100000),
  note text not null default '',
  confirmed_on date not null,
  updated_by uuid,
  updated_at timestamptz not null default now()
);

alter table public.shipment_compliance add column checks text[] not null default '{}';

create table public.stock_counts (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  status text not null default 'open',
  bin_id uuid not null references public.bins(id),
  note text not null default '',
  created_by uuid,
  created_at timestamptz not null default now(),
  posted_at timestamptz
);
-- Two people never count the same shelf at once.
create unique index one_open_count on public.stock_counts (bin_id) where status = 'open';
create index on public.stock_counts (bin_id);
create table public.stock_count_lines (
  id uuid primary key default gen_random_uuid(),
  count_id uuid not null references public.stock_counts(id),
  variant_id uuid not null references public.variants(id),
  -- What the app had at the moment the number was typed in. Empty until the product is counted.
  expected int not null default 0,
  counted int check (counted >= 0),
  unique (count_id, variant_id)
);
create index on public.stock_count_lines (variant_id);
insert into app.state_transitions (entity, from_status, to_status) values
  ('stock_count', null, 'open'), ('stock_count', 'open', 'posted'), ('stock_count', 'open', 'cancelled');
create trigger t before insert or update of status on public.stock_counts for each row execute function app.guard_status('stock_count');

do $$ declare t text; begin
  foreach t in array '{duty_rates,stock_counts,stock_count_lines}'::text[] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('grant select on public.%I to authenticated', t);
    -- Suppliers have no rule here.
    execute format('create policy staff_read on public.%I for select to authenticated using ((select app.is_staff()))', t);
    execute format('create trigger zz_demo after insert on public.%I for each row when (current_setting(''app.demo_batch'', true) <> '''') execute function app.note_demo()', t);
  end loop;
end $$;
