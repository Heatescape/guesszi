import { NextRequest, NextResponse } from "next/server";
import { getEmbedding, cosineSimilarity, similarityToPercent } from "@/lib/embeddings";
import { getTargetForDate } from "@/lib/dictionary";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const guessRaw = typeof body?.guess === "string" ? body.guess : "";
    const guess = guessRaw.trim();

    if (!guess) {
      return NextResponse.json({ error: "guess is required" }, { status: 400 });
    }
    if (guess.length > 10) {
      return NextResponse.json({ error: "guess too long (max 10 chars)" }, { status: 400 });
    }

    // Server holds the daily target — never expose to client
    const target = getTargetForDate();

    // Exact match short-circuit
    if (guess === target) {
      return NextResponse.json({
        guess,
        similarity: 100,
        solved: true,
      });
    }

    const [tEmb, gEmb] = await Promise.all([
      getEmbedding(target),
      getEmbedding(guess),
    ]);

    const cos = cosineSimilarity(tEmb, gEmb);
    const pct = similarityToPercent(cos);

    return NextResponse.json({
      guess,
      similarity: Math.round(pct * 100) / 100, // 2 decimals
      solved: false,
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "unknown error";
    console.error("/api/guess error:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
