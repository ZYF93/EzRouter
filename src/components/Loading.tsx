import { type FC } from "react";
import { useDebouncedValue } from "../utils/hooks";
import { useLoader } from "@e7w/easy-model";

export const Loading: FC = () => {
  const { isGlobalLoading } = useLoader();
  const visible = useDebouncedValue(isGlobalLoading);
  if (!visible) return;
  return (
    <div className="spinner-box">
      <div className="blue-orbit leo"></div>

      <div className="green-orbit leo"></div>

      <div className="red-orbit leo"></div>

      <div className="white-orbit w1 leo"></div>
      <div className="white-orbit w2 leo"></div>
      <div className="white-orbit w3 leo"></div>
    </div>
  );
};
