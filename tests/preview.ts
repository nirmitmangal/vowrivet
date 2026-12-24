import { preview } from "vite";

export default async function startPreview() {
  const server = await preview();
  return async () => { await server.close(); };
}
