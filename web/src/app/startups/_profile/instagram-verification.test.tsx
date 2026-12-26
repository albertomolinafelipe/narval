import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { InstagramVerification } from "./instagram-verification";
import {
  MyInstagramRequestDocument,
  RequestInstagramVerificationDocument,
} from "@/lib/graphql/generated";
import { request } from "@/lib/graphql/request";

vi.mock("@/lib/user", () => ({ useUser: () => ({ user: { id: "owner" } }) }));
vi.mock("@/lib/nhost", () => ({ getNhost: async () => ({}) }));
vi.mock("@/lib/graphql/request", () => ({ request: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it("shows a private pending code, restores it on reopen and keeps it out of the Instagram URL", async () => {
  const instagram = "https://instagram.com/acme";
  const row = {
    instagram,
    code: "NRV-000123",
    expires_at: "2035-01-01T00:00:00Z",
  };
  const cache = new QueryClient();
  const open = () =>
    render(
      <QueryClientProvider client={cache}>
        <InstagramVerification id="company" instagram={instagram} />
      </QueryClientProvider>,
    );
  vi.mocked(request)
    .mockResolvedValueOnce({
      body: { data: { pending_instagram_requests: [] } },
    } as Awaited<ReturnType<typeof request>>)
    .mockResolvedValueOnce({
      body: { data: { request_instagram_verification: [row] } },
    } as Awaited<ReturnType<typeof request>>);
  const view = open();
  const button = screen.getByRole("button", { name: "Verify Instagram" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  expect(await screen.findByText(row.code)).toBeVisible();
  expect(request).toHaveBeenCalledWith(
    expect.anything(),
    RequestInstagramVerificationDocument,
    { id: "company", instagram },
  );
  expect(screen.getByRole("link", { name: "Open Instagram" })).toHaveAttribute(
    "href",
    "https://ig.me/m/gonarval",
  );
  expect(screen.getByText("@acme")).toBeVisible();
  expect(cache.getQueryData(["startups", "detail", "company"])).toBeUndefined();
  view.unmount();
  cache.clear();
  vi.mocked(request).mockResolvedValueOnce({
    body: { data: { pending_instagram_requests: [row] } },
  } as Awaited<ReturnType<typeof request>>);
  open();
  expect(await screen.findByText(row.code)).toBeVisible();
  expect(request).toHaveBeenLastCalledWith(
    expect.anything(),
    MyInstagramRequestDocument,
    { id: "company" },
  );
});
