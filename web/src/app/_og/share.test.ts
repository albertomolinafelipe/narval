// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { GET } from "../api/share/[id]/route";
import { getStartupById } from "@/lib/api/startups";
import { shareLogo } from "./share-logo";

vi.mock("@/lib/api/startups", () => ({ getStartupById: vi.fn() }));
vi.mock("./narval.png", () => ({
  default: { src: "/narval.png", width: 1200, height: 630 },
}));
const id = "b3411234-e784-48ff-aad1-43c145cb61e0";
const render = () =>
  GET(new Request(`https://gonarval.com/api/share/${id}`), {
    params: Promise.resolve({ id }),
  });
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

it("only fetches exact Storage file URLs and ignores broken logos", async () => {
  const base = "https://storage.example/v1";
  vi.stubEnv("NHOST_STORAGE_URL", base);
  const fetcher = vi
    .fn()
    .mockResolvedValue(new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", fetcher);
  for (const url of [
    "https://untrusted.example/logo.jpg",
    `${base}/files/${id}?next=bad`,
    `${base}/files/../secret`,
  ])
    expect(await shareLogo(url)).toBeNull();
  expect(fetcher).not.toHaveBeenCalled();
  expect(await shareLogo(`${base}/files/${id}`)).toBeNull();
  expect(fetcher).toHaveBeenCalledWith(
    `${base}/files/${id}?w=272&h=272`,
    expect.objectContaining({ redirect: "manual" }),
  );
});

it("returns no card for unpublished profiles and falls back on outages", async () => {
  vi.mocked(getStartupById)
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(new Error("offline"));
  expect((await render()).status).toBe(404);
  expect((await render()).headers.get("location")).toMatch(/\/narval.png$/);
});

it("renders a 1200 by 630 PNG for a published startup without a logo", async () => {
  vi.mocked(getStartupById).mockResolvedValue({
    id,
    name: "Acme",
    owner_id: "",
    created_at: "2026-01-01T00:00:00Z",
    tagline: "Make it work",
    stage: "seed",
    location: "Madrid",
    is_hiring: true,
    is_raising: true,
    logo_url: undefined,
    banner_image: undefined,
    gallery: "[]",
    founders: [],
  });
  const response = await render();
  expect(response.headers.get("content-type")).toBe("image/png");
  const png = Buffer.from(await response.arrayBuffer());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});
