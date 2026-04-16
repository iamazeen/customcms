import { logoutAction } from "@/app/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button className="button secondary" type="submit">
        Logout
      </button>
    </form>
  );
}
