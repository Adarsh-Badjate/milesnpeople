export const COOKIE = "tt_auth";

export async function tokenFor(passcode: string) {
  const secret = process.env.AUTH_SECRET ?? "";
  const data = new TextEncoder().encode(`${passcode}:${secret}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function expectedToken() {
  const p = process.env.APP_PASSCODE;
  return p ? tokenFor(p) : null;
}
