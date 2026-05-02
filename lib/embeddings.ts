// Client-side embedding pipeline using transformers.js + BAAI bge-small-zh-v1.5.
// Model is downloaded on first use (~100MB) and cached in browser IndexedDB.
// Subsequent visits load from cache instantly.

let pipelinePromise: Promise<unknown> | null = null;

type FeatureExtractionPipeline = (
  text: string,
  options?: { pooling?: "mean" | "cls" | "none"; normalize?: boolean }
) => Promise<{ data: Float32Array | number[] }>;

async function loadPipeline(): Promise<FeatureExtractionPipeline> {
  if (typeof window === "undefined") {
    throw new Error("loadPipeline called on server — embeddings only run in browser.");
  }

  if (!pipelinePromise) {
    pipelinePromise = (async () => {
      const transformers = await import("@xenova/transformers");
      // env config: skip remote files on missing, allow IndexedDB cache
      transformers.env.allowLocalModels = false;
      transformers.env.useBrowserCache = true;

      const pipeline = await transformers.pipeline(
        "feature-extraction",
        "Xenova/bge-small-zh-v1.5"
      );
      return pipeline as unknown as FeatureExtractionPipeline;
    })();
  }
  return pipelinePromise as Promise<FeatureExtractionPipeline>;
}

// In-memory embedding cache: word -> normalized embedding vector
const embeddingCache = new Map<string, number[]>();

export async function getEmbedding(word: string): Promise<number[]> {
  const key = word.trim();
  const cached = embeddingCache.get(key);
  if (cached) return cached;

  const pipeline = await loadPipeline();
  const result = await pipeline(key, { pooling: "mean", normalize: true });
  const arr = Array.from(result.data as Float32Array | number[]) as number[];
  embeddingCache.set(key, arr);
  return arr;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(`Embedding length mismatch: ${a.length} vs ${b.length}`);
  }
  // bge models output normalized vectors when normalize:true,
  // so dot product = cosine similarity.
  let dot = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
  }
  return dot;
}

// Map raw cosine similarity to player-facing 0-100% scale.
// bge-small-zh on Chinese pairs typically lands in [0.30, 1.00].
// Linear remap: 0.30 -> 0%, 1.00 -> 100%.
export function similarityToPercent(cos: number): number {
  const FLOOR = 0.30;
  if (cos <= FLOOR) return 0;
  const pct = ((cos - FLOOR) / (1 - FLOOR)) * 100;
  return Math.min(100, Math.max(0, pct));
}

// Pre-warm: load model in background. Returns a promise the caller
// can show progress against, but doesn't block other code paths.
export function warmupModel(): Promise<unknown> {
  return loadPipeline();
}
