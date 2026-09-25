# GLAM ROOM

Private salon management app for GLAM ROOM (Beauty & Hair) — login, dashboard,
agenda, client book, and appointment management, backed by Supabase.

## Stack

- React 19 + Vite
- Supabase (Auth + Postgres, with Row Level Security)
- Plain CSS per page (no UI framework)

## Getting started

```bash
npm install
npm run dev
```

The app expects two environment variables in a `.env.local` file (not
included in this archive — create it yourself):

```
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Use the **publishable** (anon) key only — never the `service_role` key in
client-side code.

## Database

The app expects three Supabase tables, each with Row Level Security enabled
and scoped to the authenticated user via `owner_id = auth.uid()`:

- `profiles` — one row per salon owner (`name`, `phone`, `salon_name`)
- `clients` — `owner_id`, `name`, `phone`, `notes`
- `appointments` — `owner_id`, `client_id`, `appointment_date`, `start_time`,
  `end_time`, `category` (`bride` / `guest`), `service_name`, `deposit`,
  `status` (`confirmed` / `pending` / `completed` / `cancelled`), `notes`

Cancelling an appointment sets `status = 'cancelled'`; it never deletes the
row.

## Build

```bash
npm run build
```

Outputs a production build to `dist/`.
