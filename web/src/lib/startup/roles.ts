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

/** The update request carries the list JSON-encoded, like founders and features. */
export function encodeOpenRoles(roles: OpenRole[]): string {
  return JSON.stringify(
    roles
      .filter((role) => !!role.title?.trim())
      .map((role) => ({ ...role, title: role.title.trim() })),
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
