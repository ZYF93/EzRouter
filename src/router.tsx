import type { FC } from "react";
import { Navigate, redirect, type RouteObject } from "react-router";
import { DefaultOutlet } from "./components/DefaultOutlet";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ProgressLayout } from "./components/ProgressLayout";
import type { Ctx, Menu, Meta } from "./types";
import { system } from "./models/system";
import { Loading } from "./components/Loading";

const pages: Record<string, FC> = import.meta.glob("/src/**/pages/**/index.tsx", {
  eager: true,
  import: "Page",
}) as Record<string, FC>;
const layouts: Record<string, FC> = import.meta.glob("/src/**/pages/**/layout.tsx", {
  eager: true,
  import: "Layout",
}) as Record<string, FC>;
const metas: Record<string, Meta> = import.meta.glob("/src/**/pages/**/meta.ts", {
  eager: true,
});
const menuObj: Record<string, Menu> = {
  "/": {
    name: "首页",
    path: "/",
  },
};

const routes: RouteObject[] = [];
const obj: Record<string, RouteObject> = {};
const filePaths = new Set(
  Object.keys({ ...pages, ...layouts }).map((p) => p.replace(/\/(index|layout)\.tsx$/, "")),
);
filePaths.forEach((filePath) => {
  const pagePath = filePath + "/index.tsx";
  const Page = pages[pagePath];
  const layoutPath = filePath + "/layout.tsx";
  const Layout = layouts[layoutPath] || DefaultOutlet;
  const metaPath = filePath + "/meta.ts";
  const meta = metas[metaPath] || {};
  const path = filePath.replace(/.*\/pages/, "").replace(/\[([^\]]+)\]/, ":$1") || "/";

  const hasPage = Boolean(Page);
  obj[path] = {
    path,
    element: <Layout />,
    children: [
      {
        element: hasPage ? <Page /> : <Navigate to="/" replace />,
        index: true,
        loader: hasPage
          ? async ({ params, request }) => {
              const url = new URL(request.url);
              const req: Ctx["req"] = {
                params,
                query: Object.fromEntries(url.searchParams),
                pathname: url.pathname.replace(/\/?$/, "/"),
              };
              try {
                await system.init(req);
              } catch (error) {
                console.error(error);
              }
              const ctx = system.getCtx(req, meta.permission);
              try {
                await meta.loader?.(ctx);
              } catch (error) {
                console.error(error);
              }
              if (!ctx.signed) {
                return redirect(`/login?from=${encodeURIComponent(request.url)}`);
              }
              if (ctx.noPermission) return redirect("/403");
              document.title = ctx.title;
              return ctx.data;
            }
          : undefined,
      },
    ],
  };

  if (meta.displayInMenu) {
    menuObj[path] = {
      name: meta.displayInMenu,
      path,
      icon: meta.menuIcon,
    };
  }
});

filePaths.forEach((filePath) => {
  const path = filePath.replace(/.*\/pages/, "").replace(/\[([^\]]+)\]/, ":$1") || "/";
  if (path === "/") return;
  const currentObj = obj[path];
  const currentMenu = menuObj[path];
  const segments = path.split("/").filter(Boolean);
  const paths = ["/"];
  let finished1 = false;
  let finished2 = !currentMenu;
  segments.reduce((acc, curr) => {
    const newPath = acc + "/" + curr;
    if (newPath !== path) paths.unshift(newPath);
    return newPath;
  }, "");
  for (const p of paths) {
    if (!finished1 && obj[p]) {
      obj[p].children!.push(currentObj);
      finished1 = true;
    }
    if (!finished2 && menuObj[p]) {
      menuObj[p].children ??= [];
      menuObj[p].children.push(currentMenu);
      finished2 = true;
    }
    if (finished1 && finished2) break;
  }
});
routes.push({
  path: "/",
  element: <ProgressLayout />,
  children: [obj["/"]],
  errorElement: <ErrorBoundary />,
  hydrateFallbackElement: <Loading />,
});
routes.push({
  path: "*",
  element: <Navigate to={obj["/404"] ? "/404" : "/"} replace />,
});

const menu = menuObj["/"];
export { routes, menu };
