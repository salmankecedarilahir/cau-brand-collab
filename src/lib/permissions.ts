import type { Role } from "@prisma/client";

const ALL_ROLES = ["ADMIN", "EDITOR", "VIEWER"] as const satisfies readonly Role[];
const STAFF_WRITE_ROLES = ["ADMIN", "EDITOR"] as const satisfies readonly Role[];
const ADMIN_ONLY = ["ADMIN"] as const satisfies readonly Role[];

/**
 * Matriks RBAC fondasi awal (Subbab 3.1.6):
 * - Role: ADMIN, EDITOR, VIEWER
 * - `brief:readSensitive`: hanya ADMIN & EDITOR (VIEWER menerima data non-finansial/non-internal).
 * - Manajemen pengguna & hapus master data: ADMIN saja.
 */
export const PERMISSIONS = {
  // Brief
  "brief:read": ALL_ROLES,
  "brief:readSensitive": STAFF_WRITE_ROLES,
  "brief:write": STAFF_WRITE_ROLES,
  "brief:delete": STAFF_WRITE_ROLES,

  // Campaign
  "campaign:read": ALL_ROLES,
  "campaign:write": STAFF_WRITE_ROLES,
  "campaign:delete": STAFF_WRITE_ROLES,

  // Master Data
  "master:read": ALL_ROLES,
  "master:write": STAFF_WRITE_ROLES,
  "master:delete": ADMIN_ONLY,

  // Users & Account
  "user:list": ALL_ROLES,
  "user:manage": ADMIN_ONLY,
  "account:changePassword": ALL_ROLES,
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export const ROLE_BADGE_VARIANT: Record<Role, "default" | "secondary" | "outline"> = {
  ADMIN: "default",
  EDITOR: "secondary",
  VIEWER: "outline",
};

export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  const allowed: readonly Role[] = PERMISSIONS[permission];
  return allowed.includes(role);
}
