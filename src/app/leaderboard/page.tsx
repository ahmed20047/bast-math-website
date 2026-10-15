import Link from "next/link";
import { db } from "@/lib/db";
import { getStudent } from "@/lib/auth";
import { finalizePeriodsIfDue, getMyPrizes, getRanking, monthEnd, weekEnd, type Period } from "@/lib/competition";
import { Countdown } from "./Countdown";

// live scores + lazy prize handout — always render at request time
export const instant = false;

export const metadata = { title: "المتصدّرين 🏆 | بَسْط" };

const MEDALS = ["🥇", "🥈", "🥉"];
const TABS: { key: Period; label: string }[] = [
  { key: "weekly", label: "أسبوعي" },
  { key: "monthly", label: "شهري" },
  { key: "all", label: "كل الوقت" },
];

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const viewer = await getStudent();
  const { tab } = await searchParams;
  const period: Period = tab === "monthly" || tab === "all" ? tab : "weekly";

  // hand out finished periods' prizes before showing anything
  await finalizePeriodsIfDue();

  const ranking = await getRanking(period);
  const myPrizes = viewer ? await getMyPrizes(viewer.id) : [];
  const activePrizes = myPrizes;

  const endIso = (period === "weekly" ? weekEnd() : monthEnd()).toISOString();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="animate-fade-up text-center text-3xl font-black">🏆 المتصدّرين</h1>

      {/* period tabs */}
      <div className="mt-6 flex justify-center gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/leaderboard?tab=${t.key}`}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
              period === t.key
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-card border border-border text-muted hover:text-primary"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* countdown */}
      {period !== "all" && (
        <div className="mt-6">
          <Countdown targetIso={endIso} label={period === "weekly" ? "الأسبوع" : "الشهر"} />
        </div>
      )}

      {/* your personal prizes */}
      {activePrizes.length > 0 && (
        <div className="animate-pop mt-6 rounded-2xl border border-primary/40 bg-primary/5 p-5">
          <h2 className="font-black text-primary">🎁 جوائزك الشخصية</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            {activePrizes.map((prize) => (
              <div key={prize.id} className="flex items-center justify-between rounded-xl bg-card px-4 py-2.5">
                <span dir="ltr" className="font-black tracking-widest text-primary">{prize.code}</span>
                <span className="text-muted">خصم {prize.discountPercent.toLocaleString("ar-EG")}% — ليك أنت بس</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">استخدم الكود في صفحة الاشتراك (حقل كود الخصم)</p>
        </div>
      )}

      {/* podium */}
      {ranking.length >= 3 && (
        <div className="animate-fade-up mt-8 flex items-end justify-center gap-3">
          {[1, 0, 2].map((rank) => {
            const person = ranking[rank];
            return (
              <div key={person.id} className="flex w-1/3 flex-col items-center">
                <span className="text-4xl">{MEDALS[rank]}</span>
                <span className="mt-1 text-center text-sm font-black">{person.name}</span>
                <span
                  className={`mt-2 grid w-full place-items-center rounded-t-xl bg-gradient-to-b from-amber-400 to-amber-500 p-3 text-center font-black text-white ${
                    rank === 0 ? "h-20" : rank === 1 ? "h-14" : "h-10"
                  }`}
                >
                  {person.total.toLocaleString("ar-EG")}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* your rank */}
      {viewer && (
        (() => {
          const viewerRank = ranking.findIndex((r) => r.id === viewer.id) + 1;
          if (viewerRank === 0)
            return (
              <p className="mt-6 rounded-xl bg-muted/10 px-4 py-3 text-center text-sm text-muted">
                لسه ما حليت أي اختبار في الفترة دي — حل أول اختبار وادخل السباق! 💪
              </p>
            );
          return (
            <p className="animate-pop mt-6 rounded-xl bg-primary/10 px-4 py-3 text-center text-sm font-bold text-primary">
              ترتيبك أنت: #{viewerRank.toLocaleString("ar-EG")} —{" "}
              {viewerRank <= 3 ? "مبروك مقدماً! 🎁" : "كمّل حل وكسب نقاط أكتر 💪"}
            </p>
          );
        })()
      )}

      {/* full ranking */}
      <div className="mt-8 flex flex-col gap-2">
        {ranking.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            {period === "all" ? "لسه مفيش متصدّرين — كن الأول! 🚀" : "لسه مفيش نقط في الفترة دي — كن الأول! 🚀"}
          </p>
        )}
        {ranking.map((person, i) => (
          <div
            key={person.id}
            className={`flex items-center gap-3 rounded-2xl border p-4 ${
              person.id === viewer?.id ? "border-primary bg-primary/5" : "border-border bg-card"
            }`}
          >
            <span className="w-8 text-center text-lg font-black">{MEDALS[i] ?? i + 1}</span>
            <span className="min-w-0 flex-1 truncate font-bold">
              {person.name}
              {person.id === viewer?.id && (
                <span className="mr-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">أنت</span>
              )}
            </span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-black text-primary">
              {person.total.toLocaleString("ar-EG")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
