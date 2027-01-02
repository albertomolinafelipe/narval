import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { toast } from "sonner";
import AppHeader from "@/app/_components/layout/app-header";
import {
  useBoostMutation,
  useFavoriteMutation,
} from "@/lib/graphql/engagement";

const user = vi.hoisted(() => ({
  id: "one",
  email: "user@example.test",
  is_admin: false,
}));
vi.mock("@/lib/user", () => ({
  useUser: () => ({ user, authenticated: true }),
  useMyStartup: () => ({ isSuccess: true, data: null }),
}));
vi.mock("@/lib/user/use-user", () => ({ useUser: () => ({ user }) }));
// The header's nav asks the router to navigate, so the mock carries one.
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/app/_components/auth/auth-modal-context", () => ({
  useAuthModal: () => ({}),
}));
vi.mock("@/lib/nhost", () => ({
  getNhost: async () => {
    throw new Error("Offline");
  },
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  user.is_admin = false;
});

it.each([true, false])(
  "offers mobile home navigation with admin access = %s",
  (admin) => {
    user.is_admin = admin;
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AppHeader />
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(
      screen.getByRole("link", { name: "Create startup profile" }),
    ).toHaveAttribute("href", "/startups/new");
    expect(
      !!screen.queryByRole("link", { name: "Startup administration" }),
    ).toBe(admin);
  },
);

it("surfaces errors for both engagement actions", async () => {
  const client = new QueryClient();
  const { result } = renderHook(
    () => ({ boost: useBoostMutation(), favorite: useFavoriteMutation() }),
    {
      wrapper: ({ children }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  );
  await act(async () => {
    await expect(result.current.boost.mutateAsync("one")).rejects.toThrow(
      "Offline",
    );
    await expect(
      result.current.favorite.mutateAsync({ id: "one", isFavorited: false }),
    ).rejects.toThrow("Offline");
  });
  expect(toast.error).toHaveBeenCalledWith(expect.stringContaining("boost"));
  expect(toast.error).toHaveBeenCalledWith(
    expect.stringContaining("favorites"),
  );
});
