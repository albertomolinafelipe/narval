import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import StartupsClient from "../startups-client";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("hiring=true"),
  // A second click on a row asks the router for the startup's own page.
  useRouter: () => ({ push: vi.fn() }),
}));
// Radix sliders require layout measurements that jsdom doesn't provide.
vi.mock("@/components/ui/slider", () => ({ Slider: () => null }));
vi.mock("@/lib/use-media-query", () => ({ useMediaQuery: () => false }));
vi.mock("@/lib/use-auth-guard", () => ({ useAuthGuard: () => () => false }));
vi.mock("@/lib/use-geocode", () => ({
  useGeocode: () => ({ coordsMap: { Madrid: [-3.7, 40.4] } }),
}));
vi.mock("react-map-gl/mapbox", () => {
  const content = ({ children }: React.PropsWithChildren) => children;
  return {
    default: content,
    Marker: content,
    Popup: content,
    Source: () => null,
    Layer: () => null,
    NavigationControl: () => null,
  };
});
vi.mock("@/lib/user", () => ({
  useUser: () => ({ authenticated: false, loading: false }),
}));
vi.mock("@/lib/api/use-startups-query", () => ({
  useEarlyAdopterProgress: () => ({ data: 49 }),
  useStartupsQuery: () => ({
    data: [
      { id: "one", name: "One", is_hiring: true },
      { id: "two", name: "Two", is_raising: true },
      {
        id: "three",
        name: "Three",
        is_hiring: true,
        is_raising: true,
        verified: true,
        verified_domain: "three.example",
        location: "Madrid",
      },
    ],
  }),
  useBoostMutation: () => ({ isPending: false }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  localStorage.clear();
});

it("combines the linked hiring constraint with raising across list and grid views", () => {
  render(<StartupsClient />);
  const results = within(screen.getByRole("list"));
  expect(results.getAllByRole("listitem")).toHaveLength(2);
  expect(results.queryByText("Two")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("switch", { name: "Advanced filters" }));
  const hiring = screen.getByRole("button", { name: "Need crew" });
  expect(hiring).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "Raising" }));
  fireEvent.click(screen.getByLabelText("Grid view"));
  expect(results.getAllByRole("listitem")).toHaveLength(1);
  expect(results.getByRole("link", { name: "Three" })).toHaveAttribute(
    "href",
    "/startups/three.example",
  );

  fireEvent.click(
    screen.getByRole("button", { name: "Remove filter Need crew" }),
  );
  expect(hiring).toHaveAttribute("aria-pressed", "false");
  expect(results.getByRole("link", { name: "Two" })).toHaveAttribute(
    "href",
    "/startups/in/two",
  );
  expect(results.queryByText("One")).not.toBeInTheDocument();
});

it("uses a pin as a removable constraint beside the list and a profile popup on /map", async () => {
  vi.stubEnv("NEXT_PUBLIC_MAPBOX_TOKEN", "pk.test");
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  const pin = () => screen.findByRole("button", { name: "Madrid: 1 startup" });
  const directory = render(<StartupsClient />);
  fireEvent.click(screen.getByRole("switch", { name: "Toggle map" }));
  fireEvent.click(await pin());
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Remove filter Madrid" }));
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  directory.unmount();

  render(<StartupsClient layout="map" />);
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
  fireEvent.click(await pin());
  expect(screen.getByRole("link", { name: /Three/ })).toHaveAttribute(
    "href",
    "/startups/three.example",
  );
});
