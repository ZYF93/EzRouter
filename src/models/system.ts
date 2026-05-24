import { inject, loader, provide } from "@e7w/easy-model";
import { Permission, PermissionSchema, type Ctx } from "../types";

export const system = provide(
  class System {
    @inject(PermissionSchema)
    router?: Permission;

    @loader.once
    @loader.load(true)
    async init(req: Ctx["req"]) {
      await this.router?.init(req);
    }

    hasPermission(permission: number = 0) {
      return ((this.router?.permission || 0) & permission) === permission;
    }

    getCtx(req: Ctx["req"], permission = 1): Ctx {
      return {
        title: this.router?.defaultTitle ?? document.title,
        signed: (permission & 1) === 0 || this.hasPermission(1),
        noPermission: !this.hasPermission(permission),
        req,
      };
    }
  },
)();
