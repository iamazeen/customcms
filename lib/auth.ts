import { getSupabaseServerClient } from "./supabase-server";
import type { Profile } from "./types";

export async function getCurrentUser() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return null;
  }
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
}

export async function getProfileByUserId(userId: string): Promise<Profile | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return null;
  }
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function requireAuthorProfile() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("You must be logged in.");
  }

  const profile = await getProfileByUserId(user.id);
  const fullName = profile?.full_name?.trim() || "";
  if (!fullName) {
    throw new Error("Please complete your profile name first.");
  }
  return { user, fullName };
}
