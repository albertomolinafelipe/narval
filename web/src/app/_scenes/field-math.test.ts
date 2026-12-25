import { expect, it } from "vitest";
import { buildFragments } from "./fragment-field";
import { buildLinks, buildNodes } from "./startup-field";

it("bounds SVG attribute precision for Firefox and server hydration", () => {
  const links = buildLinks(buildNodes(48), 9);
  const fragments = buildFragments(22, []);
  const values = [
    ...links.map((link) => link.length),
    ...fragments.flatMap(({ x, y }) => [x, y]),
  ];
  for (const value of values) {
    expect(value).toBe(Number(value.toFixed(5)));
  }
});
