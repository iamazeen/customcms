import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getCurrentUser, getProfileByUserId } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

export const metadata: Metadata = {
  title: "News CMS",
  description: "Custom CMS for Dhivehi and English news publishing"
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  const profile = user ? await getProfileByUserId(user.id) : null;

  return (
    <html lang="en">
      <body>
        <main className="container">
          <div className="topbar">
            <div>
              <h1 style={{ margin: 0 }}>News CMS</h1>
              <p className="meta" style={{ margin: "0.25rem 0 0" }}>
                Dhivehi-ready content management with Supabase
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Link className="button secondary" href="/">
                Dashboard
              </Link>
              {user ? <LogoutButton /> : <Link className="button secondary" href="/login">Login</Link>}
            </div>
          </div>
          {user ? (
            <p className="meta" style={{ marginTop: 0 }}>
              Signed in as {profile?.full_name || user.email || "User"}
            </p>
          ) : null}
          {children}
        </main>
      </body>
    </html>
  );
}
