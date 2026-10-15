import { redirect } from "next/navigation";
import { signupAction } from "../actions";
import { AuthForm } from "@/components/AuthForm";
import { getStudent } from "@/lib/auth";
import { getReferralDays } from "@/lib/settings";

// session check on every request
export const instant = false;

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  if (await getStudent()) redirect("/dashboard");
  const { ref } = await searchParams;
  const referralDays = await getReferralDays();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {ref && (
        <p className="mx-auto mb-4 max-w-sm rounded-xl bg-primary/10 px-4 py-2.5 text-center text-sm font-bold text-primary">
          🎁 اتدعيت بصديقك — أول ما تشترك هياخد {referralDays.toLocaleString("ar-EG")} يوم هدية!
        </p>
      )}
      <AuthForm mode="signup" action={signupAction} ref_={ref} />
    </div>
  );
}

