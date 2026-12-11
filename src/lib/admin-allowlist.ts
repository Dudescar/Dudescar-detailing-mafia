export function isAuthorizedAdminEmail(email?: string | null): boolean {
  const allowlist = process.env.ADMIN_EMAILS?.trim();
  if (!allowlist) return true;
  if (!email) return false;

  const allowed = allowlist
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (allowed.length === 0) return true;
  return allowed.includes(email.toLowerCase());
}
