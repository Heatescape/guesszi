import OpenAI from "openai";

let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not set in environment.");
    }
    client = new OpenAI({ apiKey });
  }
  return client;
}

// In-memory cache of word -> embedding. Keyed by lowercase word.
// Persists for the lifetime of the Node process. Saves significant
// API cost since target embedding stays constant for the day.
const embeddingCache = new Map<string, number[]>();

export async function getEmbedding(word: string): Promise<number[]> {
  const key = word.trim().toLowerCase();
  const cached = embeddingCache.get(key);
  if (cached) return cached;

  const openai = getClient();
  const res = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: word,
  });
  const vec = res.data[0].embedding;
  embeddingCache.set(key, vec);
  return vec;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(`Embedding length mismatch: ${a.length} vs ${b.length}`);
  }
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  if (denom === 0) return 0;
  return dot / denom;
}

// Convert raw cosine similarity (typically 0.3-1.0 for related Chinese words)
// to a player-friendly 0-100% scale. Linear remap from [0.30, 1.00] to [0, 100].
// Below 0.30 clamps to 0 (treated as "outside word space").
export function similarityToPercent(cos: number): number {
  const FLOOR = 0.30;
  if (cos <= FLOOR) return 0;
  const pct = ((cos - FLOOR) / (1 - FLOOR)) * 100;
  return Math.min(100, Math.max(0, pct));
}
