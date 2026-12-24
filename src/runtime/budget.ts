import { limits } from "./limits";
export class Retryable extends Error {
  constructor(readonly retryAfter: string | null) {
    super("PROVIDER_BUSY");
  }
}
export function peerUrl(raw: string, trustedOrigin: string) {
  const u = new URL(raw);
  if (
    u.protocol !== "https:" ||
    u.origin !== trustedOrigin ||
    u.username ||
    u.password ||
    u.search ||
    u.hash ||
    !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(u.hostname) ||
    /\.(localhost|local|internal|arpa)$/.test(u.hostname)
  )
    throw Error("UNAUTHORIZED_ORIGIN");
  return u;
}
export async function peerRead(
  raw: string,
  origin: string,
  signal: AbortSignal,
) {
  const u = peerUrl(raw, origin);
  if (
    typeof window === "undefined" ||
    u.origin !== window.location.origin ||
    ![
      "/peer/agent-manifest.json",
      "/peer/printdesk.network.json",
      "/peer/links.json",
    ].includes(u.pathname)
  )
    throw Error("UNAUTHORIZED_ORIGIN");
  const response = await fetch(u, {
    signal,
    redirect: "error",
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok || response.redirected) throw Error("PROVIDER_FAILURE");
  return response.json() as Promise<unknown>;
}
export class Budget {
  private calls = 0;
  private agents = 0;
  private quotes = 0;
  private active = 0;
  private deadline = performance.now() + limits.workflowTimeoutMs;
  assertOpen() {
    if (performance.now() >= this.deadline) throw Error("WORKFLOW_TIMEOUT");
  }
  agent(depth: number) {
    this.assertOpen();
    if (
      !Number.isInteger(depth) ||
      depth < 1 ||
      depth > limits.compositionDepth ||
      ++this.agents > limits.agentInvocations
    )
      throw Error("AGENT_LIMIT");
  }
  quote() {
    if (++this.quotes > limits.maxQuotes) throw Error("QUOTE_LIMIT");
  }
  read<T>(op: (s: AbortSignal) => Promise<T>, signal?: AbortSignal) {
    return this.call(op, false, signal);
  }
  model<T>(op: (s: AbortSignal) => Promise<T>, signal?: AbortSignal) {
    return this.call(op, true, signal);
  }
  private async call<T>(
    op: (s: AbortSignal) => Promise<T>,
    model: boolean,
    parent?: AbortSignal,
  ) {
    this.assertOpen();
    if (this.active >= limits.concurrentRemoteCalls)
      throw Error("CONCURRENCY_LIMIT");
    const ms = Math.max(
      1,
      Math.ceil(
        Math.min(
          this.deadline - performance.now(),
          model ? limits.modelTimeoutMs : limits.workflowTimeoutMs,
        ),
      ),
    );
    const timeout = AbortSignal.timeout(ms),
      signal = parent ? AbortSignal.any([timeout, parent]) : timeout;
    let remove = () => {};
    const aborted = new Promise<never>((_, reject) => {
      const stop = () => reject(Error("ABORTED"));
      signal.addEventListener("abort", stop, { once: true });
      remove = () => signal.removeEventListener("abort", stop);
    });
    this.active++;
    try {
      for (let i = 0; ; i++) {
        signal.throwIfAborted();
        this.assertOpen();
        if (model && ++this.calls > limits.modelRequests)
          throw Error("MODEL_LIMIT");
        try {
          return await Promise.race([op(signal), aborted]);
        } catch (e) {
          if (!(e instanceof Retryable) || i >= 2 || signal.aborted) throw e;
          const header = e.retryAfter;
          const wait = Math.max(
            250 * 2 ** i,
            header === null
              ? 0
              : /^\d+$/.test(header)
                ? Number(header) * 1000
                : Date.parse(header) - Date.now(),
          );
          if (
            !Number.isFinite(wait) ||
            wait >= ms ||
            wait >= this.deadline - performance.now()
          )
            throw e;
          let timer: ReturnType<typeof setTimeout> | undefined;
          try {
            await Promise.race([
              new Promise<void>((r) => {
                timer = setTimeout(r, wait);
              }),
              aborted,
            ]);
          } finally {
            clearTimeout(timer);
          }
        }
      }
    } finally {
      remove();
      this.active--;
    }
  }
}
