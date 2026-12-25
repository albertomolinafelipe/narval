import { refreshPublishedProfile } from "../api/use-startups-query";
import {
  QueryClient,
  QueryClientProvider,
  QueryObserver,
} from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useUpdateStartupMutation, useVerifyStartupDomain } from "./editor";
import {
  EditUnclaimedDocument,
  VerifyStartupDomainDocument,
} from "./generated";
import { ownerKey, unclaimedKey } from "./owned-profile";
import { request } from "./request";

vi.mock("../nhost", () => ({ getNhost: async () => ({}) }));
vi.mock("../user/use-user", () => ({
  useUser: () => ({ user: { id: "owner", is_admin: true } }),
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
  claimed: true,
  created_at: "2026-01-01T12:00:00Z",
  tagline: "Old",
  media: { logo: null, banner: null, gallery: [], founders: {} },
  founders: [],
};

function editor(published = true, unclaimed = false) {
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
    ...(unclaimed && { claimed: false, owner_id: "another-admin" }),
    tagline: "New",
    profile_setup: published,
    media: { ...original.media, logo: id },
  };
  vi.mocked(request).mockResolvedValue({
    body: {
      data: unclaimed
        ? { update_startups: { returning: [saved] } }
        : { update_startups_by_pk: saved },
    },
  } as Awaited<ReturnType<typeof request>>);
  vi.stubEnv("NHOST_GRAPHQL_URL", "https://example.test/graphql");
  vi.stubEnv("NHOST_STORAGE_URL", "https://example.test/storage");
  const read = vi.fn(async () =>
    Response.json({ data: { startups: [saved] } }),
  );
  vi.stubGlobal("fetch", read);
  const { result, unmount } = renderHook(
    () => useUpdateStartupMutation(id, unclaimed),
    {
      wrapper: ({ children }) => (
        <QueryClientProvider client={cache}>{children}</QueryClientProvider>
      ),
    },
  );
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
    logo_url: id,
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

it("stores unclaimed edits separately from both admins' personal profiles", async () => {
  const { cache, save } = editor(true, true);
  const personal = { ...original, id: "personal", profile_setup: false };
  cache.setQueryData(ownerKey("owner"), personal);
  await save();
  expect(request).toHaveBeenCalledWith(
    expect.anything(),
    EditUnclaimedDocument,
    { id, patch: { tagline: "New" } },
  );
  expect(cache.getQueryData(ownerKey("owner"))).toEqual(personal);
  expect(cache.getQueryData(ownerKey("another-admin"))).toBeUndefined();
  expect(cache.getQueryData(unclaimedKey("owner", id))).toMatchObject({
    claimed: false,
    logo_url: id,
  });
  expect(cache.getQueryData(detail)).toMatchObject({
    claimed: false,
    logo_url: `https://example.test/storage/files/${id}`,
  });
});

it("verifies the saved website without sending an email address or publishing the draft", async () => {
  const cache = new QueryClient();
  const website = "https://www.acme.test/about";
  const profile = {
    ...original,
    website,
    profile_setup: false,
    verified: true,
    verified_domain: "acme.test",
  };
  const { result, unmount } = renderHook(() => useVerifyStartupDomain(id), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={cache}>{children}</QueryClientProvider>
    ),
  });
  vi.mocked(request).mockResolvedValueOnce({
    body: { data: { verify_startup_domain: [] } },
  } as Awaited<ReturnType<typeof request>>);
  await act(async () => {
    await expect(result.current.mutateAsync(website)).rejects.toThrow(
      "Domain verification failed",
    );
  });
  expect(cache.getQueryData(ownerKey("owner"))).toBeUndefined();
  vi.mocked(request).mockResolvedValueOnce({
    body: { data: { verify_startup_domain: [profile] } },
  } as Awaited<ReturnType<typeof request>>);
  await act(async () => {
    await result.current.mutateAsync(website);
  });
  expect(request).toHaveBeenLastCalledWith(
    expect.anything(),
    VerifyStartupDomainDocument,
    { id, website },
  );
  expect(cache.getQueryData(ownerKey("owner"))).toMatchObject({
    verified: true,
    verified_domain: "acme.test",
  });
  expect(cache.getQueryData(detail)).toBeUndefined();
  expect(cache.getQueryData(list)).toBeUndefined();
  unmount();
});
