import { z } from "zod";
import { parseGallery } from "./structured";

export const profileMedia = z.strictObject({
  logo: z.uuid().nullable(),
  banner: z.uuid().nullable(),
  gallery: z.array(z.uuid()).max(4),
  founders: z.record(z.uuid(), z.uuid()),
});

export function profileFileId(reference?: string) {
  return z.uuid().safeParse(reference).data;
}

export function mediaResolver(endpoint?: string) {
  function mediaUrl(reference: string) {
    const id = profileFileId(reference);
    if (!id) return reference;
    if (!endpoint) throw new Error("NHOST_STORAGE_URL is required");
    return `${endpoint.replace(/\/$/, "")}/files/${id}`;
  }
  function galleryUrls(gallery: string) {
    if (!gallery) return gallery;
    return JSON.stringify(parseGallery(gallery).map(mediaUrl));
  }
  return { mediaUrl, galleryUrls };
}
