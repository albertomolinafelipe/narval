import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import AdminPage from "./page";

vi.mock("@/lib/user", () => ({
  useUser: () => ({ user: { id: "admin", is_admin: true } }),
}));
vi.mock("@/lib/nhost", () => ({ getNhost: async () => ({}) }));
vi.mock("@/lib/graphql/admin", () => ({
  adminRequest: async () => ({
    pending_instagram_requests: [
      {
        startup_id: "c",
        request_id: "req",
        instagram: "https://instagram.com/founder",
        code: "NRV-123456",
        expires_at: "2035-01-01T10:00:00Z",
      },
    ],
    startups: [
      {
        id: "a",
        name: "Assigned",
        claimed: false,
        owner_id: "admin",
        instagram: "https://instagram.com/assigned",
        verified: true,
        verified_domain: "assigned.test",
      },
      {
        id: "b",
        name: "Other",
        claimed: false,
        owner_id: "another",
        instagram: "https://instagram.com/other",
      },
      {
        id: "c",
        name: "Claimed",
        claimed: true,
        owner_id: "founder",
        instagram: "https://instagram.com/founder",
      },
    ],
  }),
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("offers editing for all unclaimed profiles but transfer only for the custodian", async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminPage />
    </QueryClientProvider>,
  );
  expect(
    await screen.findByRole("link", { name: "Edit Assigned" }),
  ).toHaveAttribute("href", "/startups/in/a/edit");
  expect(screen.getByRole("link", { name: "Edit Other" })).toHaveAttribute(
    "href",
    "/startups/in/b/edit",
  );
  expect(screen.queryByRole("link", { name: "Edit Claimed" })).toBeNull();
  expect(
    screen.getAllByRole("button", { name: "Transfer ownership" }),
  ).toHaveLength(1);
  expect(screen.getByLabelText("New owner ID for Assigned")).toBeVisible();
});

it("filters outreach to assigned unclaimed handles and copies only a public link", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminPage />
    </QueryClientProvider>,
  );
  fireEvent.click(await screen.findByRole("button", { name: "Outreach (1)" }));
  expect(screen.queryByText("Other")).toBeNull();
  expect(screen.queryByText("Claimed")).toBeNull();
  expect(screen.getByText("@assigned")).toHaveAttribute(
    "href",
    "https://instagram.com/assigned",
  );
  fireEvent.click(screen.getByText("Founder outreach"));
  fireEvent.click(screen.getByRole("button", { name: "Copy message" }));
  const message = writeText.mock.calls[0][0];
  expect(message).toContain("Hola Assigned");
  expect(message).toContain("https://gonarval.com/startups/assigned.test");
  expect(message).not.toMatch(/claim|token|NRV-/);
});

it("asks the reviewer to match the sender and the DM code before approving", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminPage />
    </QueryClientProvider>,
  );
  fireEvent.click(await screen.findByRole("button", { name: "Pending (1)" }));
  expect(screen.queryByText("Assigned")).toBeNull();
  expect(screen.getByText("NRV-123456")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Approve request" }));
  expect(confirm).toHaveBeenCalledWith(
    expect.stringMatching(/@founder.*NRV-123456/),
  );
});
