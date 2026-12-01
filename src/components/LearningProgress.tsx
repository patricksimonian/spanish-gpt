import Link from "next/link";
import { useEffect, useState } from "react";
import { getProgressSummary, readLearningProgress, type LearningProgress } from "~/utils/progress";

const emptyProgress: LearningProgress = { days: [], streak: 0 };

export default function LearningProgress() {
  const [progress, setProgress] = useState(emptyProgress);

  useEffect(() => {
    setProgress(readLearningProgress());
  }, []);

  const summary = getProgressSummary(progress.days);

  return (
    <section aria-labelledby="progress-title" className="w-full max-w-5xl rounded-3xl border border-white/15 bg-white/[0.07] p-5 text-white shadow-2xl shadow-black/10 sm:p-7">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-200">Your learning, at a glance</p>
          <h2 id="progress-title" className="mt-2 text-2xl font-bold sm:text-3xl">Small steps add up.</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-300">Your practice history stays on this device. Keep going to build your streak.</p>
        </div>
        <Link href="#packs-title" className="inline-flex w-fit items-center justify-center rounded-xl bg-teal-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-100 focus:ring-offset-2 focus:ring-offset-slate-900">
          {summary.todayReviewed > 0 ? "Choose another pack" : "Start a study session"}
          <span className="ml-2" aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <ProgressStat label="Day streak" value={`${progress.streak}`} detail={progress.streak === 1 ? "day" : "days"} />
        <ProgressStat label="Today" value={`${summary.todayReviewed}`} detail="cards reviewed" />
        <ProgressStat label="All-time" value={`${summary.reviewed}`} detail="cards reviewed" />
        <ProgressStat label="Accuracy" value={`${summary.accuracy}%`} detail="correct answers" />
      </div>
    </section>
  );
}

function ProgressStat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{detail}</p>
    </div>
  );
}
