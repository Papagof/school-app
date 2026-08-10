-- 0011_add_bus_driver_role.sql
-- New enum value must be committed before any later migration references it
-- (Postgres forbids using a new enum value in the same transaction that added it).

alter type user_role add value 'bus_driver_attendant';
