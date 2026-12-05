import { getIronSession, IronSession, SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { connection } from "next/server";

export type StudentSession = {
  studentId?: string;
  name?: string;
  phone?: string;
};

export type AdminSession = {
  role?: "admin";
};

// secure cookies require HTTPS — the browser silently drops them on plain HTTP,
// logging the user out on every navigation. Tie the flag to the site URL so it
// flips on automatically once the site is served over https.
const secureCookies = (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https");

const studentOptions: SessionOptions = {
  cookieName: "bast_student",
  password: process.env.SESSION_SECRET!,
  cookieOptions: {
    httpOnly: true,
    secure: secureCookies,
    sameSite: "lax" as const,
  },
  ttl: 60 * 60 * 24 * 30, // 30 days
};

const adminOptions: SessionOptions = {
  cookieName: "bast_admin",
  password: process.env.SESSION_SECRET!,
  cookieOptions: {
    httpOnly: true,
    secure: secureCookies,
    sameSite: "lax" as const,
  },
  ttl: 60 * 60 * 12, // 12 hours
};

export async function getStudentSession(): Promise<IronSession<StudentSession>> {
  // sessions read cookies + expiry timestamps — impossible at prerender time
  await connection();
  return getIronSession<StudentSession>(await cookies(), studentOptions);
}

export async function getAdminSession(): Promise<IronSession<AdminSession>> {
  await connection();
  return getIronSession<AdminSession>(await cookies(), adminOptions);
}
