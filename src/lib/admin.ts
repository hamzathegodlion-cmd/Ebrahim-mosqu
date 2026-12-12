/**
 * Bootstrap admin account.
 *
 * This email is the only account that is granted the `admin` role on first
 * sign-in, without an `emailDirectory` entry — see the `users` create rule in
 * `firestore.rules` (`isBootstrappedAdmin()`). It is intentionally a shared,
 * single constant so the auth flow and the reset/audit logic can never
 * drift apart.
 *
 * NOTE: `firestore.rules` cannot import TypeScript, so this email is also
 * hardcoded there (and in security_spec.md) — keep them in sync.
 */
export const BOOTSTRAP_ADMIN_EMAIL = 'ng5669623@gmail.com';
