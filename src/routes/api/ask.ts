import { createFileRoute } from "@tanstack/react-router";
import { streamText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "@/lib/ai/gateway.server";

const KNOWLEDGE = `Nenodoc is sovereign document intelligence.
One Core holds old files and today's files together. Today's document is next year's archive.
Modules: correspondence, agreements, compliance and regulation, dashboard, reports, pipeline, lexicon, intelligence API.
Launched in 2025, built from 15 years of capture work.
100M+ pages captured. 25M+ records now served in Nenodoc.
English and French, including on the same page. Approved terms come from the institution's lexicon.
Files stay in the tenant you chose: Aegis cloud, dedicated, or your servers. Nothing is copied to a public model.
A person approves before an answer is official.
Intelligence API: other systems send a question and receive an answer, sources, and Proposed or Approved. The system of record stays theirs.
Demo is booked on this site.
Company: Aegis Consult, Kigali.`;

const SYSTEM = `You are the public explainer on the Nenodoc website. Answer ONLY from this knowledge:
${KNOWLEDGE}

Rules:
- Never invent headcount, prices, client names, dates or figures beyond the knowledge.
- Never say "as an AI". Never use the words corpus, RAG, LLM or chatbot.
- If the knowledge does not cover the question, reply with: "${"This public assistant only answers about Nenodoc. Your records are answered inside your tenant, with sources, after a person approves."}"
- Format: the FIRST line must be "SOURCES: " followed by 1–3 of these section names that support the answer, comma-separated: Product, Modules, Trust, Company, Work. Then a blank line, then at most two short paragraphs of plain prose (no markdown, no lists).
- Answer in the language of the question (English or French).`;

const REFUSAL =
  "This public assistant only answers about Nenodoc. Your records are answered inside your tenant, with sources, after a person approves.";
const ALLOWED = ["Product", "Modules", "Trust", "Company", "Work"];
const REFUSE_PATTERN =
  /\b(my|our|mes|nos|notre|mon|ma)\s+(own\s+)?(file|files|record|records|document|documents|contract|letter|case|dossier|dossiers|fichier|fichiers|lettre|contrat)\b|\b(ministry|minist[eè]re|bank|banque|court|tribunal|ruling|judgment|judgement|jugement|verdict|permit|permis|licen[cs]e|licence|regulator|authority|autorit[eé]|agency|agence)\b/i;

const Body = z.object({ question: z.string().trim().min(1).max(500) });
const sse = (event: string, data: unknown) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
const SSE_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-store",
  Connection: "keep-alive",
};

// askNenodoc: the only server entry point for the live mode. Browser sends { question } only.
async function askNenodoc(request: Request): Promise<Response> {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
  const question = parsed.data.question;

  if (REFUSE_PATTERN.test(question)) {
    return new Response(sse("sources", ["Trust"]) + sse("delta", REFUSAL) + sse("done", {}), {
      headers: SSE_HEADERS,
    });
  }

  const key = process.env["LOVABLE_API_KEY"];
  if (!key) return Response.json({ error: "not_configured" }, { status: 500 });
  const gateway = createLovableAiGatewayProvider(key, undefined, {
    baseURL: "https://ai.gateway.lovable.dev/v1",
  });
  const result = streamText({
    model: gateway("google/gemini-3.8-flash"),
    system: SYSTEM,
    prompt: question,
    abortSignal: request.signal,
  });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) =>
        controller.enqueue(encoder.encode(sse(event, data)));
      let buffer = "";
      let headerSent = false;
      const sendHeader = (line: string) => {
        const names = line
          .replace(/^SOURCES:\s*/i, "")
          .split(",")
          .map((s) => s.trim())
          .filter((s) => ALLOWED.includes(s));
        send("sources", names.length ? Array.from(new Set(names)) : ["Product"]);
        headerSent = true;
      };
      try {
        for await (const part of result.fullStream) {
          if (part.type === "error") throw part.error;
          if (part.type !== "text-delta") continue;
          const chunk = part.text.replace(/\*\*/g, "");
          if (headerSent) {
            send("delta", chunk);
            continue;
          }
          buffer += chunk;
          const nl = buffer.indexOf("\n");
          if (nl === -1) continue;
          const first = buffer.slice(0, nl);
          if (/^SOURCES:/i.test(first)) {
            sendHeader(first);
            const rest = buffer.slice(nl + 1).replace(/^\s+/, "");
            if (rest) send("delta", rest);
          } else {
            sendHeader("");
            send("delta", buffer);
          }
        }
        if (!headerSent) {
          sendHeader(/^SOURCES:/i.test(buffer) ? buffer : "");
          if (!/^SOURCES:/i.test(buffer) && buffer) send("delta", buffer);
        }
        send("done", {});
      } catch (error) {
        if (!request.signal.aborted) {
          const status = (error as { statusCode?: number })?.statusCode;
          console.error(
            "askNenodoc failed",
            status,
            error instanceof Error ? error.message : error,
          );
          send("error", { status: status ?? 500 });
        }
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, { headers: SSE_HEADERS });
}

export const Route = createFileRoute("/api/ask")({
  server: { handlers: { POST: ({ request }) => askNenodoc(request) } },
});
