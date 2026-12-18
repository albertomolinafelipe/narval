import { z } from "zod";
import { parseGallery } from "./structured";

export function mediaResolver(endpoint?: string) {
  function mediaUrl(reference: string) {
    if (!reference.startsWith("nhost://")) return reference;
    if (!endpoint) throw new Error("NHOST_STORAGE_URL is required");
    const id = z.uuid().parse(reference.slice("nhost://".length));
    return `${endpoint.replace(/\/$/, "")}/files/${id}`;
  }
  function galleryUrls(gallery: string) {
    if (!gallery) return gallery;
    return JSON.stringify(parseGallery(gallery).map(mediaUrl));
  }
  return { mediaUrl, galleryUrls };
}
