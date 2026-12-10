import { redirect } from "next/navigation";

// the shared admin password page is gone — access is role-based now:
// log in with your normal account; staff accounts reach /admin directly.
export default function AdminLoginPage() {
  redirect("/login?next=%2Fadmin");
}
