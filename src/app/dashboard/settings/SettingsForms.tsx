"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { compressImage } from "@/lib/compress";
import {
  updateAvatarAction,
  updateProfileAction,
  changePasswordAction,
} from "./actions";

const inputClass =
  "w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary";

function Feedback({ msg }: { msg: string | null }) {
  if (!msg) return null;
  const success = msg === "success";
  return (
    <p
      className={`rounded-xl px-4 py-2.5 text-sm ${
        success
          ? "bg-green-500/10 text-green-600 dark:text-green-400"
          : "bg-red-500/10 text-red-500"
      }`}
    >
      {success ? "✓ اتغيرت كلمة السر" : msg}
    </p>
  );
}

export function AvatarForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setLoading(true);
    try {
      const file = formData.get("image");
      if (file instanceof File && file.size > 0) {
        formData.set("image", await compressImage(file));
      }
      const result = await updateAvatarAction(null, formData);
      if (typeof result === "string") setError(result);
      else window.location.reload(); // refresh the avatar everywhere
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-4">
      <h2 className="text-lg font-black"> صورة البروفايل</h2>
      <label className="flex flex-col gap-1.5 text-sm">
        اختار صورة (أي حجم — بنصغرها أوتوماتيك)
        <input
          type="file"
          name="image"
          required
          accept="image/png,image/jpeg,image/webp"
          className={inputClass}
        />
      </label>
      <Feedback msg={error} />
      <button
        type="submit"
        disabled={loading}
        className="self-start rounded-xl bg-primary px-4 py-2.5 font-bold text-primary-foreground disabled:opacity-50"
      >
        {loading ? "جاري الحفظ..." : "حفظ الصورة"}
      </button>
    </form>
  );
}

export function ProfileForm({ currentName }: { currentName: string }) {
  const [error, formAction] = useActionState(updateProfileAction, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <h2 className="text-lg font-black">الاسم</h2>
      <label className="flex flex-col gap-1.5 text-sm">
        الاسم
        <input name="name" required minLength={2} defaultValue={currentName} className={inputClass} />
      </label>
      <Feedback msg={error} />
      <SubmitButton className="self-start">حفظ الاسم</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [result, formAction] = useActionState(changePasswordAction, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <h2 className="text-lg font-black">تغيير كلمة السر</h2>
      <label className="flex flex-col gap-1.5 text-sm">
        كلمة السر الحالية
        <input name="currentPassword" type="password" required className={inputClass} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        كلمة السر الجديدة (6 حروف على الأقل)
        <input name="newPassword" type="password" required minLength={6} className={inputClass} />
      </label>
      <Feedback msg={result} />
      <SubmitButton className="self-start">تغيير كلمة السر</SubmitButton>
    </form>
  );
}
