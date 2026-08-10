-- 0018_sos_alerts_resolved_by_index.sql
create index idx_sos_alerts_resolved_by on sos_alerts(resolved_by);
