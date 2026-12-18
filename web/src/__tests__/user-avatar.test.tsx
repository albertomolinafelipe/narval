import { fireEvent, render } from "@testing-library/react";
import { expect, it } from "vitest";
import { UserAvatar } from "@/app/_components/layout/user-avatar";

it("uses stable local pixels for empty and default Nhost photos", () => {
  const { container, rerender } = render(<UserAvatar user={{ id: "one" }} />);
  const icon = container.querySelector("img")!.src;
  expect(container.querySelector("img")!.src).toMatch(/^data:image\/svg\+xml/);
  rerender(
    <UserAvatar
      user={{
        id: "one",
        logo_url: "https://www.gravatar.com/avatar/hash?d=blank",
      }}
    />,
  );
  expect(container.querySelector("img")!.src).toBe(icon);
  rerender(<UserAvatar user={{ id: "two" }} />);
  expect(container.querySelector("img")!.src).not.toBe(icon);
});

it("keeps custom photos and falls back on load failure", () => {
  const { container } = render(
    <UserAvatar user={{ id: "one", logo_url: "/photo.jpg" }} />,
  );
  const image = container.querySelector("img")!;
  expect(new URL(image.src).pathname).toBe("/photo.jpg");
  fireEvent.error(image);
  expect(container.querySelector("img")!.src).toMatch(/^data:image\/svg\+xml/);
});
