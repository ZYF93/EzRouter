import type { FC } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router";

export const ErrorBoundary: FC = () => {
  const error = useRouteError();
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">Error</h1>
        <p>Something went wrong.</p>
        {isRouteErrorResponse(error) && (
          <>
            <p className="text-red-300">
              {error.status} {error.statusText}
            </p>
            <p className="text-red-300">{JSON.stringify(error.data)}</p>
          </>
        )}
        {error instanceof Error && (
          <p className="text-red-300">{error.message}</p>
        )}
      </div>
    </div>
  );
};
