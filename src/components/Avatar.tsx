const sizes = { 32: "h-8 w-8 text-sm", 64: "h-16 w-16 text-xl" } as const;

/**
 * Student avatar: shows the uploaded picture via the guarded API route,
 * or falls back to the first letter of the name.
 */
export function Avatar({
  studentId,
  avatarPath,
  name,
  size = 32,
}: {
  studentId: string;
  avatarPath: string | null;
  name: string;
  size?: 32 | 64;
}) {
  if (avatarPath) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/api/avatars/${studentId}`}
        alt={name}
        className={`${sizes[size]} shrink-0 rounded-full border border-border object-cover`}
      />
    );
  }
  return (
    <span
      className={`${sizes[size]} grid shrink-0 place-items-center rounded-full bg-primary/15 font-black text-primary`}
    >
      {name.charAt(0)}
    </span>
  );
}
