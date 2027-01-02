import { openRole, type OpenRole, type Startup } from "./profile";

// Nhost stores text. Older profiles use comma-separated titles; newer profiles
// encode structured roles without changing the GraphQL column type.
export function parseOpenRoles(raw?: string | null): OpenRole[] {
  if (!raw?.trim()) return [];
  if (!raw.trimStart().startsWith("[")) {
    return raw
      .split(/[,\n]/)
      .map((title) => ({ title: title.trim() }))
      .filter((role) => role.title);
  }
  try {
    const values: unknown = JSON.parse(raw);
    if (!Array.isArray(values)) return [];
    return values.flatMap((value) => {
      const role = openRole.safeParse(
        typeof value === "string" ? { title: value } : value,
      );
      return role.success ? [role.data] : [];
    });
  } catch {
    return [];
  }
}

/** The update request carries the list JSON-encoded, like founders and features.
 *  Half-written detail is dropped on the way out — a blank line in a list, a
 *  field the owner opened and left empty — so only what was actually filled in
 *  is stored, and the schema never rejects the save over it. */
export function encodeOpenRoles(roles: OpenRole[]): string {
  const text = (value?: string) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  };
  const lines = (value?: string[]) => {
    const kept = (value ?? []).map((line) => line.trim()).filter(Boolean);
    return kept.length > 0 ? kept.slice(0, 6) : undefined;
  };

  return JSON.stringify(
    roles
      .filter((role) => !!role.title?.trim())
      .map((role) => ({
        ...role,
        title: role.title.trim(),
        summary: text(role.summary),
        duties: lines(role.duties),
        wants: lines(role.wants),
        salary: text(role.salary),
        reports_to: text(role.reports_to),
        start: text(role.start),
      })),
  );
}

/**
 * The closed-list facts of an opening, in the order a candidate reads them.
 * Shared so the profile card and the openings board label them identically.
 */
export function roleTags(role: OpenRole): string[] {
  return [role.area, role.commitment, role.place].flatMap((value) =>
    value ? [roleLabel(value)] : [],
  );
}

/** Values are stored lowercase and hyphenated: "on-site" reads as "On-site". */
export function roleLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** A startup is only an opening if it says it needs crew AND names a role. */
export function hasOpenRoles(startup: Startup): boolean {
  return !!startup.is_hiring && parseOpenRoles(startup.open_roles).length > 0;
}
