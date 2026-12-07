# Chowk backend

The app uses Next.js Route Handlers, PostgreSQL, and Drizzle ORM. Supabase Auth
is used when its project URL and publishable/anon key are configured; otherwise
the app uses its built-in email/password authentication and database sessions.
Menu and restaurant data, users, and orders are stored in PostgreSQL. Order
prices are recalculated on the server from the current menu.

## Local development

1. Install dependencies with `npm install`.
2. Run `npm run dev:local` to start an in-memory PostgreSQL database, apply the
   Drizzle schema, seed sample restaurants and a demo account, then start Next.js.
   Local mode does not contact Supabase Auth.
3. Open `http://localhost:3000`. The seeded local demo login is
   `demo@chowk.in` / `chowk123`.

The local database is temporary and is reset when the dev process stops.

## Supabase deployment

1. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to the session
   pooler URI from Supabase Dashboard → Connect. Set `NEXT_PUBLIC_SUPABASE_URL`
   and either `NEXT_PUBLIC_SUPABASE_ANON_KEY` or
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` to enable Supabase Auth. Never
   expose a service-role key with a `NEXT_PUBLIC_` variable.
   Set Supabase Auth → URL Configuration's Site URL to the production site and
   allow the production URL and `http://localhost:3000/**` for local redirects.
   For production signups, configure custom SMTP under Supabase Auth → Emails
   → SMTP Settings while email confirmation is enabled. Supabase's default
   mailer only sends to project team addresses and has strict rate limits.
2. Apply the schema with `npm run db:push`.
3. Seed sample restaurants and menu data with `npm run db:seed`. A demo account
   and sample order are created only by `npm run dev:local`; production seeding
   does not create a shared demo login.
4. Start with `npm run dev`, or build and run with `npm run build` and
   `npm start`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check database connectivity |
| `GET` | `/api/restaurants` | List restaurants |
| `GET` | `/api/restaurants/:slug` | Get a restaurant and its menu |
| `POST` | `/api/auth/signup` | Create an account |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/resend-confirmation` | Resend an email confirmation link |
| `POST` | `/api/auth/logout` | Sign out |
| `GET` | `/api/auth/me` | Get the current user |
| `GET` | `/api/orders` | List the signed-in user's orders |
| `POST` | `/api/orders` | Place an order (signed-in users only) |
| `PATCH` | `/api/orders/:id` | Cancel an unreceived order or confirm receipt |
| `POST` | `/api/orders/:id/review` | Submit a review for a delivered order |

Order creation accepts `items` (`id` and `qty`), `address`, and one of `UPI`,
`CARD`, or `COD`. Each item quantity must be from 1 to 20, and the delivery
address must be from 10 to 500 characters. Payment selection is currently
demonstrational; the app does not charge cards or process UPI payments.

Orders can be cancelled or marked received while their status is `PLACED`.
Confirming receipt changes the status to `DELIVERED`; delivered orders can be
reviewed once with a 1–5 star rating and an optional comment of up to 1,000
characters. Apply the updated database schema with `npm run db:push` when
deploying.
