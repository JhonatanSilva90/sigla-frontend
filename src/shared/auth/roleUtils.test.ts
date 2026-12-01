import { describe, expect, it } from "vitest";
import {
  allowedTargetsForCreator,
  canCreate,
  canCreateUsers,
  canEditAdministrativeData,
  canEditOriginalProtocol,
  canManageUsers,
  canReadUsers,
  getRoleHome,
} from "./roleUtils";
import type { AuthUser } from "./authService";
import type { Role } from "./roles";
import { ALL_ROLES } from "./roles";

const user: AuthUser = {
  id: "technical-user-id",
  name: "Technical User",
  email: "technical@example.com",
  role: "TECHNICAL_RESPONSIBLE",
};

describe("protocol and administrative permissions", () => {
  it("allows a Technical Responsible to edit only their own protocol", () => {
    expect(
      canEditOriginalProtocol(user, "technical-user-id"),
    ).toBe(true);
    expect(canEditOriginalProtocol(user, "another-user-id")).toBe(false);
    expect(canEditOriginalProtocol(user)).toBe(false);
    expect(canEditOriginalProtocol(null, "technical-user-id")).toBe(false);
  });

  it("allows administrative edits only for Coordinators", () => {
    expect(canEditAdministrativeData({ ...user, role: "COORDINATOR" })).toBe(
      true,
    );
    expect(canEditAdministrativeData(user)).toBe(false);
    expect(canEditAdministrativeData(null)).toBe(false);
  });
});

describe("user permissions", () => {
  it.each(["SECRETARY", "COORDINATOR"] as const)(
    "%s can create the same permitted profiles",
    (role) => {
      const expected: Role[] = [
        "ANALYST",
        "ADMINISTRATIVE",
        "TECHNICAL_RESPONSIBLE",
      ];

      expect(allowedTargetsForCreator(role)).toEqual(expected);
      for (const target of expected) {
        expect(canCreate(role, target)).toBe(true);
      }
      expect(canCreate(role, "COORDINATOR")).toBe(false);
      expect(canCreateUsers(role)).toBe(true);
    },
  );

  it("allows Administrative to create any profile and manage users", () => {
    expect(allowedTargetsForCreator("ADMINISTRATIVE")).toEqual(ALL_ROLES);
    expect(canCreateUsers("ADMINISTRATIVE")).toBe(true);
    expect(canManageUsers("ADMINISTRATIVE")).toBe(true);
  });

  it.each(["ANALYST", "TECHNICAL_RESPONSIBLE"] as const)(
    "%s has no user creation or management permissions",
    (role) => {
      expect(allowedTargetsForCreator(role)).toEqual([]);
      expect(canCreateUsers(role)).toBe(false);
      expect(canManageUsers(role)).toBe(false);
    },
  );

  it.each([
    ["SECRETARY", true],
    ["COORDINATOR", true],
    ["ANALYST", true],
    ["ADMINISTRATIVE", true],
    ["TECHNICAL_RESPONSIBLE", false],
  ] as const)("user read permission for %s is %s", (role, expected) => {
    expect(canReadUsers(role)).toBe(expected);
  });
});

describe("role home paths", () => {
  it.each([
    ["TECHNICAL_RESPONSIBLE", "/technical-responsible/tracker"],
    ["SECRETARY", "/secretary/licenses"],
    ["COORDINATOR", "/coordinator/protocols"],
    ["ANALYST", "/analyst/licenses"],
    ["ADMINISTRATIVE", "/administrative/users"],
  ] as const)("maps %s to its home path", (role, path) => {
    expect(getRoleHome(role)).toBe(path);
  });
});
