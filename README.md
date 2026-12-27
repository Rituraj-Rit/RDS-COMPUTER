# RDS COMPUTER

Premium React/Vite storefront and Express API using Clerk exclusively for administrator authentication and Supabase PostgreSQL for product, category, and admin records. Product images use the existing Cloudinary integration. The storefront keeps its custom Tailwind-based design and 3D product experience.

## Requirements

- Node.js 22+ and npm
- A Clerk application
- A Supabase project with the native Clerk third-party authentication integration enabled
- Cloudinary credentials for admin image uploads

## Clerk and Supabase setup

1. Create a Clerk application and enable email/password sign-in, email verification, and password recovery in the Clerk Dashboard. Disable public self-service sign-up; provision administrator accounts privately through Clerk's dashboard or an administrator-only invitation process. Copy the Publishable Key and Secret Key.
2. In Clerk Dashboard, open **Configure → Integrations → Supabase** (or the Supabase setup page) and activate the native Supabase integration. Copy the Clerk domain shown there.
3. In Supabase, open **Authentication → Sign In / Providers → Third-Party Auth → Add provider → Clerk** and enter that Clerk domain. Use the native third-party integration, not the deprecated Clerk JWT template. Clerk session tokens must include the `role: authenticated` claim.
4. Copy `frontend/.env.example` to `frontend/.env`. Set:
   - `VITE_CLERK_PUBLISHABLE_KEY` to the Clerk Publishable Key.
   - `VITE_SUPABASE_URL` to the Supabase Project URL.
   - `VITE_SUPABASE_PUBLISHABLE_KEY` to the Supabase publishable key. This key is safe for browser use only with the RLS policies below; never use the service-role key in the frontend.
5. Copy `backend/.env.example` to `backend/.env`. Set the Clerk Secret Key and Publishable Key, Supabase Project URL, Supabase publishable key, server-only Supabase service-role key, exact `FRONTEND_URL`, and Cloudinary values. Do not copy secret keys to `frontend/.env`.
6. In the Supabase SQL Editor, run the migrations in order:
   - [`backend/supabase/migrations/20260311000000_initial_schema.sql`](./backend/supabase/migrations/20260311000000_initial_schema.sql) to create the app tables, indexes, constraints, and database functions.
   - [`backend/supabase/migrations/20261226000100_clerk_auth_rls.sql`](./backend/supabase/migrations/20261226000100_clerk_auth_rls.sql) to add Clerk identity binding and RLS.
   - [`backend/supabase/migrations/20261227000100_single_admin_settings.sql`](./backend/supabase/migrations/20261227000100_single_admin_settings.sql) to enforce single-admin authorization through `admin_settings`.
   - [`backend/supabase/migrations/20261227000200_admin_email_assignment.sql`](./backend/supabase/migrations/20261227000200_admin_email_assignment.sql) to switch the manual assignment to a Clerk primary email and make catalog writes backend-only.
   - [`backend/supabase/migrations/20261227000300_fixed_admin_email.sql`](./backend/supabase/migrations/20261227000300_fixed_admin_email.sql) to prevent assigning the Admin setting to any email other than `rdscomputer44@gmail.com`.

   The migrations use idempotent creation where applicable and do not drop tables or delete existing records. The email migration leaves `admin_email` unset so the owner must configure it manually. The fixed-email constraint is added `NOT VALID` to preserve an existing different value without authorizing it; update the row manually to the fixed email before Admin access is expected. Existing `clerk_user_id` values and legacy `admins` rows are preserved but no longer authorize Admin access. If the API reports a schema-cache error after applying them, run `NOTIFY pgrst, 'reload schema';` in SQL Editor.

## Provision the first administrator

Only `rdscomputer44@gmail.com` is permitted to be the Admin. The backend verifies the Clerk session token, fetches the Clerk user from Clerk's server-side API, obtains that user's verified primary email, and requires both that normalized email and the Supabase `admin_email` to equal the fixed address. It never trusts an email supplied by the frontend and does not use Clerk metadata or automatic promotion.

In Supabase Table Editor, set `admin_settings.admin_email` to `rdscomputer44@gmail.com`. Insert the single row if needed; `id` defaults to `1`, and the legacy `clerk_user_id` can be left empty. No account is automatically created or promoted.

```sql
insert into public.admin_settings (admin_email)
values ('rdscomputer44@gmail.com');
```

The table's fixed primary-key check and singleton unique index enforce at most one row. The allowlist constraint prevents new settings from using another email; the backend also independently rejects any other email. RLS is enabled and browser roles have no table privileges or policies. The service role is server-only, and no backend endpoint exposes Admin-setting writes. Existing `clerk_user_id` values and `public.admins` records are retained but ignored for authorization.

## Authentication and account management

- Admin sign-in: `http://localhost:5173/admin/login`
- Admin profile and password recovery/security: `http://localhost:5173/admin/profile`
- Customers browse the storefront without signing in or registering.

Clerk provides the admin sign-in, email verification, forgot-password, session, and profile screens. The Express backend verifies Clerk session tokens and authorizes only the fixed verified primary email when it matches `public.admin_settings.admin_email`. Supabase catalog reads are public; catalog mutations go through Admin-protected Express routes, and browser roles have no direct catalog write privileges. The service-role key remains backend-only and is used for Admin assignment reads, protected catalog mutations, dashboard aggregation, startup checks, and the optional trusted category-seeding script.

### Clerk Dashboard restrictions

- Disable open/public self-service sign-up.
- Configure the Clerk sign-up allowlist with the exact address `rdscomputer44@gmail.com` (not the whole `gmail.com` domain).
- Require email verification and keep only the intended verified email on the authorized Clerk account.
- Remove or disable any other existing Clerk accounts if they should not be able to create Clerk sessions. The backend denies them regardless.

## Run locally

Backend terminal:

```powershell
cd "D:\RDS COMPUTER\backend"
npm install
npm run dev
```

Frontend terminal:

```powershell
cd "D:\RDS COMPUTER\frontend"
npm install
npm run dev
```

The backend health check is `http://localhost:5000/api/health`. To seed standard catalog categories, run `npm run seed:categories` from `backend/`.

The backend verifies Supabase connectivity before listening and retries transient network failures a limited number of times. A `PGRST205` startup error is not treated as a network failure: apply the SQL migrations above, or reload the PostgREST schema cache if the table already exists.

## Security notes

- `.env` files are ignored by Git. Keep `CLERK_SECRET_KEY` and `SUPABASE_SERVICE_ROLE_KEY` only in `backend/.env` and production backend secrets.
- The frontend only uses Clerk's publishable key and Supabase's publishable key; RLS is required and enabled by the database migrations.
- Backend mutations require both a verified Clerk session and admin allowlist membership. Never trust a client-supplied user ID.
- Use HTTPS, exact production frontend origins, and production Clerk/Supabase credentials when deploying.
- Product and category tables contain shared public catalog data, not per-customer private records. If private customer-owned data is added later, give it an owner ID derived from `auth.jwt()->>'sub'` and enforce matching RLS policies before exposing it.
- The existing UI uses Tailwind and project-specific components; no Shadcn UI package was present. Clerk's official admin auth/profile components are used without replacing the existing storefront design.
