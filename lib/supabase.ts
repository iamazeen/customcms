import { createBrowserClient } from "@supabase/ssr";

function readSupabaseKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? null;
}

export function hasSupabaseEnv() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && readSupabaseKey());
}

export function getSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? null;
  const key = readSupabaseKey();
  if (!url || !key) {
    return null;
  }
  return createBrowserClient(url, key);
}

export function getSupabaseCredentials() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? null;
  const key = readSupabaseKey();
  if (!url || !key) {
    return null;
  }
  return { url, key };
}
