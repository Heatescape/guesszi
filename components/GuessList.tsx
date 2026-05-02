"use client";

import { Guess } from "@/lib/types";

type Props = { guesses: Guess[]; latestId?: string | null };

function similarityColor(pct: number): string {
  if (pct === 0) return "bg-stone-200 dark:bg-stone-800 text-stone-500";
  if (pct < 30) return "bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400";
  if (pct < 50) return "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300";
  if (pct < 70) return "bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200";
  if (pct < 85) return "bg-orange-200 dark:bg-orange-800 text-orange-900 dark:text-orange-100";
  return "bg-red-300 dark:bg-red-700 text-red-950 dark:text-red-50 font-semibold";
}

function progressBar(pct: number): string {
  return `${Math.min(100, Math.max(0, pct))}%`;
}

export default function GuessList({ guesses, latestId }: Props) {
  if (guesses.length === 0) {
    return (
      <div className="text-center text-sm text-stone-500 dark:text-stone-500 py-8">
        还没有猜过。开始吧 🎯
      </div>
    );
  }

  // Sort by similarity descending; keep insertion order as tiebreaker
  const sorted = [...guesses].sort((a, b) => b.similarity - a.similarity);

  return (
    <ul className="flex flex-col gap-2">
      {sorted.map((g) => (
        <li
          key={g.id}
          className={`relative overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800 ${
            g.id === latestId ? "animate-slide-in ring-2 ring-amber-500" : ""
          }`}
        >
          <div
            className="absolute inset-y-0 left-0 bg-amber-100 dark:bg-amber-900/40 transition-all"
            style={{ width: progressBar(g.similarity) }}
            aria-hidden
          />
          <div className={`relative flex items-center justify-between px-4 py-3 ${similarityColor(g.similarity)}`}>
            <span className="text-base font-medium tracking-wide">{g.word}</span>
            <span className="text-sm tabular-nums font-mono">
              {g.similarity === 0 ? "0.00%" : `${g.similarity.toFixed(2)}%`}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
