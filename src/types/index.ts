import type { Params } from "react-router";
import z from "zod";

export interface Ctx {
  title: string;
  signed: boolean;
  noPermission: boolean;
  req: {
    params: Params;
    query: Params;
    pathname: string;
  };
  // oxlint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
}

export type Meta = {
  permission?: number;
  displayInMenu?: string;
  menuIcon?: string;
  loader?(ctx: Ctx): void | Promise<void>;
} & Record<string, unknown>;

export abstract class Permission {
  permission = 0;
  abstract defaultTitle: string;
  abstract init(req: Ctx["req"]): Promise<void> | void;
}

export const PermissionSchema: z.ZodType<Permission, Permission> = z
  .object({
    init: z.function({
      output: z.union([z.promise(z.void()), z.void()]),
    }),
    permission: z.number(),
    defaultTitle: z.string(),
  })
  .describe("权限");

export type Menu = {
  name: string;
  icon?: string;
  path: string;
  children?: Menu[];
};
