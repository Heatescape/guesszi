"use client";

import { useEffect, useState, useCallback } from "react";
import GuessInput from "@/components/GuessInput";
import GuessList from "@/components/GuessList";
import { Guess, GameState } from "@/lib/types";

const STORAGE_PREFIX = "guesszi:";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadState(date: string): GameState {
  if (typeof window === "undefined") {
    return { date, guesses: [], solved: false, solvedAt: null };
  }
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + date);
    if (!raw) return { date, guesses: [], solved: false, solvedAt: null };
    const parsed = JSON.parse(raw) as GameState;
    return parsed.date === date ? parsed : { date, guesses: [], solved: false, solvedAt: null };
  } catch {
    return { date, guesses: [], solved: false, solvedAt: null };
  }
}

function saveState(state: GameState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_PREFIX + state.date, JSON.stringify(state));
}

export default function Home() {
  const [state, setState] = useState<GameState>({ date: todayKey(), guesses: [], solved: false, solvedAt: null });
  const [latestId, setLatestId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load on mount
  useEffect(() => {
    setState(loadState(todayKey()));
  }, []);

  const submitGuess = useCallback(async (word: string) => {
    setError(null);

    // Reject duplicate guess
    if (state.guesses.some((g) => g.word === word)) {
      setError(`已经猜过 "${word}" 了`);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guess: word }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "请求失败");
        return;
      }

      const newGuess: Guess = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        word: data.guess,
        similarity: data.similarity,
        ts: Date.now(),
      };

      setState((prev) => {
        const next: GameState = {
          ...prev,
          guesses: [...prev.guesses, newGuess],
          solved: prev.solved || data.solved === true,
          solvedAt: prev.solved ? prev.solvedAt : data.solved ? Date.now() : prev.solvedAt,
        };
        saveState(next);
        return next;
      });
      setLatestId(newGuess.id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "网络出错");
    } finally {
      setIsLoading(false);
    }
  }, [state.guesses]);

  function reset() {
    if (!confirm("确认要清空今天所有猜测?")) return;
    const fresh: GameState = { date: todayKey(), guesses: [], solved: false, solvedAt: null };
    saveState(fresh);
    setState(fresh);
    setLatestId(null);
    setError(null);
  }

  const bestPct = state.guesses.length > 0 ? Math.max(...state.guesses.map(g => g.similarity)) : 0;

  return (
    <main className="min-h-screen flex items-start justify-center px-4 py-6 sm:py-12">
      <div className="w-full max-w-md flex flex-col gap-5">
        <header className="flex items-baseline justify-between">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            GuessZi <span className="text-base font-normal text-stone-500">中文猜词</span>
          </h1>
          <button
            onClick={reset}
            className="text-xs text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
          >
            重置
          </button>
        </header>

        <div className="text-sm text-stone-600 dark:text-stone-400">
          猜一个 1-3 字的中文词。每次猜测后会显示与谜底的<strong className="text-stone-800 dark:text-stone-200">语义相似度</strong>(0-100%)。无限次猜测,猜到 100% 就赢了。
        </div>

        {state.solved && (
          <div className="rounded-xl bg-green-100 dark:bg-green-950 text-green-900 dark:text-green-100 px-4 py-3 text-center font-semibold animate-pulse-once">
            🎉 猜对了!共用 {state.guesses.length} 次。
          </div>
        )}

        <GuessInput
          onSubmit={submitGuess}
          disabled={state.solved}
          isLoading={isLoading}
        />

        {error && (
          <div className="text-sm text-red-600 dark:text-red-400 text-center">{error}</div>
        )}

        <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-500 px-1">
          <span>已猜 {state.guesses.length} 次</span>
          <span>最高相似度 <strong className="text-stone-700 dark:text-stone-300 tabular-nums">{bestPct.toFixed(2)}%</strong></span>
        </div>

        <GuessList guesses={state.guesses} latestId={latestId} />

        <footer className="pt-6 text-center text-xs text-stone-400 dark:text-stone-600">
          由 OpenAI text-embedding-3-small 提供语义计算
        </footer>
      </div>
    </main>
  );
}
