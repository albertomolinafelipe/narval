import { afterEach, expect, it, vi } from "vitest";
import { getStartupById, listPublicStartups } from "./startups";

function directory(body: unknown) {
  vi.stubEnv("NHOST_GRAPHQL_URL", "https://example.test/v1/graphql");
  const request = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json(body),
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
        },
      ],
    },
  });
  const startup = await getStartupById(id);
  expect(startup?.name).toBe("Example");
  expect(startup).not.toHaveProperty("tagline");
  const body = JSON.parse(String(request.mock.calls[0][1].body));
  expect(body.query).toContain("profile_setup: {_eq: true}");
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
  await expect(listPublicStartups()).rejects.toThrow("Directory query failed");
});
