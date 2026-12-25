import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { OpportunitiesTab } from "./opportunities-tab";

const editor = vi.hoisted(() => ({ isOwner: true, save: vi.fn() }));
vi.mock("./edit-context", () => ({ useProfileEdit: () => editor }));

const startup = {
  id: "one",
  owner_id: "owner",
  name: "One",
  created_at: "2026-01-01T00:00:00Z",
  open_roles: '[{"title":"Designer","area":"design","place":"remote"}]',
  funding_ask: "250000",
};

afterEach(() => {
  cleanup();
  editor.isOwner = true;
  editor.save.mockReset();
});

it("keeps failed role edits for retry and omits cleared optional fields from the text patch", async () => {
  editor.save.mockRejectedValueOnce(new Error("Offline"));
  render(<OpportunitiesTab startup={startup} />);
  fireEvent.change(screen.getByLabelText("Place"), { target: { value: "" } });
  const save = screen.getByRole("button", { name: "Save roles" });
  fireEvent.click(save);
  await waitFor(() => expect(save).toBeEnabled());
  expect(editor.save).toHaveBeenCalledWith({
    open_roles: '[{"title":"Designer","area":"design"}]',
  });
  expect(screen.getByLabelText("Place")).toHaveValue("");
});

it("edits the raw funding amount as text instead of saving the displayed shorthand", async () => {
  render(<OpportunitiesTab startup={startup} />);
  fireEvent.click(screen.getByText("€250K"));
  fireEvent.change(screen.getByDisplayValue("250000"), {
    target: { value: "300000" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() =>
    expect(screen.queryByPlaceholderText("Euros")).toBeNull(),
  );
  expect(editor.save).toHaveBeenCalledWith({ funding_ask: "300000" });
});

it("shows visitors only active opportunities and no editor controls", () => {
  editor.isOwner = false;
  render(<OpportunitiesTab startup={{ ...startup, is_hiring: true }} />);
  expect(screen.getByText("Designer")).toBeVisible();
  expect(screen.getByText("Remote")).toBeVisible();
  expect(screen.queryByText("€250K")).toBeNull();
  expect(screen.queryByRole("switch")).toBeNull();
  expect(screen.queryByPlaceholderText("Role title")).toBeNull();
});
