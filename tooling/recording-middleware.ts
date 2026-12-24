import { randomBytes } from "node:crypto";
import {
  mkdir,
  realpath,
  writeFile,
  readFile,
  rename,
  unlink,
  lstat,
} from "node:fs/promises";
import { resolve, join } from "node:path";
import { createServer } from "node:http";
import { once } from "node:events";
import { dataAdapter } from "../src/adapters";
import { Sample } from "../src/services/sanitizer";
import {
  readRecording,
  recordingKey,
  type Fixture,
} from "../src/services/recorder";

const maxSize = 8192;
const endpoint = "/__dev/recording";
const origin = "http://localhost:8080";
async function fixturePath(s: Sample) {
  const root = await realpath(process.cwd());
  const dir = resolve(root, "fixtures", "recorded");
  for (const folder of [resolve(root, "fixtures"), dir]) {
    await mkdir(folder, { recursive: true });
    if ((await realpath(folder)) !== folder) throw Error("RECORDING_FAILURE");
  }
  return join(dir, (await recordingKey(s)) + ".json");
}
async function save(s: Sample, fixture: Fixture) {
  await readRecording(s, fixture);
  const destination = await fixturePath(s);
  const token = randomBytes(32).toString("hex");
  const payload = JSON.stringify(fixture);
  if (Buffer.byteLength(payload) > maxSize) throw Error("RECORDING_FAILURE");
  let used = false;
  const server = createServer(async (req, res) => {
    try {
      if (
        used ||
        req.method !== "POST" ||
        req.url !== endpoint ||
        req.socket.remoteAddress !== "127.0.0.1" ||
        req.headers.host !== host ||
        req.headers.origin !== origin ||
        req.headers.authorization !== "Bearer " + token ||
        req.headers["content-type"] !== "application/json" ||
        Number(req.headers["content-length"]) !== Buffer.byteLength(payload)
      )
        throw Error();
      used = true;
      let raw = "";
      req.setEncoding("utf8");
      for await (const piece of req) {
        raw += piece;
        if (Buffer.byteLength(raw) > maxSize) throw Error();
      }
      if (raw !== payload) throw Error();
      await readRecording(s, JSON.parse(raw));
      const temp = destination + "." + randomBytes(16).toString("hex") + ".tmp";
      try {
        await writeFile(temp, payload + "\n", { mode: 0o600, flag: "wx" });
        await rename(temp, destination);
      } finally {
        await unlink(temp).catch(() => {});
      }
      res.writeHead(204).end();
    } catch {
      res.writeHead(403).end();
    }
  });
  server.requestTimeout = 5000;
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw Error("RECORDING_FAILURE");
  const host = "127.0.0.1:" + address.port;
  try {
    const result = await fetch("http://" + host + endpoint, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Bearer " + token,
        Origin: origin,
        "Content-Type": "application/json",
      },
      body: payload,
    });
    if (result.status !== 204) throw Error("RECORDING_FAILURE");
  } finally {
    server.close();
    server.closeAllConnections();
  }
}

export async function run(
  mode: string,
  scenario: string,
  env: NodeJS.ProcessEnv,
) {
  const s = Sample.parse(scenario);
  if (mode === "--verify") {
    const path = await fixturePath(s);
    return dataAdapter({
      mode: "replay",
      load: async () => {
        const file = await lstat(path);
        if (!file.isFile() || file.size > maxSize)
          throw Error("RECORDING_INVALID");
        return JSON.parse(await readFile(path, "utf8"));
      },
    }).propose(s);
  }
  if (
    mode !== "--live" ||
    env.NODE_ENV === "production" ||
    env.RECORD_LIVE !== "true" ||
    env.APP_ORIGIN !== origin
  )
    throw Error("RECORDING_DISABLED");
  await fixturePath(s);
  return dataAdapter({
    mode: "live",
    model: env.OTARI_MODEL ?? "",
    key: env.OTARI_API_KEY ?? "",
    base: env.OTARI_BASE_URL ?? "",
    save: (fixture) => save(s, fixture),
  }).propose(s);
}
