import { z } from "zod";

// Only fetch the configured Storage service's file endpoint. No redirects,
// arbitrary website logos or user-supplied query strings.
export async function shareLogo(url?: string) {
  const storage = process.env.NHOST_STORAGE_URL;
  if (!storage || !url) return null;
  const prefix = `${storage.replace(/\/$/, "")}/files/`;
  if (
    !url.startsWith(prefix) ||
    !z.uuid().safeParse(url.slice(prefix.length)).success
  )
    return null;
  try {
    const response = await fetch(`${url}?w=272&h=272`, {
      redirect: "manual",
      signal: AbortSignal.timeout(3000),
    });
    if (
      !response.ok ||
      response.headers.get("content-type")?.split(";")[0] !== "image/jpeg"
    )
      return null;
    const bytes = await response.arrayBuffer();
    if (!bytes.byteLength || bytes.byteLength > 524288) return null;
    return `data:image/jpeg;base64,${Buffer.from(bytes).toString("base64")}`;
  } catch {
    return null;
  }
}
