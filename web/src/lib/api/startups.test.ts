import { afterEach, expect, it, vi } from "vitest";
import {
  earlyAdopterProgress,
  getStartupById,
  listPublicStartups,
} from "./startups";

function directory(body: unknown) {
  vi.stubEnv("NHOST_GRAPHQL_URL", "https://example.test/v1/graphql");
  const request = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
    async () => Response.json(body),
  );
  vi.stubGlobal("fetch", request);
  return request;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("queries published rows by UUID and normalizes nullable columns", async () => {
  const id = "b3411234-e784-48ff-aad1-43c145cb61e0";
  const request = directory({
    data: {
      startups: [
        {
          id,
          name: "Example",
          owner_id: id,
          created_at: "2026-01-01T12:00:00+00:00",
          tagline: null,
          media: { logo: null, banner: null, gallery: [], founders: {} },
          founders: [],
        },
      ],
    },
  });
  const startup = await getStartupById(id);
  expect(startup?.name).toBe("Example");
  expect(startup?.early_adopter).toBeUndefined();
  expect(startup).not.toHaveProperty("tagline");
  const body = JSON.parse(String(request.mock.calls[0][1].body));
  expect(body.query.replace(/\s/g, "")).toContain("profile_setup:{_eq:true}");
  expect(body.variables.filter).toEqual({ id: { _eq: id } });
});

it("only matches verified domains and handles an empty result", async () => {
  const request = directory({ data: { startups: [] } });
  expect(await getStartupById("Example.COM")).toBeNull();
  const body = JSON.parse(String(request.mock.calls[0][1].body));
  expect(body.variables.filter).toEqual({
    verified: { _eq: true },
    verified_domain: { _eq: "example.com" },
  });
});

it("does not misreport GraphQL errors as an empty directory", async () => {
  directory({ errors: [{ message: "permission denied" }] });
  await expect(listPublicStartups()).rejects.toThrow("GraphQL query failed");
});

it("resolves unowned profiles and nested media against the current storage host", async () => {
  vi.stubEnv("NHOST_STORAGE_URL", "https://storage.example/v1/");
  const id = "b3411234-e784-48ff-aad1-43c145cb61e0";
  const ref = id;
  const url = `https://storage.example/v1/files/${id}`;
  directory({
    data: {
      startups: [
        {
          id,
          name: "Example",
          owner_id: null,
          early_adopter: { position: 17 },
          created_at: "2026-01-01T12:00:00Z",
          media: {
            logo: ref,
            banner: ref,
            gallery: [ref],
            founders: { [id]: ref },
          },
          founders: [{ id, name: "Alex" }],
        },
      ],
    },
  });
  expect(await getStartupById(id)).toMatchObject({
    owner_id: "",
    early_adopter: 17,
    logo_url: url,
    banner_image: url,
    founders: [{ photo_url: url }],
    gallery: JSON.stringify([url]),
  });
});

it("counts previously published startups even when hidden", async () => {
  directory({
    data: { early_adopter_progress: [{ issued: 50 }], startups: [] },
  });
  expect(await earlyAdopterProgress()).toBe(50);
});
