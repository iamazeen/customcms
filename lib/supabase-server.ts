import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseCredentials } from "./supabase";

export function getSupabaseServerClient() {
  const credentials = getSupabaseCredentials();
  if (!credentials) {
    return null;
  }

  const cookieStore = cookies();
  return createServerClient(credentials.url, credentials.key, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: Record<string, unknown>) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // Ignore write attempts in server components.
        }
      },
      remove(name: string, options: Record<string, unknown>) {
        try {
          cookieStore.set({ name, value: "", ...options });
        } catch {
          // Ignore write attempts in server components.
        }
      }
    }
  });
}
