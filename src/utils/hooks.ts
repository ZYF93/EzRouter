import { useEffect, useRef, useState } from "react";

export function useDebouncedValue<T>(value: T): T {
  const [result, setResult] = useState(value);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setResult(value);
    }, 700);
    return () => {
      window.clearTimeout(timer.current);
    };
  }, [result, value]);
  return result;
}
