import { z } from "zod";

// Only the server knows which storage deployment owns these stable references.
export function mediaUrl(reference: string) {
  if (!reference.startsWith("nhost://")) return reference;
  const id = z.uuid().parse(reference.slice("nhost://".length));
  const endpoint = process.env.NHOST_STORAGE_URL;
  if (!endpoint) throw new Error("NHOST_STORAGE_URL is required");
  return `${endpoint.replace(/\/$/, "")}/files/${id}`;
}

export function galleryUrls(gallery: string) {
  if (!gallery) return gallery;
  return JSON.stringify(
    z.array(z.string()).parse(JSON.parse(gallery)).map(mediaUrl),
  );
}
