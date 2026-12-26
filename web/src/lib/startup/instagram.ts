import { startupPath } from "../startup-url";
import { SITE_URL } from "../site";

// Only link to a single profile, never to an arbitrary pasted URL.
export function instagramProfile(url?: string | null) {
  return url?.match(
    /^https:\/\/(?:www\.)?instagram\.com\/([a-z0-9._]{1,30})\/?$/i,
  )?.[1];
}

export function outreachMessage(startup: {
  id: string;
  name: string;
  verified: boolean;
  verified_domain: string | null;
}) {
  const path = startupPath({
    ...startup,
    verified_domain: startup.verified_domain ?? undefined,
  });
  return `Hola ${startup.name} 👋

Hemos incluido vuestra startup en Narval. Podéis consultar vuestro perfil aquí:
${new URL(path, SITE_URL).href}

Si queréis gestionar vuestro perfil, responded a este mensaje.`;
}
