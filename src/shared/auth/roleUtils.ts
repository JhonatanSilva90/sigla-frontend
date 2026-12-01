import { ALL_ROLES, Role } from "./roles";
import type { AuthUser } from "./authService";

export function canEditOriginalProtocol(
  user: AuthUser | null,
  protocolOwnerId?: string,
): boolean {
  return Boolean(
    user?.role === "TECHNICAL_RESPONSIBLE" &&
      protocolOwnerId !== undefined &&
      protocolOwnerId === user.id,
  );
}

export function canEditAdministrativeData(user: AuthUser | null): boolean {
  return user?.role === "COORDINATOR";
}

export function getRoleHome(role: Role): string {
  switch (role) {
    case "TECHNICAL_RESPONSIBLE":
      return "/technical-responsible/tracker";
    case "SECRETARY":
      return "/secretary/licenses";
    case "COORDINATOR":
      return "/coordinator/protocols";
    case "ANALYST":
      return "/analyst/licenses";
    case "ADMINISTRATIVE":
      return "/administrative/users";
  }
}

export function allowedTargetsForCreator(creator: Role): Role[] {
  switch (creator) {
    case "SECRETARY":
    case "COORDINATOR":
      return ["ANALYST", "ADMINISTRATIVE", "TECHNICAL_RESPONSIBLE"];

    case "ADMINISTRATIVE":
      return [...ALL_ROLES];

    case "ANALYST":
    case "TECHNICAL_RESPONSIBLE":
    default:
      return [];
  }
}

export function canManageUsers(role: Role): boolean {
  return role === "ADMINISTRATIVE";
}

export function canReadUsers(role: Role): boolean {
  return (
    role === "SECRETARY" ||
    role === "COORDINATOR" ||
    role === "ANALYST" ||
    role === "ADMINISTRATIVE"
  );
}

export function canCreateUsers(role: Role): boolean {
  return (
    role === "SECRETARY" ||
    role === "COORDINATOR" ||
    role === "ADMINISTRATIVE"
  );
}

export function canCreate(creator: Role, target: Role) {
  return allowedTargetsForCreator(creator).includes(target);
}
