"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import GuessInput from "@/components/GuessInput";
import GuessList from "@/components/GuessList";
import { Guess, GameState } from "@/lib/types";
import { getTargetForDate } from "@/lib/dictionary";
import { getEmbedding, cosineSimilarity, similarityToPercent, warmupModel } from "@/lib/embeddings";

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

type ModelStatus = "idle" | "loading" | "ready" | "error";

export default function Home() {
  const [state, setState] = useState<GameState>({ date: todayKey(), guesses: [], solved: false, solvedAt: null });
  const [latestId, setLatestId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<ModelStatus>("idle");
  const targetEmbeddingRef = useRef<number[] | null>(null);

  // On mount: load saved state + warm up the model + precompute target embedding
  useEffect(() => {
    setState(loadState(todayKey()));
    setModelStatus("loading");

    (async () => {
      try {
        await warmupModel();
        const targetWord = getTargetForDate();
        targetEmbeddingRef.current = await getEmbedding(targetWord);
        setModelStatus("ready");
      } catch (e) {
        console.error("Model load failed:", e);
        setModelStatus("error");
        setError("模型加载失败,刷新重试。");
      }
    })();
  }, []);

  const submitGuess = useCallback(async (word: string) => {
    setError(null);

    if (state.guesses.some((g) => g.word === word)) {
      setError(`已经猜过 "${word}" 了`);
      return;
    }
    if (modelStatus !== "ready" || !targetEmbeddingRef.current) {
      setError("模型还没就绪,稍等几秒。");
      return;
    }

    setIsLoading(true);
    try {
      const targetWord = getTargetForDate();

      let similarity: number;
      let solved = false;

      if (word === targetWord) {
        similarity = 100;
        solved = true;
      } else {
        const guessEmbedding = await getEmbedding(word);
        const cos = cosineSimilarity(targetEmbeddingRef.current, guessEmbedding);
        similarity = Math.round(similarityToPercent(cos) * 100) / 100;
      }

      const newGuess: Guess = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        word,
        similarity,
        ts: Date.now(),
      };

      setState((prev) => {
        const next: GameState = {
          ...prev,
          guesses: [...prev.guesses, newGuess],
          solved: prev.solved || solved,
          solvedAt: prev.solved ? prev.solvedAt : solved ? Date.now() : prev.solvedAt,
        };
        saveState(next);
        return next;
      });
      setLatestId(newGuess.id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "出错了");
    } finally {
      setIsLoading(false);
    }
  }, [state.guesses, modelStatus]);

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

        {modelStatus === "loading" && (
          <div className="rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-900 dark:text-blue-100 px-4 py-3 text-sm">
            🧠 正在加载语义模型(约 100 MB,首次访问需要 30-60 秒,之后浏览器缓存即时可用)...
          </div>
        )}

        {modelStatus === "error" && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950 text-red-900 dark:text-red-100 px-4 py-3 text-sm">
            模型加载失败。检查网络连接然后刷新。
          </div>
        )}

        {state.solved && (
          <div className="rounded-xl bg-green-100 dark:bg-green-950 text-green-900 dark:text-green-100 px-4 py-3 text-center font-semibold animate-pulse-once">
            🎉 猜对了!共用 {state.guesses.length} 次。
          </div>
        )}

        <GuessInput
          onSubmit={submitGuess}
          disabled={state.solved || modelStatus !== "ready"}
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
          由 BAAI bge-small-zh-v1.5 在你的浏览器里运行 · 0 后端 · 100% 本地
        </footer>
      </div>
    </main>
  );
}
