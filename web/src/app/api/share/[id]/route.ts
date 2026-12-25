import { z } from "zod";
import { getStartupById } from "@/lib/api/startups";
import { SITE_IMAGE, SITE_URL } from "@/lib/site";
import { startupOgImage } from "@/app/_og/startup-card";
import { shareLogo } from "@/app/_og/share-logo";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  try {
    const startup = await getStartupById(id);
    if (!startup) return new Response(null, { status: 404 });
    const logo = await shareLogo(startup.logo_url);
    // Buffer the stream so a rendering failure can still use the site card.
    const png = await startupOgImage(startup, logo).arrayBuffer();
    return new Response(png, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=300, s-maxage=3600",
      },
    });
  } catch {
    return Response.redirect(new URL(SITE_IMAGE.url, SITE_URL), 302);
  }
}
