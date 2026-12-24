import prompt from "../../prompts/procurement.v1.md?raw";
import { Budget, Retryable } from "../runtime/budget";
import {
  publicInput,
  sanitizedProposal,
  type Sample,
} from "../services/sanitizer";
import { model } from "../services/recorder";
export type Connection = {
  base: string;
  model: string;
  key: string;
  budget?: Budget;
};
// Hosted URLs: cognizant-ai-labs/agentic-web README, Mozilla Otari.
// POST chat/completions: mozilla-ai/otari docs/api-reference.md
export async function infer(s: Sample, c: Connection, signal?: AbortSignal) {
  const input = publicInput(s);
  if (
    !["https://api.otari.ai/api/v1", "https://eu.api.otari.ai/api/v1"].includes(
      c.base,
    ) ||
    c.model !== model ||
    !c.key?.trim()
  )
    throw Error("PROVIDER_CONFIGURATION");
  try {
    return await (c.budget ?? new Budget()).model(async (abort) => {
      const res = await fetch(c.base + "/chat/completions", {
        method: "POST",
        credentials: "omit",
        redirect: "error",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        signal: abort,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + c.key,
        },
        body: JSON.stringify({
          model,
          stream: false,
          messages: [
            { role: "system", content: prompt },
            { role: "user", content: JSON.stringify(input) },
          ],
        }),
      });
      if (res.status === 429)
        throw new Retryable(res.headers.get("retry-after"));
      if ([401, 403].includes(res.status)) throw Error("INVALID_CREDENTIALS");
      if (!res.ok || !res.body) throw Error("PROVIDER_FAILURE");
      const reader = res.body.getReader(),
        decoder = new TextDecoder();
      let size = 0,
        text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if ((size += value.byteLength) > 65536) {
          await reader.cancel();
          throw Error("PROVIDER_FAILURE");
        }
        text += decoder.decode(value, { stream: true });
      }
      return sanitizedProposal(s, JSON.parse(text + decoder.decode()));
    }, signal);
  } catch (e) {
    if (e instanceof Retryable) throw Error("RATE_LIMITED");
    if (e instanceof Error && e.message === "INVALID_CREDENTIALS") throw e;
    throw Error(signal?.aborted ? "ABORTED" : "PROVIDER_FAILURE");
  }
}
