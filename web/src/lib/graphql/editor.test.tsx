import { refreshPublishedProfile } from "../api/use-startups-query";
import {
  QueryClient,
  QueryClientProvider,
  QueryObserver,
} from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useUpdateStartupMutation } from "./editor";
import { ownerKey } from "./owned-profile";
import { request } from "./request";

vi.mock("../nhost", () => ({ getNhost: async () => ({}) }));
vi.mock("../user/use-user", () => ({
  useUser: () => ({ user: { id: "owner" } }),
}));
vi.mock("./request", () => ({ request: vi.fn() }));

const id = "b3411234-e784-48ff-aad1-43c145cb61e0";
const detail = ["startups", "detail", id];
const list = ["startups", "list"];
const original = {
  id,
  owner_id: "owner",
  name: "Example",
  profile_setup: true,
  created_at: "2026-01-01T12:00:00Z",
  tagline: "Old",
};

function editor(published = true) {
  const cache = new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30000, refetchOnMount: false, retry: false },
    },
  });
  cache.setQueryData(detail, original);
  cache.setQueryData(list, [original, { id: "other" }]);
  // The edit page observes the public detail with enabled:false.
  const observer = new QueryObserver(cache, {
    queryKey: detail,
    enabled: false,
  });
  const unsubscribe = observer.subscribe(() => {});
  const saved = {
    ...original,
    tagline: "New",
    profile_setup: published,
    logo_url: `nhost://${id}`,
  };
  vi.mocked(request).mockResolvedValue({
    body: { data: { update_startups_by_pk: saved } },
  } as Awaited<ReturnType<typeof request>>);
  vi.stubEnv("NHOST_GRAPHQL_URL", "https://example.test/graphql");
  vi.stubEnv("NHOST_STORAGE_URL", "https://example.test/storage");
  const read = vi.fn(async () =>
    Response.json({ data: { startups: [saved] } }),
  );
  vi.stubGlobal("fetch", read);
  const { result, unmount } = renderHook(() => useUpdateStartupMutation(id), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={cache}>{children}</QueryClientProvider>
    ),
  });
  async function save() {
    await act(async () => {
      await result.current.mutateAsync({ tagline: "New" });
    });
    unmount();
    unsubscribe();
  }
  return { cache, save, read };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("refreshes the disabled detail and inactive directory before save finishes", async () => {
  const { cache, save, read } = editor();
  await save();
  expect(read).toHaveBeenCalledTimes(1);
  const fresh = {
    tagline: "New",
    logo_url: `https://example.test/storage/files/${id}`,
  };
  expect(cache.getQueryData(detail)).toMatchObject(fresh);
  expect(cache.getQueryData(list)).toMatchObject([fresh, { id: "other" }]);
  expect(cache.getQueryData(ownerKey("owner"))).toMatchObject({
    tagline: "New",
    logo_url: `nhost://${id}`,
  });
});

it("keeps drafts in the owner cache only", async () => {
  const { cache, save, read } = editor(false);
  await save();
  expect(read).not.toHaveBeenCalled();
  expect(cache.getQueryData(detail)).toBeUndefined();
  expect(cache.getQueryData(list)).toEqual([{ id: "other" }]);
  expect(cache.getQueryData(ownerKey("owner"))).toMatchObject({
    tagline: "New",
  });
});

it("drops stale public data without failing a successful save if the read fails", async () => {
  const { cache, save, read } = editor();
  read.mockRejectedValueOnce(new Error("Offline"));
  await save();
  expect(cache.getQueryData(detail)).toBeUndefined();
  expect(cache.getQueryData(list)).toBeUndefined();
  expect(cache.getQueryData(ownerKey("owner"))).toMatchObject({
    tagline: "New",
  });
});

it("refreshes cached verification badges using only the anonymous result after admin changes", async () => {
  const { cache, read } = editor();
  read.mockResolvedValueOnce(
    Response.json({
      data: { startups: [{ ...original, instagram_verified: true }] },
    }),
  );
  await refreshPublishedProfile(cache, id, "unknown");
  expect(cache.getQueryData(detail)).toMatchObject({
    instagram_verified: true,
  });
  expect(cache.getQueryData(list)).toMatchObject([
    { instagram_verified: true },
    { id: "other" },
  ]);
});

it("removes a private admin target without clearing unrelated startups", async () => {
  const { cache, read } = editor();
  read.mockResolvedValueOnce(Response.json({ data: { startups: [] } }));
  await refreshPublishedProfile(cache, id, "unknown");
  expect(cache.getQueryData(detail)).toBeUndefined();
  expect(cache.getQueryData(list)).toEqual([{ id: "other" }]);
});
