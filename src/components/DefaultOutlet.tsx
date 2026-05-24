import type { FC } from "react";
import { Outlet } from "react-router";

export const DefaultOutlet: FC = () => (
  <>
    <Outlet />
  </>
);
