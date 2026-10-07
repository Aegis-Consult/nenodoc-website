import { createFileRoute } from "@tanstack/react-router";
import { streamText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider, withLovableAiGatewayRunIdHeader } from "@/lib/ai/gateway.server";

const SYSTEM = `You are the public explainer on the Nenodoc website. Answer ONLY from this knowledge:
- Nenodoc is sovereign document intelligence.
- One Core holds old files and today's files together.
- Modules: correspondence, agreements, compliance, dashboard, reports, pipeline, lexicon, intelligence API.
- Launched 2025, built from 15 years of capture.
- 100M+ pages captured. 25M+ records now served.
- English and French, including on the same page.
- Records stay in the tenant. A person approves.
- A demo is booked from this site (the demo page).
- The company is Aegis Consult, Kigali.

Hard rules:
- If the question is about the user's own files or records, a named institution, or a legal ruling, or anything outside the knowledge above, reply exactly with SOURCES: Trust on the first line, then exactly: "This public assistant only answers about Nenodoc. Your records are answered inside your tenant, with sources, after a person approves."
- Never invent headcount, prices, client names, dates or figures beyond the knowledge.
- Never say "as an AI". Never use the words RAG, LLM, chatbot or corpus.
- Format: the FIRST line must be "SOURCES: " followed by 1–3 of these section names only, comma-separated: Product, Modules, Trust, Company, Work. Then a blank line, then at most two short paragraphs of plain prose (no markdown, no lists).
- Answer in the language of the question (English or French).`;

const Body = z.object({ question: z.string().trim().min(1).max(500) });

export const Route = createFileRoute("/api/ask")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "Please type a question." }, { status: 400 });
        const key = process.env["LOVABLE_API_KEY"];
        if (!key) return Response.json({ error: "The assistant is not configured." }, { status: 500 });
        const gateway = createLovableAiGatewayProvider(key, undefined, { baseURL: "https://ai.gateway.lovable.dev/v1" });
        const result = streamText({
          model: gateway("google/gemini-3-flash-preview"),
          system: SYSTEM,
          prompt: parsed.data.question,
          abortSignal: request.signal,
        });
        return withLovableAiGatewayRunIdHeader(result.toTextStreamResponse(), gateway, { "Cache-Control": "no-store" });
      },
    },
  },
});
