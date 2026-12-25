/**
 * Location strings arrive from the geocoder as "city, region, country", which
 * repeats itself whenever the city and its region share a name — "Barcelona,
 * Barcelona, Spain", "Valencia, Valencia, Spain". Collapsing the repeat is
 * presentation only; the stored value stays exactly as the geocoder wrote it.
 */
export function formatLocation(location?: string | null): string {
  if (!location) return "";
  const seen = new Set<string>();
  return location
    .split(",")
    .map((part) => part.trim())
    .filter((part) => {
      if (!part) return false;
      const key = part.toLocaleLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join(", ");
}

/**
 * The last part of a location, which the geocoder puts the country in. Used
 * where the market matters more than the street — a reader scanning profiles
 * cares that a startup is Spanish before caring that it is from Valencia.
 */
export function locationCountry(location?: string | null): string {
  const parts = formatLocation(location).split(",");
  return parts[parts.length - 1]?.trim() ?? "";
}
