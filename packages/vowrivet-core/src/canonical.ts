import { Transaction } from "./types";
// RFC 8785 subset: strict flat object, scalar strings and safe integers only.
export function canonical(input: unknown) {
  const t = Transaction.parse(input);
  return JSON.stringify(t, Object.keys(t).sort());
}
export async function digest(input: unknown) {
  const bytes = new TextEncoder().encode(canonical(input));
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
}
