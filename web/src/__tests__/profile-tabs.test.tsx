import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ProfileTabs } from "@/app/startups/_profile/profile-tabs";

const editor = vi.hoisted(() => ({ isOwner: true, save: vi.fn() }));
vi.mock("@/app/startups/_profile/edit-context", () => ({
  useProfileEdit: () => editor,
}));
vi.mock("@/app/startups/_profile/opportunities-tab", () => ({
  OpportunitiesTab: () => null,
  isOpportunitiesEmpty: () => true,
}));
vi.mock("@/app/startups/_profile/overview-tab", () => ({
  OverviewTab: () => null,
}));
vi.mock("@/app/startups/_profile/contributing-tab", () => ({
  ContributingTab: () => null,
  isContributingEmpty: () => true,
}));
vi.mock("@/app/startups/_profile/gallery-section", () => ({
  GallerySection: () => null,
}));
const startup = {
  id: "one",
  owner_id: "owner",
  name: "One",
  created_at: "2026-01-01T00:00:00Z",
};
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

afterEach(() => {
  cleanup();
  editor.isOwner = true;
  editor.save.mockReset();
});

it("retains owner edits on tab changes and failed saves, but not across profiles", async () => {
  const { rerender } = render(<ProfileTabs startup={startup} />);
  click("Product");
  click("Add feature");
  fireEvent.change(screen.getByPlaceholderText(/Feature \(/), {
    target: { value: "Unsaved" },
  });
  click("Overview");
  click("Product");
  expect(screen.getByDisplayValue("Unsaved")).toBeVisible();
  editor.save.mockRejectedValueOnce(new Error("Offline"));
  click("Save");
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled(),
  );
  expect(editor.save).toHaveBeenCalledWith({
    features: '[{"title":"Unsaved"}]',
  });
  expect(screen.getByDisplayValue("Unsaved")).toBeVisible();
  rerender(<ProfileTabs startup={{ ...startup, id: "two" }} />);
  expect(screen.queryByDisplayValue("Unsaved")).toBeNull();
});

it("shows visitors a text-only product and hides the tab when empty", () => {
  editor.isOwner = false;
  const { rerender } = render(
    <ProfileTabs startup={{ ...startup, features: '[{"title":"Search"}]' }} />,
  );
  click("Product");
  expect(screen.getByText("Search")).toBeVisible();
  rerender(<ProfileTabs startup={startup} />);
  expect(screen.queryByRole("button", { name: "Product" })).toBeNull();
  expect(screen.getByRole("button", { name: "Overview" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

it("opens the tab a link's hash names, until the reader picks another", async () => {
  window.location.hash = "#product";
  render(<ProfileTabs startup={startup} />);
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Product" })).toHaveAttribute(
      "aria-pressed",
      "true",
    ),
  );
  click("Overview");
  expect(screen.getByRole("button", { name: "Overview" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  window.location.hash = "";
});

it("ignores a hash that names no tab", async () => {
  window.location.hash = "#nonsense";
  render(<ProfileTabs startup={startup} />);
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Overview" })).toHaveAttribute(
      "aria-pressed",
      "true",
    ),
  );
  window.location.hash = "";
});
