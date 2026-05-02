"use client";

import { useState, useRef, useEffect } from "react";

type Props = {
  onSubmit: (guess: string) => Promise<void>;
  disabled?: boolean;
  isLoading?: boolean;
};

export default function GuessInput({ onSubmit, disabled, isLoading }: Props) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled || isLoading) return;
    await onSubmit(trimmed);
    setValue("");
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="输入一个中文词…"
        disabled={disabled || isLoading}
        maxLength={10}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        className="flex-1 px-4 py-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-lg outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || isLoading || !value.trim()}
        className="px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "…" : "猜"}
      </button>
    </form>
  );
}
