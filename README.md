# School-App

## Production deployment

This is a monorepo with four Next.js portals and one NestJS API. Deploy each
portal as its own Vercel project; deploy the API once on Railway. The API uses
the Supabase PostgreSQL database shared by all four portals.

### Deploy the API on Railway

1. Create a Railway project and add a service from this GitHub repository.
   Keep the service root at the repository root so it uses `railway.json`.
2. Add these variables to the Railway service:
   - `DATABASE_URL`: the Supabase PostgreSQL connection string. Use a connection
     method supported from Railway; use Supabase's direct connection for schema
     migrations when available.
   - `JWT_SECRET` and `JWT_REFRESH_SECRET`: two different, newly generated
     random secrets. Do not use the example values or commit real secrets.
   - `CORS_ORIGINS`: the comma-separated, exact HTTPS origins of the four
     deployed portals, with no trailing slashes.
3. Generate a Railway public domain for the API. Its base URL will be similar
   to `https://<your-api>.up.railway.app`; the API routes are under `/api`.
4. On a new, empty Supabase database, apply the Prisma schema once with
   `npm run prisma:push --workspace=@school/api`, using the Supabase connection
   string in a secure environment. Do not run schema changes against a database
   containing data without reviewing the migration first.

The Railway build generates the Prisma client and builds the API. Railway
provides the `PORT` variable at runtime.

### Deploy each portal on Vercel

Create four Vercel projects from the same GitHub repository:

| Project | Root directory | Build command |
| --- | --- | --- |
| Admin | `apps/admin-web` | `cd ../.. && npx turbo run build --filter=@school/admin-web...` |
| Teacher | `apps/teacher-web` | `cd ../.. && npx turbo run build --filter=@school/teacher-web...` |
| Student | `apps/student-web` | `cd ../.. && npx turbo run build --filter=@school/student-web...` |
| Parent | `apps/parent-web` | `cd ../.. && npx turbo run build --filter=@school/parent-web...` |

For each project, select Next.js and enable including files outside the root
directory so the app can use the shared workspace packages. Set the project's
Build Command to the matching command above so Turborepo builds the app and its
workspace dependencies. Set
`NEXT_PUBLIC_API_URL` to the Railway API URL ending in `/api`, for example
`https://<your-api>.up.railway.app/api`. Add the variable for Production and
redeploy each portal after setting it.

After Vercel assigns the portal domains, put those exact origins in Railway's
`CORS_ORIGINS` variable and redeploy the API. If you use custom domains, use
those instead. Configure Google OAuth credentials and callback URLs separately
if Google sign-in is enabled.
