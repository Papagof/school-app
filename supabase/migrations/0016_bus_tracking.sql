-- 0016_bus_tracking.sql
-- School bus tracking (spec 3.8): buses/routes/stops/assignments, trips,
-- trip events, SOS alerts, the narrow manifest RPC, and current_driver_bus_ids().

create type trip_direction as enum ('morning','afternoon');
create type trip_status as enum ('scheduled','in_progress','completed','cancelled');
create type trip_event_type as enum ('boarded','alighted');

alter table fee_items add column is_bus_fee_item boolean not null default false;

create table buses (
  id uuid primary key default gen_random_uuid(),
  vehicle_identifier text not null unique,
  driver_profile_id uuid references profiles(id),
  attendant_profile_id uuid references profiles(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table bus_routes (
  id uuid primary key default gen_random_uuid(),
  bus_id uuid not null references buses(id) on delete cascade,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table bus_route_stops (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references bus_routes(id) on delete cascade,
  name text not null,
  sequence_order smallint not null,
  lat numeric(9,6) not null,
  lng numeric(9,6) not null,
  unique (route_id, sequence_order)
);

create table pupil_route_assignments (
  id uuid primary key default gen_random_uuid(),
  pupil_id uuid not null unique references pupils(id) on delete cascade,
  route_id uuid not null references bus_routes(id) on delete cascade,
  stop_id uuid not null references bus_route_stops(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table bus_trips (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references bus_routes(id),
  trip_date date not null,
  direction trip_direction not null,
  status trip_status not null default 'scheduled',
  started_at timestamptz,
  completed_at timestamptz,
  last_lat numeric(9,6),
  last_lng numeric(9,6),
  last_position_at timestamptz,
  created_at timestamptz not null default now(),
  unique (route_id, trip_date, direction)
);

create table trip_events (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references bus_trips(id) on delete cascade,
  pupil_id uuid not null references pupils(id),
  event_type trip_event_type not null,
  occurred_at timestamptz not null default now(),
  lat numeric(9,6),
  lng numeric(9,6),
  marked_by uuid references profiles(id),
  unique (trip_id, pupil_id, event_type)
);

create table sos_alerts (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references bus_trips(id) on delete cascade,
  raised_by uuid not null references profiles(id),
  raised_at timestamptz not null default now(),
  message text,
  resolved boolean not null default false,
  resolved_by uuid references profiles(id),
  resolved_at timestamptz
);

create index idx_bus_routes_bus on bus_routes(bus_id);
create index idx_bus_route_stops_route on bus_route_stops(route_id);
create index idx_pupil_route_assignments_route on pupil_route_assignments(route_id);
create index idx_pupil_route_assignments_stop on pupil_route_assignments(stop_id);
create index idx_bus_trips_route on bus_trips(route_id);
create index idx_trip_events_trip on trip_events(trip_id);
create index idx_trip_events_pupil on trip_events(pupil_id);
create index idx_trip_events_marked_by on trip_events(marked_by);
create index idx_sos_alerts_trip on sos_alerts(trip_id);
create index idx_sos_alerts_raised_by on sos_alerts(raised_by);
create index idx_buses_driver on buses(driver_profile_id);
create index idx_buses_attendant on buses(attendant_profile_id);

-- ===== Helper =====
create function current_driver_bus_ids()
returns setof uuid
language sql stable security definer set search_path = public as
$$
  select id from buses
  where driver_profile_id = (select auth.uid())
     or attendant_profile_id = (select auth.uid())
$$;

revoke execute on function current_driver_bus_ids() from public, anon;
grant execute on function current_driver_bus_ids() to authenticated;

-- ===== RLS: buses =====
alter table buses enable row level security;

create policy buses_select on buses for select using (
  is_staff_admin()
  or driver_profile_id = (select auth.uid())
  or attendant_profile_id = (select auth.uid())
  or id in (
      select br.bus_id from bus_routes br
      join pupil_route_assignments pra on pra.route_id = br.id
      where pra.pupil_id in (select current_parent_pupil_ids()))
);
create policy buses_insert on buses for insert with check (is_staff_admin());
create policy buses_update on buses for update using (is_staff_admin()) with check (is_staff_admin());
create policy buses_delete on buses for delete using (is_staff_admin());

-- ===== RLS: bus_routes =====
alter table bus_routes enable row level security;

create policy bus_routes_select on bus_routes for select using (
  is_staff_admin()
  or bus_id in (select current_driver_bus_ids())
  or id in (select route_id from pupil_route_assignments where pupil_id in (select current_parent_pupil_ids()))
);
create policy bus_routes_insert on bus_routes for insert with check (is_staff_admin());
create policy bus_routes_update on bus_routes for update using (is_staff_admin()) with check (is_staff_admin());
create policy bus_routes_delete on bus_routes for delete using (is_staff_admin());

-- ===== RLS: bus_route_stops =====
alter table bus_route_stops enable row level security;

create policy bus_route_stops_select on bus_route_stops for select using (
  is_staff_admin()
  or route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids()))
  or route_id in (select route_id from pupil_route_assignments where pupil_id in (select current_parent_pupil_ids()))
);
create policy bus_route_stops_insert on bus_route_stops for insert with check (is_staff_admin());
create policy bus_route_stops_update on bus_route_stops for update using (is_staff_admin()) with check (is_staff_admin());
create policy bus_route_stops_delete on bus_route_stops for delete using (is_staff_admin());

-- ===== RLS: pupil_route_assignments (no driver/attendant clause -- see fn_get_route_manifest) =====
alter table pupil_route_assignments enable row level security;

create policy pupil_route_assignments_select on pupil_route_assignments for select using (
  is_staff_admin() or pupil_id in (select current_parent_pupil_ids())
);
create policy pupil_route_assignments_insert on pupil_route_assignments for insert with check (is_staff_admin());
create policy pupil_route_assignments_update on pupil_route_assignments for update using (is_staff_admin()) with check (is_staff_admin());
create policy pupil_route_assignments_delete on pupil_route_assignments for delete using (is_staff_admin());

-- ===== RLS: bus_trips =====
alter table bus_trips enable row level security;

create policy bus_trips_select on bus_trips for select using (
  is_staff_admin()
  or route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids()))
  or route_id in (select route_id from pupil_route_assignments where pupil_id in (select current_parent_pupil_ids()))
);
create policy bus_trips_insert on bus_trips for insert with check (
  is_staff_admin() or route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids()))
);
create policy bus_trips_update on bus_trips for update using (
  is_staff_admin() or route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids()))
) with check (
  is_staff_admin() or route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids()))
);
create policy bus_trips_delete on bus_trips for delete using (is_staff_admin());

-- ===== RLS: trip_events =====
alter table trip_events enable row level security;

create policy trip_events_select on trip_events for select using (
  is_staff_admin()
  or trip_id in (select id from bus_trips where route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids())))
  or pupil_id in (select current_parent_pupil_ids())
);
create policy trip_events_insert on trip_events for insert with check (
  (
    is_staff_admin()
    or trip_id in (select id from bus_trips where route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids())))
  )
  and marked_by = (select auth.uid())
);
create policy trip_events_update on trip_events for update using (is_staff_admin()) with check (is_staff_admin());
create policy trip_events_delete on trip_events for delete using (
  is_staff_admin()
  or (
    marked_by = (select auth.uid())
    and trip_id in (select id from bus_trips where route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids())))
  )
);

-- ===== RLS: sos_alerts =====
alter table sos_alerts enable row level security;

create policy sos_alerts_select on sos_alerts for select using (
  is_staff_admin()
  or trip_id in (select id from bus_trips where route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids())))
  or raised_by = (select auth.uid())
);
create policy sos_alerts_insert on sos_alerts for insert with check (
  (
    is_staff_admin()
    or trip_id in (select id from bus_trips where route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids())))
  )
  and raised_by = (select auth.uid())
);
create policy sos_alerts_update on sos_alerts for update using (is_staff_admin()) with check (is_staff_admin());
create policy sos_alerts_delete on sos_alerts for delete using (is_staff_admin());

-- ===== Narrow manifest RPC: the only way a driver/attendant resolves pupil names =====
create function fn_get_route_manifest(p_route_id uuid)
returns table(pupil_id uuid, pupil_name text, stop_id uuid, stop_name text, stop_sequence smallint)
language plpgsql security definer set search_path = public as $$
begin
  if not (
    is_staff_admin()
    or p_route_id in (select br.id from bus_routes br where br.bus_id in (select current_driver_bus_ids()))
  ) then
    raise exception 'insufficient privileges';
  end if;

  return query
  select p.id, p.first_name || ' ' || p.last_name, s.id, s.name, s.sequence_order
  from pupil_route_assignments pra
  join pupils p on p.id = pra.pupil_id
  join bus_route_stops s on s.id = pra.stop_id
  where pra.route_id = p_route_id
  order by s.sequence_order;
end;
$$;

revoke execute on function fn_get_route_manifest(uuid) from public, anon;
grant execute on function fn_get_route_manifest(uuid) to authenticated;
