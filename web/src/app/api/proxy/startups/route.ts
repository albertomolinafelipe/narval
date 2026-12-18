import { listPublicStartups } from "@/lib/api/startups";

export async function GET() {
  return Response.json(await listPublicStartups());
}
