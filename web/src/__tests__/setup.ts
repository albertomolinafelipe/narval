import "@testing-library/jest-dom";

/**
 * jsdom implements no `matchMedia`, and components that ask the screen about
 * itself — the header's nav, anything honouring reduced motion — call it on
 * mount. Every query answers false, which is the narrow, still, plain case.
 */
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
