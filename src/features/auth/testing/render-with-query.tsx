import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";

/**
 * Renders inside a fresh TanStack Query client configured like the app's (no retries); `rerender` keeps it.
 * `strict` puts Strict Mode at the root, where React double-runs effects (not when nested in the wrapper).
 * The client is returned so tests can wait for a query to settle.
 */
export const renderWithQuery = (ui: ReactElement, { strict = false }: { strict?: boolean } = {}) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { ...render(ui, { wrapper, reactStrictMode: strict }), client };
};
