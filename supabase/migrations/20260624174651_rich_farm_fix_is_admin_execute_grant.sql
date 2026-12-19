-- The REVOKE EXECUTE FROM PUBLIC in the security hardening migration also
-- removed EXECUTE from the `authenticated` role (which inherits from public).
-- This breaks every RLS policy that calls is_admin(), including the profiles
-- SELECT policy, causing admin logins to return null and show "no admin access".
--
-- is_admin() is SECURITY DEFINER and only returns the caller's own status,
-- so granting EXECUTE to authenticated poses no security risk.

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
