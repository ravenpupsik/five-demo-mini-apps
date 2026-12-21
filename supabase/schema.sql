-- Run once as the owner in a dedicated Supabase project. Safe to repeat.
begin;
create table if not exists public.repair_entries (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  slot text not null,
  blocked boolean not null default false,
  owner_hash text,
  status integer not null default 0 check (status between 0 and 6),
  details jsonb not null default '{}'::jsonb,
  photo text,
  tg_user text,
  created timestamptz not null default now(),
  check ((blocked and owner_hash is null and status = 0)
         or (not blocked and owner_hash is not null))
);
-- Manual holds and appointments compete for exactly the same slot.
create unique index if not exists repair_slot_open
  on public.repair_entries (brand, slot) where status <> 6;
create index if not exists repair_owner
  on public.repair_entries (owner_hash, created desc);
create table if not exists public.repair_prices (
  brand text not null,
  service text not null,
  price integer not null check (price >= 0),
  primary key (brand, service)
);
alter table public.repair_entries enable row level security;
alter table public.repair_prices enable row level security;
revoke all on public.repair_entries, public.repair_prices from anon, authenticated, public;
grant select, insert, update, delete on public.repair_entries, public.repair_prices to service_role;

-- Only the server invokes this function. p is built from allowlisted fields.
create table if not exists public.repair_showcase (
  singleton boolean primary key default true check (singleton),
  brand text not null check(brand in ('rempoint','bazaar','goodok','garant','remteam'))
);
alter table public.repair_showcase enable row level security;
revoke all on public.repair_showcase from anon, authenticated, public;
grant select, update on public.repair_showcase to service_role;
insert into public.repair_showcase (brand) values ('rempoint') on conflict do nothing;

create or replace function public.repair_request(p jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  op text := p->>'action';
  b text := p->>'brand';
  h text := p->>'owner';
  a boolean := coalesce((p->>'admin')::boolean, false);
  item public.repair_entries%rowtype;
  result jsonb;
  amount integer;
  new_status integer;
begin
  if op in ('showcase','choose') then
    if op='choose' then
      if a is not true then return '{"error":"denied"}'::jsonb; end if;
      update public.repair_showcase set brand=b where singleton=true;
    end if;
    return (select jsonb_build_object('brand', brand) from public.repair_showcase where singleton=true);
  end if;
  if op = 'state' then
    with visible as (
      select r.*, sum(coalesce(octet_length(r.photo),0)) over (order by r.created desc) as photo_bytes
      from public.repair_entries r
      where r.brand = b and not r.blocked and (a or r.owner_hash = h)
      order by r.created desc limit 100
    )
    select jsonb_build_object(
      'orders', coalesce((select jsonb_agg(v.details || jsonb_build_object(
        'id', v.id, 'status', v.status, 'slot', v.slot, 'created', v.created,
        'photo', case when v.photo_bytes <= 2800000 then coalesce(v.photo,'') else '' end,
        'hasPhoto', v.photo is not null) order by v.created desc) from visible v),'[]'::jsonb),
      'busy', coalesce((select jsonb_agg(r.slot) from public.repair_entries r
        where r.brand = b and not r.blocked and r.status <> 6
          and r.slot >= to_char(now() at time zone 'Asia/Almaty','YYYY-MM-DD')),'[]'::jsonb),
      'blocked', coalesce((select jsonb_agg(r.slot) from public.repair_entries r
        where r.brand = b and r.blocked and r.slot >= to_char(now() at time zone 'Asia/Almaty','YYYY-MM-DD')),'[]'::jsonb),
      'prices', coalesce((select jsonb_object_agg(t.service,t.price) from public.repair_prices t where t.brand=b),'{}'::jsonb)
    ) into result;
    return result;
  elsif op = 'create' then
    -- Serialize submissions for the same phone or browser across brands.
    perform pg_advisory_xact_lock(1, hashtext(h));
    perform pg_advisory_xact_lock(2, hashtext(p->'details'->>'phone'));
    if (select count(*) from public.repair_entries r
        where r.created > now()-interval '15 minutes'
        and (r.owner_hash = h or r.details->>'phone' = p->'details'->>'phone')) >= 8 then
      return '{"error":"rate"}'::jsonb;
    end if;
    select t.price into amount from public.repair_prices t
      where t.brand = b and t.service = p->'details'->>'service';
    insert into public.repair_entries (id,brand,slot,owner_hash,details,photo,tg_user)
      values ((p->>'id')::uuid, b, p->>'slot', h,
        case when amount is null then p->'details'
          else (p->'details') || jsonb_build_object('price',amount) end,
        nullif(p->>'photo',''),p->>'tg') returning * into item;
  elsif op = 'photo' then
    select r.photo into result from (select to_jsonb(e.photo) as photo
      from public.repair_entries e where e.id=(p->>'id')::uuid and e.brand=b
      and not e.blocked and (a or e.owner_hash=h)) r;
    if not found then return '{"error":"missing"}'::jsonb; end if;
    return jsonb_build_object('photo',coalesce(result,'""'::jsonb));
  elsif op = 'status' then
    new_status := (p->>'status')::integer;
    select * into item from public.repair_entries r
      where r.id=(p->>'id')::uuid and r.brand=b and not r.blocked
        and (a or r.owner_hash=h) for update;
    if not found then return '{"error":"missing"}'::jsonb; end if;
    if item.status = new_status then return '{"ok":true}'::jsonb; end if;
    if item.status in (5,6) or (new_status = 6 and item.status > 1)
       or (new_status <> 6 and (not a or new_status <> item.status+1))
       or (p ? 'previous' and (p->>'previous')::integer <> item.status) then
       return '{"error":"stale"}'::jsonb;
    end if;
    update public.repair_entries set status=new_status where id=item.id returning * into item;
  elsif op = 'block' and a then
    if (p->>'blocked')::boolean then
      insert into public.repair_entries (brand,slot,blocked) values (b,p->>'slot',true);
    else
      delete from public.repair_entries r where r.brand=b and r.slot=p->>'slot' and r.blocked;
    end if;
    return '{"ok":true}'::jsonb;
  elsif op = 'price' and a then
    insert into public.repair_prices (brand,service,price)
      values (b,p->>'service',(p->>'price')::integer)
      on conflict (brand,service) do update set price=excluded.price;
    return '{"ok":true}'::jsonb;
  else
    return '{"error":"denied"}'::jsonb;
  end if;
  -- Private notification payload, stripped before returning to the browser.
  return jsonb_build_object('ok',true,'update',item.details || jsonb_build_object(
    'id',item.id,'slot',item.slot,'status',item.status,'tg',item.tg_user));
exception when unique_violation then
  return '{"error":"conflict"}'::jsonb;
end $$;
revoke all on function public.repair_request(jsonb) from public, anon, authenticated;
grant execute on function public.repair_request(jsonb) to service_role;
commit;
