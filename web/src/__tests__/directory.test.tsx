import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import StartupsClient from "@/app/startups/startups-client";
import { useMediaQuery } from "@/lib/use-media-query";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  // A second click on a row asks the router for the startup's own page.
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/lib/use-media-query", () => ({ useMediaQuery: vi.fn() }));
vi.mock("@/lib/use-auth-guard", () => ({ useAuthGuard: () => () => false }));
vi.mock("@/lib/use-geocode", () => ({ useGeocode: () => ({ coordsMap: {} }) }));
vi.mock("@/lib/user", () => ({
  useUser: () => ({ authenticated: false, loading: false }),
}));
vi.mock("@/lib/api/use-startups-query", () => ({
  useEarlyAdopterProgress: () => ({ data: 49 }),
  useStartupsQuery: () => ({
    data: [
      {
        id: "one",
        name: "First",
        early_adopter: 7,
        description: "First description",
      },
      { id: "two", name: "Second", description: "Second description" },
    ],
  }),
  useBoostMutation: () => ({ isPending: false }),
}));

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

it("switches previews in the right pane without replacing desktop rows", () => {
  vi.mocked(useMediaQuery).mockReturnValue(false);
  render(<StartupsClient />);
  const list = within(screen.getByRole("list"));
  const first = list.getByRole("button", { name: /First/ });
  const second = list.getByRole("button", { name: /Second/ });
  fireEvent.click(first);
  const pane = () =>
    within(screen.getByRole("complementary", { name: "Startup details" }));
  expect(
    pane().getByRole("link", { name: /View profile for First/ }),
  ).toHaveAttribute("href", "/startups/in/one");
  expect(first).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(second);
  expect(pane().getByText("Second")).toBeInTheDocument();
  expect(first).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(second);
  expect(pane().queryByText("Second")).not.toBeInTheDocument();
});

it("keeps mobile previews inline", () => {
  vi.mocked(useMediaQuery).mockReturnValue(true);
  render(<StartupsClient />);
  const list = within(screen.getByRole("list"));
  fireEvent.click(list.getByRole("button", { name: /First/ }));
  expect(
    list.getByRole("link", { name: /View profile for First/ }),
  ).toBeInTheDocument();
  expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
});

it("clears the desktop preview when search hides the selected startup", () => {
  vi.mocked(useMediaQuery).mockReturnValue(false);
  render(<StartupsClient />);
  fireEvent.click(screen.getByRole("button", { name: /First/ }));
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "Second" },
  });
  expect(
    screen.queryByRole("link", { name: /View profile for First/ }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Second/ })).toBeInTheDocument();
});

it("shows only earned numbers and tracks issued spots, not visible profiles", () => {
  vi.mocked(useMediaQuery).mockReturnValue(false);
  render(<StartupsClient />);
  expect(screen.getByText("49 / 50")).toBeInTheDocument();
  expect(screen.getByText("1 left")).toBeInTheDocument();
  expect(screen.getAllByRole("img", { name: /Early adopter #/ })).toHaveLength(
    1,
  );
  expect(
    screen.getByRole("img", { name: "Early adopter #7" }),
  ).toBeInTheDocument();
});
