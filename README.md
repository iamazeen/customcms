# Dhivehi News CMS

A custom CMS built with Next.js + Supabase for managing news content in Dhivehi (RTL) and English.

## Features

- Supabase-backed article CRUD
- Dhivehi-first editing mode with RTL support
- Draft / Published status
- Clean dashboard for quick newsroom workflows

## 1) Configure environment

Copy `.env.example` to `.env.local` and fill your Supabase project values:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# or
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

## 2) Create database table

In Supabase SQL Editor, run the SQL in `supabase/schema.sql`.

## 3) Run app

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Notes

- For production, replace permissive RLS policies with authenticated role-based policies.
- You can connect this CMS to your public news website by reading from the same `articles` table.
