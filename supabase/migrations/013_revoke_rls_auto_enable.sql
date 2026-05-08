-- ════════════════════════════════════════════════════════════════
-- 013_revoke_rls_auto_enable.sql
-- Supabase ships an event-trigger helper `public.rls_auto_enable()`
-- that auto-enables RLS on any CREATE TABLE in public schema.
-- It grants EXECUTE to anon/authenticated by default (for event triggers
-- to function), which Supabase's own security advisor flags as unsafe.
--
-- Safe remediation: revoke RPC access while leaving it callable
-- via event trigger (which runs in postgres role context).
-- ════════════════════════════════════════════════════════════════

REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
