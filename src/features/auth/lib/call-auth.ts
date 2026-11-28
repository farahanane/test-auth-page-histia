import { z } from "zod";
import { AuthRequestError, toAuthErrorKind } from "./auth-error";

/** The `fetchOptions` given to an `authClient` call, to read response headers on failure. */
export interface AuthFetchOptions {
  onError: (context: { response: Response }) => void;
}

const resultSchema = z.union([
  z.object({ data: z.unknown(), error: z.null() }),
  z.object({ error: z.object({ status: z.number(), code: z.string().optional() }) }),
]);

const unknownError = () => new AuthRequestError({ type: "unknown" });

/**
 * Runs an `authClient` call and returns its validated data, or throws an `AuthRequestError`.
 * The client's types are not usable here, so its result is treated as untrusted and parsed.
 */
export const callAuth = async <T>(
  request: (fetchOptions: AuthFetchOptions) => Promise<unknown>,
  dataSchema: z.ZodType<T>,
): Promise<T> => {
  let retryAfter: string | null = null;
  const fetchOptions: AuthFetchOptions = {
    onError: ({ response }) => {
      retryAfter = response.headers.get("x-retry-after");
    },
  };

  let raw: unknown;
  try {
    raw = await request(fetchOptions);
  } catch {
    throw unknownError();
  }

  const result = resultSchema.safeParse(raw);
  if (!result.success) throw unknownError();
  if (result.data.error) throw new AuthRequestError(toAuthErrorKind(result.data.error, retryAfter));

  const data = dataSchema.safeParse("data" in result.data ? result.data.data : undefined);
  if (!data.success) throw unknownError();
  return data.data;
};
