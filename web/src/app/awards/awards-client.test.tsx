import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { Startup } from "@/lib/startup/profile";
import AwardsClient from "./awards-client";

vi.mock("@/app/_components/layout/app-header", () => ({ default: () => null }));
vi.mock("@/lib/use-media-query", () => ({ useMediaQuery: () => true }));
vi.mock("@/app/_components/shared/boost-button", () => ({
  BoostButton: ({ startup }: { startup: Startup }) => (
    <button>Boost {startup.name}</button>
  ),
}));
vi.mock("@/lib/api/use-startups-query", () => ({
  useStartupsQuery: () => ({
    isLoading: false,
    data: [
      {
        id: "a",
        name: "Alpha",
        industry: "SaaS",
        boost_count: 2,
        verified: true,
        verified_domain: "alpha.example",
      },
      { id: "b", name: "Beta", industry: "EdTech", boost_count: 1 },
      { id: "c", name: "Gamma", industry: "SaaS", boost_count: 0 },
    ],
  }),
}));

it("filters the podium and boost actions but keeps the mobile guide directory-wide", async () => {
  const user = userEvent.setup();
  render(<AwardsClient />);
  expect(screen.getByRole("link", { name: /Alpha/ })).toHaveAttribute(
    "href",
    "/startups/alpha.example",
  );
  expect(screen.getByRole("button", { name: "Boost Gamma" })).toBeVisible();

  await user.click(screen.getByRole("button", { name: "EdTech" }));
  expect(screen.getByRole("link", { name: /Beta/ })).toHaveAttribute(
    "href",
    "/startups/in/b",
  );
  expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
  expect(screen.queryByText("Boost Gamma")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "How it works" }));
  const guide = within(screen.getByRole("dialog"));
  expect(guide.getByText(/Each boost lasts 7 days/)).toBeVisible();
  expect(guide.getByText("SaaS")).toBeVisible();
  expect(guide.getByText("EdTech")).toBeVisible();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
