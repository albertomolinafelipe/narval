import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import AdminPage from "./page";

vi.mock("@/lib/user", () => ({
  useUser: () => ({ user: { id: "admin", is_admin: true } }),
}));
vi.mock("@/lib/nhost", () => ({ getNhost: async () => ({}) }));
vi.mock("@/lib/graphql/admin", () => ({
  adminRequest: async () => ({
    startups: [
      { id: "a", name: "Assigned", claimed: false, owner_id: "admin" },
      { id: "b", name: "Other", claimed: false, owner_id: "another" },
      { id: "c", name: "Claimed", claimed: true, owner_id: "founder" },
    ],
  }),
}));
afterEach(cleanup);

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
