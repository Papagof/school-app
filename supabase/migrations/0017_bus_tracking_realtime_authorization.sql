-- 0017_bus_tracking_realtime_authorization.sql
-- Realtime Authorization for the live bus-position broadcast channel
-- `trip:{tripId}`. Verified against current Supabase docs
-- (https://supabase.com/docs/guides/realtime/authorization) rather than
-- assumed. Clients must connect with { config: { private: true } }.
--
-- MANUAL STEP REQUIRED (not expressible in SQL): disable "Allow public
-- access" in this project's Realtime settings
-- (https://supabase.com/dashboard/project/nrdxcztrabylgktqajfa/settings/realtime)
-- so private-channel enforcement is actually active.

create policy trip_position_receive on "realtime"."messages" for select to authenticated using (
  realtime.messages.extension = 'broadcast'
  and exists (
    select 1 from bus_trips bt
    where 'trip:' || bt.id::text = (select realtime.topic())
      and (
        is_staff_admin()
        or bt.route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids()))
        or bt.route_id in (select route_id from pupil_route_assignments where pupil_id in (select current_parent_pupil_ids()))
      )
  )
);

create policy trip_position_send on "realtime"."messages" for insert to authenticated with check (
  realtime.messages.extension = 'broadcast'
  and exists (
    select 1 from bus_trips bt
    where 'trip:' || bt.id::text = (select realtime.topic())
      and (
        is_staff_admin()
        or bt.route_id in (select id from bus_routes where bus_id in (select current_driver_bus_ids()))
      )
  )
);
