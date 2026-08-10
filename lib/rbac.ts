import type { Enums } from "@/types/database.types";

export type UserRole = Enums<"user_role">;

/** Where each role lands after login / when hitting a route it can't access. */
export const ROLE_HOME: Record<UserRole, string> = {
  proprietress: "/proprietress",
  admin: "/admin",
  class_teacher: "/teacher",
  subject_teacher: "/teacher",
  parent: "/parent",
  bus_driver_attendant: "/driver",
};

/** Path prefixes each role is allowed under `/(dashboard)`. `/staff` is a
 * shared self-service area (attendance/leave) for every staff-ish role. */
export const ROLE_PATH_PREFIXES: Record<UserRole, string[]> = {
  proprietress: ["/proprietress", "/staff"],
  admin: ["/admin", "/staff"],
  class_teacher: ["/teacher", "/staff"],
  subject_teacher: ["/teacher", "/staff"],
  parent: ["/parent"],
  bus_driver_attendant: ["/driver", "/staff"],
};

export function isStaffRole(role: UserRole) {
  return role === "proprietress" || role === "admin";
}

export function roleLabel(role: UserRole) {
  switch (role) {
    case "proprietress":
      return "Proprietress";
    case "admin":
      return "Admin / Bursar";
    case "class_teacher":
      return "Class Teacher";
    case "subject_teacher":
      return "Subject Teacher";
    case "parent":
      return "Parent / Guardian";
    case "bus_driver_attendant":
      return "Bus Driver / Attendant";
  }
}
