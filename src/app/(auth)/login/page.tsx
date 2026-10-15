import { redirect } from "next/navigation";
import { loginAction } from "../actions";
import { AuthForm } from "@/components/AuthForm";
import { getStudent } from "@/lib/auth";

// session check on every request
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (await getStudent()) redirect("/dashboard");
  const { next } = await searchParams;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <AuthForm mode="login" action={loginAction} next={next} />
    </div>
  );
}
