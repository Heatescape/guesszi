export type Guess = {
  id: string;
  word: string;
  similarity: number; // 0..100, 2-decimal precision
  ts: number; // unix ms
};

export type GameState = {
  date: string; // YYYY-MM-DD
  guesses: Guess[];
  solved: boolean;
  solvedAt: number | null;
};
