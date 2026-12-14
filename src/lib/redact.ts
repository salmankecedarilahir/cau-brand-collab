import type { Role } from "@prisma/client";

import { can } from "@/lib/permissions";

/**
 * Menghapus field sensitif Brief (`customPrice`, `internalNotes`)
 * jika role tidak memiliki permission `brief:readSensitive`.
 */
export function redactBrief<
  T extends { customPrice?: unknown; internalNotes?: unknown },
>(
  brief: T,
  role: Role | null | undefined
): T | Omit<T, "customPrice" | "internalNotes"> {
  if (can(role, "brief:readSensitive")) {
    return brief;
  }
  const { customPrice: _customPrice, internalNotes: _internalNotes, ...safe } = brief;
  void _customPrice;
  void _internalNotes;
  return safe;
}
