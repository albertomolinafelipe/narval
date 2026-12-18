import { getStartupById } from "@/lib/api/startups";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const startup = await getStartupById(id);
  return Response.json(startup, { status: startup ? 200 : 404 });
}
