import { redirect } from "next/navigation";
import { saveProfileNameAction } from "@/app/actions";
import { getCurrentUser, getProfileByUserId } from "@/lib/auth";

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const profile = await getProfileByUserId(user.id);
  if (profile?.full_name) {
    redirect("/");
  }

  return (
    <form action={saveProfileNameAction} className="card grid" style={{ maxWidth: "520px", margin: "0 auto" }}>
      <h2 style={{ margin: 0 }}>Complete your profile</h2>
      <p className="meta" style={{ margin: 0 }}>
        Add your name once. It will be used automatically as your article author name.
      </p>
      <div>
        <label htmlFor="full_name">Your name</label>
        <input id="full_name" name="full_name" className="input" required />
      </div>
      <button type="submit" className="button">
        Save and continue
      </button>
    </form>
  );
}
