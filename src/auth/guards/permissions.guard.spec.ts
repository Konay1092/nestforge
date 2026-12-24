import { ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PermissionsGuard } from "./permissions.guard";
import {
  PermissionModule,
  PermissionType,
} from "../entities/permission.entity";
import { RequirePermissions } from "../decorators/permissions.decorator";

class Example {
  @RequirePermissions(
    { module: PermissionModule.USERS, permission: "read" },
    { module: PermissionModule.ROLES, permission: "update" },
  )
  protectedRoute(this: void) {}
}

describe("PermissionsGuard", () => {
  const guard = new PermissionsGuard(new Reflector());
  const read = {
    module: PermissionModule.USERS,
    permission: PermissionType.READ,
  };
  const update = {
    module: PermissionModule.ROLES,
    permission: PermissionType.UPDATE,
  };
  function check(grants?: (typeof read)[]) {
    const user = grants && {
      role: { rolePermissions: grants.map((permission) => ({ permission })) },
    };
    const context = {
      getClass: () => Example,
      getHandler: () => Example.prototype.protectedRoute,
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    } as unknown as ExecutionContext;
    return guard.canActivate(context);
  }

  it("requires all declared permissions", () => {
    expect(check([update, read])).toBe(true);
    expect(() => check([read])).toThrow(ForbiddenException);
  });
  it("matches both the action and module", () => {
    expect(() =>
      check([read, { ...update, module: PermissionModule.USERS }]),
    ).toThrow(ForbiddenException);
    expect(() =>
      check([read, { ...update, permission: PermissionType.READ }]),
    ).toThrow(ForbiddenException);
  });
  it("denies absent or empty grants", () => {
    expect(() => check()).toThrow(ForbiddenException);
    expect(() => check([])).toThrow(ForbiddenException);
  });
});
